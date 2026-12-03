import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { startOfDay, addDays } from 'date-fns';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { QueryEventsDto } from '../dto/query-events.dto';
import { EventFunctionService } from './function.service';
import {
  IEventInstance,
  IEventItem,
  IEvents,
} from '../types/event-response.types';

@Injectable()
export class EventGetService {
  constructor(
    private prisma: PrismaService,
    private functionService: EventFunctionService,
  ) {}

  async getAll(userId: string, query: QueryEventsDto): Promise<IEvents> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const groupId = query.groupId;
    if (groupId) {
      await this.functionService.getMembershipOrThrow(userId, groupId);
    }

    const from = query.from ? new Date(query.from) : startOfDay(new Date());
    const to = query.to ? new Date(query.to) : addDays(new Date(), 30);
    if (to.getTime() < from.getTime()) {
      throw new BadRequestException(Exception.BAD_REQUEST);
    }

    const where: Prisma.EventWhereInput = {
      ...(groupId
        ? { groupId }
        : { group: { members: { some: { id: userId } } } }),
      instances: {
        some: { startTime: { gte: from, lte: to } },
      },
    };

    const [total, data] = await this.prisma.$transaction([
      this.prisma.event.count({ where }),
      this.prisma.event.findMany({
        where,
        include: {
          recurrence: true,
          instances: {
            where: { startTime: { gte: from, lte: to } },
            orderBy: { startTime: 'asc' },
            take: 100,
          },
        },
        orderBy: { startTime: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return { data, page, limit, total } as IEvents;
  }

  async getById(userId: string, eventId: string): Promise<IEventItem> {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        recurrence: true,
        instances: { orderBy: { startTime: 'asc' }, take: 100 },
        group: { select: { id: true, name: true } },
      },
    });
    if (!event) throw new NotFoundException(Exception.NOT_EXIST);

    await this.functionService.getMembershipOrThrow(userId, event.groupId);
    return event;
  }

  async getListInstances(
    userId: string,
    eventId: string,
    query: QueryEventsDto,
  ): Promise<IEventInstance[]> {
    const existing = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { groupId: true },
    });
    if (!existing) throw new NotFoundException(Exception.NOT_EXIST);
    await this.functionService.getMembershipOrThrow(userId, existing.groupId);

    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    if (from && to && to.getTime() < from.getTime()) {
      throw new BadRequestException(Exception.BAD_REQUEST);
    }

    const instances = await this.prisma.eventInstance.findMany({
      where: {
        eventId,
        ...(from && { startTime: { gte: from } }),
        ...(to && { startTime: { lte: to } }),
      },
      orderBy: { startTime: 'asc' },
      take: 200,
    });

    return instances;
  }
}
