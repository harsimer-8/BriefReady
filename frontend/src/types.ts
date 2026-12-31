export type RequirementStatus = 'confirmed' | 'unclear' | 'missing';

export interface Requirement {
  id: string;
  name: string;
  status: RequirementStatus;
  evidence: string | null;
  note: string | null;
}

export interface QuestionFactors {
  functional: number;
  cost: number;
  dependency: number;
  rework: number;
}

export interface ClarificationQuestion {
  id: string;
  text: string;
  reason: string;
  requirement_id: string | null;
  factors: QuestionFactors;
  priority_score: number;
}

export interface ProjectBrief {
  title: string;
  summary: string;
  deliverables: string[];
}

export interface BriefAnalysis {
  requirements: Requirement[];
  ambiguities: string[];
  missing_information: string[];
  suggestions: string[];
  questions: ClarificationQuestion[];
  brief: ProjectBrief;
}

export type ChangeType = 'new' | 'modified' | 'pending' | 'conflicting';

export interface RefinementChange {
  id: string;
  type: ChangeType;
  requirement_id: string | null;
  before: string | null;
  after: string;
  evidence: string;
}

export interface RefineResponse {
  changes: RefinementChange[];
}

export interface ApiErrorInfo {
  status: number | null;
  title: string;
  message: string;
  details?: string[];
}
