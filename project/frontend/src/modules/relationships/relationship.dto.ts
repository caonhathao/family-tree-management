export interface IRelationshipDto {
  localId: string;
  fromMemberId: string;
  toMemberId: string;
  fromNodeId?: string;
  toNodeId?: string;
  treeId?: string;
  type: string;
}

export interface ResponseRelationshipDto {
  id: string;
  familyId?: string;
  treeId?: string;
  fromMemberId: string;
  toMemberId: string;
  fromNodeId?: string;
  toNodeId?: string;
  type: string;
}

// Back-compat aliases (Relationship).
export type IRelationship = IRelationshipDto;
export type RelationshipDto = IRelationshipDto;

