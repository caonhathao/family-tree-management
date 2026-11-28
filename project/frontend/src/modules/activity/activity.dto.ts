import { ACTION_TYPE, TARGET_TYPE } from "@/types/enums";

export interface IActivityDto {
  id: string;
  groupId: string;
  actorId: string;
  actorName: string;
  action: string;
  actionType: ACTION_TYPE | string;
  // BE schema uses `target`; keep `targetType` as FE/contract compat alias.
  target: TARGET_TYPE | string;
  targetType?: string;
  targetId: string;
  targetLabel: string;
  content: string;
  createdAt: string;
  cursor: string;
}

export interface IActivityListResponse {
  items: IActivityDto[];
  nextCursor: string | null;
}

export interface IListActivityParams {
  cursor?: string | null;
  page?: number;
  limit?: number;
  action?: string;
  actionType?: string;
  target?: string;
  targetType?: string;
  from?: string;
  to?: string;
}

