import { Injectable, NotFoundException } from '@nestjs/common';
import { Exception } from 'src/common/messages/messages.response';
import { PrismaService } from 'src/prisma/prisma.service';
import { EventFunctionService } from './function.service';

@Injectable()
export class EventDeleteService {
  constructor(
    private prisma: PrismaService,
    private functionSerivce: EventFunctionService,
  ) {}

  async remove(userId: string, eventId: string): Promise<void> {
    const existing = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { groupId: true },
    });
    if (!existing) throw new NotFoundException(Exception.NOT_EXIST);

    const membership = await this.functionSerivce.getMembershipOrThrow(
      userId,
      existing.groupId,
    );
    this.functionSerivce.assertCanManage(membership.role);

    await this.prisma.event.delete({ where: { id: eventId } });
  }
}
