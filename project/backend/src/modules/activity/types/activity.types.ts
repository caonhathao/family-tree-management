import { ACTION_TYPE, TARGET_TYPE } from '@prisma/client';

export interface IActivityItem {
  id: string;
  groupId: string;
  actorId: string;
  actorName: string;
  actionType: ACTION_TYPE;
  targetLabel: string;
  target: TARGET_TYPE;
  content: string | undefined;
}
export interface IActivityList {
  list: IActivityItem[];
  page: number;
  limit: number;
}
