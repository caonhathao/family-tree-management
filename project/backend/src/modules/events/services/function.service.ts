import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MEMBER_ROLE, Prisma, EVENT_INSTANCE_STATUS } from '@prisma/client';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEventDto } from '../dto/create-event.dto';
import { RecurrenceService, RecurrenceRule } from '../recurrence.service';

@Injectable()
export class EventFunctionService {
  constructor(
    private prisma: PrismaService,
    private readonly recurrenceService: RecurrenceService,
  ) {}

  async getMembershipOrThrow(userId: string, groupId: string) {
    const membership = await this.prisma.member.findFirst({
      where: { userId, groupId },
      select: { role: true },
    });
    if (!membership) throw new NotFoundException(Exception.NOT_EXIST);
    return membership;
  }

  assertCanManage(role: MEMBER_ROLE) {
    if (role !== MEMBER_ROLE.OWNER && role !== MEMBER_ROLE.MEMBER) {
      throw new ForbiddenException(Exception.PEMRISSION);
    }
  }

  validateTimes(startTime: Date, endTime: Date) {
    if (endTime.getTime() <= startTime.getTime()) {
      throw new BadRequestException(Exception.BAD_REQUEST);
    }
  }

  buildRule(rec: NonNullable<CreateEventDto['recurrence']>): RecurrenceRule {
    if (rec.endsAt && rec.count) {
      throw new BadRequestException(Exception.BAD_REQUEST);
    }
    return {
      freq: rec.freq,
      interval: rec.interval ?? 1,
      endsAt: rec.endsAt ? new Date(rec.endsAt) : undefined,
      count: rec.count,
    };
  }

  buildInstanceRows(
    eventId: string,
    startTime: Date,
    endTime: Date,
    rule: RecurrenceRule | null,
    now: Date,
    anchorStart: Date = startTime,
    anchorEnd: Date = endTime,
  ) {
    const rows: Prisma.EventInstanceCreateManyInput[] = [
      {
        eventId,
        startTime,
        endTime,
        status: this.statusFor(startTime, endTime, now),
      },
    ];

    if (rule) {
      const future = this.recurrenceService.expand(
        rule,
        anchorStart,
        anchorEnd,
        { from: now },
      );
      for (const slot of future) {
        rows.push({
          eventId,
          startTime: slot.startTime,
          endTime: slot.endTime,
          status: EVENT_INSTANCE_STATUS.SCHEDULED,
        });
      }
    }

    return rows;
  }

  statusFor(startTime: Date, endTime: Date, now: Date) {
    if (now.getTime() < startTime.getTime()) {
      return EVENT_INSTANCE_STATUS.SCHEDULED;
    }
    if (now.getTime() < endTime.getTime()) {
      return EVENT_INSTANCE_STATUS.ONGOING;
    }
    return EVENT_INSTANCE_STATUS.COMPLETED;
  }
}
