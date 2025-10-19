export enum AppState {
  PROJECT_LIST = 'PROJECT_LIST',
  PROJECT_CREATION = 'PROJECT_CREATION',
  WORKSPACE = 'WORKSPACE',
}

export enum WorkspaceView {
  REQUIREMENTS = 'REQUIREMENTS',
  IA = 'IA',
}

export interface VersionMetadata {
  tag: string;
  createdAt: string;
  createdBy: string;
  sourceVersion: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  client: string;
  pm: string;
  startDate: string;
  endDate: string;
  requirements: Requirement[];
  iaTree: IANode[];
  requirementColumns: Column[];
  requirementVersionMetadata: VersionMetadata[];
}

export interface ChangeLogEntry {
  version: number;
  editor: string; // For now, a simple name. Could be a user ID.
  date: string; // ISO 8601 format
  reason: string;
}


export interface Requirement {
  id: string;
  name: string;
  type: '기능' | '비기능';
  description: string;
  constraints: string;
  discussion: string;
  source: string;
  status: '초안' | '검토중' | '승인' | '구현' | '테스트';
  priority: '높음' | '중간' | '낮음';
  owner: string;
  version: number;
  versionTag: string;
  changeLog: ChangeLogEntry[];
  acceptanceCriteria: string;
  validationMethod: string;
  compliance: string;
  customFields: { [key: string]: string };
}

export interface IANode {
  id: string;
  name: string;
  children: IANode[];
  linkedRequirements: string[]; // Array of Requirement IDs
  featureDetails: string;
  notes: string;
}

export interface Column {
    key: string;
    name: string;
    isCustom: boolean;
    visible: boolean;
}