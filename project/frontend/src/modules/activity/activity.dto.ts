export interface IActivityDto {
  id: string;
  groupId: string;
  actorId: string;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  targetLabel: string;
  createdAt: string;
  cursor: string;
}

export interface IActivityListResponse {
  items: IActivityDto[];
  nextCursor: string | null;
}

export interface IListActivityParams {
  cursor?: string | null;
  limit?: number;
  action?: string;
  targetType?: string;
  from?: string;
  to?: string;
}
