import { MEMBER_ROLE } from '@prisma/client';

export interface IGroupData {
  id: string;
  name: string;
  description: string | null;
}

export interface IGroupMemberUserProfile {
  id: string;
  userId: string;
  fullName: string;
  avatar?: string | null;
}
export interface IGroupDetail extends IGroupData {
  tree: {
    id: string;
    name: string;
    description: string;
  } | null;
  groupMembers: {
    member: {
      userProfile: IGroupMemberUserProfile | null;
    };
    role: MEMBER_ROLE;
    pinnedMemberId: string | null;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IGroupListEntry extends IGroupData {
  createdAt: Date;
  updatedAt: Date;
  in_event: boolean;
  hasEventToday: boolean;
}

export interface IJoinGroupData {
  id: string;
  groupId: string;
  memberId: string;
  role: MEMBER_ROLE;
}

export interface IQuitGroupData {
  id: string;
  memberId: string;
}

export interface IDeletedGroupData extends IGroupData {
  createdAt: Date;
  updatedAt: Date;
}
