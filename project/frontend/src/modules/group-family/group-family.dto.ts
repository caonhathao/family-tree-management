import { MEMBER_ROLE } from "@/types/enums";

export interface ICreateGroupFamilyDto {
  name: string;
  description?: string;
  role: MEMBER_ROLE;
}

export interface IUpdateGroupFamilyDto {
  name: string;
  description?: string;
}

export interface IResponseGroupFamilyDetailDto {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  groupMembers: {
    member: {
      userProfile: {
        avatar: string;
        fullName: string;
        id: string;
        userId: string;
      };
    };
    role: MEMBER_ROLE;
    isLeader: boolean;
    pinnedMemberId: string | null;
  }[];
}

export interface IResponseGroupFamiliesDto {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  in_event: boolean;
  hasEventToday: boolean;
}

export interface IResponseJoinGroupDto {
  id: string;
  groupId: string;
  memberId: string;
  role: string;
  isLeader: boolean;
}

export interface IResponseInviteGroupInfoDto {
  id?: string;
  name?: string;
  groupName?: string;
  description?: string | null;
  memberCount?: number;
  sender?: {
    fullName: string;
    avatar: string | null;
  } | null;
  inviterName?: string;
  role?: string;
  expiresAt?: string;
  groupId?: string;
  token?: string;
  status?: string;
}
