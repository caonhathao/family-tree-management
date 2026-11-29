export interface IFamilyMemberDto {
  localId: string;
  fullName: string;
  gender: string;
  dateOfBirth?: string;
  dateOfDeath?: string;
  isAlive?: boolean;
  biography?: string;
  generation: number;
  positionX?: number;
  positionY?: number;
  position?: { x: number; y: number } | null;
  mediaId?: string | null;
  avatarUrl?: string;
  status?: "ACTIVE" | "UNKNOWN";
  createdAt?: string;
}

export interface IUpdateFamilyMemberDto {
  id: string;
  fullName: string;
  gender: string;
  dateOfBirth?: string;
  dateOfDeath?: string;
  isAlive: boolean;
  biography?: string;
  generation: number;
  mediaId?: string | null;
}

export interface ResponseCreateFamilyMemberDto {
  id: string;
  fullName: string;
  generation: string;
  isAlive: string;
  avatarUrl: string;
  mediaId?: string | null;
}

export interface ResponseUpdateFamilyMemberDto {
  id: string;
  fullName: string;
  generation: string;
  isAlive: string;
  avatarUrl: string;
  mediaId?: string | null;
}

// Back-compat aliases (FamilyMember -> Node).
export type INodeDto = IFamilyMemberDto;
export type INodeUpdateDto = IUpdateFamilyMemberDto;
export type INodeCreateResponseDto = ResponseCreateFamilyMemberDto;
export type INodeUpdateResponseDto = ResponseUpdateFamilyMemberDto;
export type INode = IFamilyMemberDto;

