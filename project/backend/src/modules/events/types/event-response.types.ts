import {
  EVENT_INSTANCE_STATUS,
  EVENT_TYPE,
  RECURRENCE_FREQUENCY,
} from '@prisma/client';

export interface IEventItem {
  recurrence: {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    eventId: string;
    freq: RECURRENCE_FREQUENCY;
    interval: number;
    endsAt: Date | null;
    count: number | null;
  } | null;
  instances: {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    startTime: Date;
    endTime: Date;
    eventId: string;
    status: EVENT_INSTANCE_STATUS;
  }[];
  id: string;
  groupId: string;
  createdAt: Date;
  updatedAt: Date;
  description: string | null;
  title: string;
  type: EVENT_TYPE;
  startTime: Date;
  endTime: Date;
  isRecurring: boolean;
  createBy: string;
}
export interface IEvents {
  data: IEventItem[];
  page: number;
  limit: number;
  total: number;
}

export interface IEventInstance {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  startTime: Date;
  endTime: Date;
  eventId: string;
  status: EVENT_INSTANCE_STATUS;
}
