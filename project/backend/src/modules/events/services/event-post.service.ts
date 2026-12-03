import { BadRequestException, Injectable } from '@nestjs/common';
import { EVENT_TYPE } from '@prisma/client';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEventDto } from '../dto/create-event.dto';
import { EventFunctionService } from './function.service';
import { EventGetService } from './event-get.service';
import { IEventItem } from '../types/event-response.types';

@Injectable()
export class EventPostService {
  constructor(
    private prisma: PrismaService,
    private functionService: EventFunctionService,
    private getService: EventGetService,
  ) {}

  async create(userId: string, dto: CreateEventDto): Promise<IEventItem> {
    const membership = await this.functionService.getMembershipOrThrow(
      userId,
      dto.groupId,
    );
    this.functionService.assertCanManage(membership.role);

    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);
    this.functionService.validateTimes(startTime, endTime);

    if (dto.isRecurring && !dto.recurrence) {
      throw new BadRequestException(Exception.BAD_REQUEST);
    }
    const rule = dto.isRecurring
      ? this.functionService.buildRule(dto.recurrence!)
      : null;

    const now = new Date();
    const event = await this.prisma.$transaction(async (tx) => {
      const created = await tx.event.create({
        data: {
          groupId: dto.groupId,
          title: dto.title,
          description: dto.description,
          type: dto.type ?? EVENT_TYPE.OTHER,
          startTime,
          endTime,
          isRecurring: dto.isRecurring ?? false,
          createBy: userId,
          recurrence: rule
            ? {
                create: {
                  freq: rule.freq,
                  interval: rule.interval,
                  endsAt: rule.endsAt,
                  count: rule.count,
                },
              }
            : undefined,
        },
      });

      const instanceRows = this.functionService.buildInstanceRows(
        created.id,
        startTime,
        endTime,
        rule,
        now,
      );
      if (instanceRows.length) {
        await tx.eventInstance.createMany({
          data: instanceRows,
          skipDuplicates: true,
        });
      }

      return created;
    });

    return this.getService.getById(userId, event.id);
  }
}
