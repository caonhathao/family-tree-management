import { MEMBER_ROLE } from '@prisma/client';
import { StatusCode } from 'src/common/constants/api';

export interface IGroupMemberData {
  id: string;
  groupId: string;
  memberId: string;
  role: MEMBER_ROLE;
}

export interface IGroupMemberResponse {
  success: boolean;
  message: string;
  data: IGroupMemberData;
  code: StatusCode;
}

export interface IRemoveMemberData {
  count: number;
}

export interface IRemoveMemberResponse {
  success: boolean;
  message: string;
  data: IRemoveMemberData;
  code: StatusCode;
}
