export type TreeMemberStatus = "ACTIVE" | "UNKNOWN";

export type TreeRelationshipKind = "PARENT" | "SPOUSE";

export interface INode {
  id: string;
  treeId?: string;
  userId?: string | null;
  fullName: string;
  gender: string;
  status: "ACTIVE" | "UNKNOWN";
  dateOfBirth?: string;
  dateOfDeath?: string;
  isAlive?: boolean;
  biography?: string;
  avatarUrl?: string;
  mediaId?: string | null;
  generation?: number;
  position?: { x: number; y: number } | null;
  parentId?: string;
  spouseId?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Back-compat aliases (FamilyMember -> Node).
export type ITreeMember = INode;
export type ITreeNode = INode;
export type Node = INode;

export interface ITreeRelationship {
  id: string;
  treeId?: string;
  fromId: string;
  toId: string;
  fromNodeId?: string;
  toNodeId?: string;
  kind: "PARENT" | "SPOUSE";
  type?: "PARENT" | "SPOUSE" | "CHILD";
}

// Back-compat aliases (Relationship).
export type IRelationship = ITreeRelationship;
export type Relationship = ITreeRelationship;

export interface IGroupMemberEntry {
  membershipId: string;
  userId: string;
  name: string;
  role: "OWNER" | "EDITOR" | "VIEWER";
}

export interface ITreeData {
  familyId: string;
  groupId: string;
  members: ITreeMember[];
  nodes?: ITreeMember[];
  relationships: ITreeRelationship[];
  positions: Record<string, { x: number; y: number }>;
  generation: number;
  role: "OWNER" | "EDITOR" | "VIEWER";
  groupName: string;
  groupMembers?: IGroupMemberEntry[];
  media?: { id: string; url: string }[];
}

export type ChangeOperation =
  | { type: "MEMBER_CREATE"; clientRef: string; data: Omit<ITreeMember, "id"> }
  | { type: "MEMBER_UPDATE"; id: string; data: Partial<ITreeMember> }
  | {
      type: "RELATION_CREATE";
      clientRef: string;
      fromId: string;
      toId: string;
      kind: ITreeRelationship["kind"];
    }
  | { type: "RELATION_DELETE"; id: string }
  | {
      type: "LAYOUT_SAVE";
      positions: { memberId: string; x: number; y: number }[];
    };

export interface IDirtyRelation {
  clientRef: string;
  fromId: string;
  toId: string;
  kind: ITreeRelationship["kind"];
}

export type DirtySet = {
  created: Map<string, ITreeMember & { clientRef: string }>;
  updated: Map<string, Partial<ITreeMember>>;
  deletedRelations: Set<string> | string[];
  createdRelations:
    | Map<
        string,
        | IDirtyRelation
        | (ITreeRelationship & { clientRef?: string })
        | Record<string, unknown>
      >
    | IDirtyRelation[]
    | Array<Record<string, unknown>>;
  layout: Record<string, { x: number; y: number }> | null;
};

