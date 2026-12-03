import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateEventDto } from '../dto/update-event.dto';
import { EventFunctionService } from './function.service';
import { EVENT_INSTANCE_STATUS } from '@prisma/client';
import { EventGetService } from './event-get.service';
import { IEventInstance, IEventItem } from '../types/event-response.types';

@Injectable()
export class EventPutService {
  constructor(
    private prisma: PrismaService,
    private functionService: EventFunctionService,
    private getService: EventGetService,
  ) {}

  async update(
    userId: string,
    eventId: string,
    dto: UpdateEventDto,
  ): Promise<IEventItem> {
    const existing = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: { recurrence: true },
    });
    if (!existing) throw new NotFoundException(Exception.NOT_EXIST);

    const membership = await this.functionService.getMembershipOrThrow(
      userId,
      existing.groupId,
    );
    this.functionService.assertCanManage(membership.role);

    const startTime = dto.startTime
      ? new Date(dto.startTime)
      : existing.startTime;
    const endTime = dto.endTime ? new Date(dto.endTime) : existing.endTime;
    this.functionService.validateTimes(startTime, endTime);

    const isRecurring = dto.isRecurring ?? existing.isRecurring;
    const rule = dto.recurrence
      ? this.functionService.buildRule(dto.recurrence)
      : isRecurring
        ? existing.recurrence
          ? {
              freq: existing.recurrence.freq,
              interval: existing.recurrence.interval,
              endsAt: existing.recurrence.endsAt ?? undefined,
              count: existing.recurrence.count ?? undefined,
            }
          : null
        : null;
    if (isRecurring && !rule) {
      throw new BadRequestException(Exception.BAD_REQUEST);
    }

    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.event.update({
        where: { id: eventId },
        data: {
          ...(dto.title !== undefined && { title: dto.title }),
          ...(dto.description !== undefined && {
            description: dto.description,
          }),
          ...(dto.type !== undefined && { type: dto.type }),
          startTime,
          endTime,
          isRecurring,
        },
      });

      if (isRecurring && rule) {
        await tx.eventRecurrence.upsert({
          where: { eventId },
          create: {
            eventId,
            freq: rule.freq,
            interval: rule.interval,
            endsAt: rule.endsAt,
            count: rule.count,
          },
          update: {
            freq: rule.freq,
            interval: rule.interval,
            endsAt: rule.endsAt,
            count: rule.count,
          },
        });
      } else {
        await tx.eventRecurrence.deleteMany({ where: { eventId } });
      }

      // Regenerate future instances from the original series anchor.
      await tx.eventInstance.deleteMany({
        where: { eventId, startTime: { gte: now } },
      });

      await tx.eventInstance.createMany({
        data: this.functionService.buildInstanceRows(
          eventId,
          startTime,
          endTime,
          isRecurring ? rule : null,
          now,
          existing.startTime,
          existing.endTime,
        ),
        skipDuplicates: true,
      });
    });

    return this.getService.getById(userId, eventId);
  }

  async cancelInstance(
    userId: string,
    eventId: string,
    instanceId: string,
  ): Promise<IEventInstance> {
    const existing = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { groupId: true },
    });
    if (!existing) throw new NotFoundException(Exception.NOT_EXIST);

    const membership = await this.functionService.getMembershipOrThrow(
      userId,
      existing.groupId,
    );
    this.functionService.assertCanManage(membership.role);

    const instance = await this.prisma.eventInstance.findFirst({
      where: { id: instanceId, eventId },
    });
    if (!instance) throw new NotFoundException(Exception.NOT_EXIST);
    if (
      instance.status === EVENT_INSTANCE_STATUS.COMPLETED ||
      instance.status === EVENT_INSTANCE_STATUS.CANCELLED
    ) {
      throw new BadRequestException(Exception.BAD_REQUEST);
    }

    return this.prisma.eventInstance.update({
      where: { id: instanceId },
      data: { status: EVENT_INSTANCE_STATUS.CANCELLED },
    });
  }
}
