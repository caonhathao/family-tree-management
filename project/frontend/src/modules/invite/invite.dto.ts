export interface ICreateInviteDto {
  groupId: string;
  expiresAt?: Date;
}

export interface IResponseCreateInviteDto {
  inviteLink: string;
  inviteUrl?: string;
  token?: string;
  id?: string;
  groupId?: string;
  senderId?: string;
  targetId?: string | null;
  expiresAt?: string | Date;
}

// BE Invite schema-aligned entity shape.
export interface IInviteDto {
  id?: string;
  token: string;
  groupId: string;
  senderId: string;
  targetId: string | null;
  expiresAt: string | Date;
  createdAt?: string;
}

export type IResponseInviteDto = IInviteDto;
export type IInviteInfoDto = IInviteDto;

