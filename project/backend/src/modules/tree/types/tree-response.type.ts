import { GENDER, LINEAGE_TYPE, TYPE_RELATIONSHIP } from '@prisma/client';

export interface ITreeInfo {
  id: string;
  name: string;
  description: string;
  lineageType: LINEAGE_TYPE;
}

export interface INodeData {
  id: string;
  treeId: string;
  fullName: string;
  gender: GENDER;
  dateOfBirth?: Date | null;
  dateOfDeath?: Date | null;
  isAlive: boolean;
  generation: number;
  position: JSON | { x: number; y: number };
  localId: string;
}

export interface ITreeRelationData {
  id?: string;
  localId: string;
  fromNodeId: string;
  toNodeId: string;
  type: TYPE_RELATIONSHIP;
}

export interface ITreeSyncData {
  tree: ITreeInfo;
  nodes: INodeData[];
  relationships: ITreeRelationData[];
}
export interface ITreeMapInfo {
  id?: string;
  localId: string;
  name: string;
  description: string;
  lineageType: LINEAGE_TYPE;
}

export interface ITreeDetailData {
  tree: ITreeMapInfo;
  nodes: INodeData[];
  relationships: ITreeRelationData[];
}
