export type AgeBand = '3-4' | '5-6' | '7-9';

export interface ChildProfile {
  id: string;
  nickname: string; // nickname only, data minimisation
  avatar: string;
  ageBand: AgeBand;
  startLevel: 'letters-new' | 'letters-some';
}

export interface StepResult {
  stepId: string;
  items: number; // correct responses
  errors: number;
  hints: number;
}

export type Outcome = 'secure' | 'developing';

export interface LessonAttempt {
  id: string;
  lessonId: string;
  childId: string;
  startedAt: string;
  finishedAt: string;
  steps: StepResult[];
  outcome: Outcome;
}

export type SkillLevel = 'newSkill' | 'developing' | 'consolidating' | 'secure';

export interface SkillState {
  skillId: string;
  stage: number; // spaced review stage, 0..4
  level: SkillLevel;
  lastPracticed: string;
  nextReview: string;
}

export interface OutboxEvent {
  id: string; // idempotency key for server-side dedupe
  type: 'lesson_attempt';
  payload: LessonAttempt;
  createdAt: string;
  synced: boolean;
}

/** Caregiver consent record. */
export interface Consent {
  given: boolean;
  at: string;
  version: string;
}

/** The signed-in grown-up. */
export interface Caregiver {
  id: string;
  email: string;
  displayName?: string | null;
  role: string;
  emailVerified?: boolean;
}

export interface ConsentRecord {
  id: string;
  type: string;
  version: string;
  acceptedAt: string;
  revokedAt?: string | null;
}

/** Consent as the server sees it. */
export interface ConsentStatus {
  currentVersion: string;
  hasCurrentConsent: boolean;
  consents: ConsentRecord[];
}

/** A skill's state as the server computed it from all attempts. */
export interface ServerSkill {
  skillId: string;
  title: string;
  strand: string;
  stage: number;
  level: SkillLevel;
  lastPracticed: string;
  nextReview: string;
  reviewDue: boolean;
}

export interface AttemptSummary {
  attemptId: string;
  lessonId: string;
  finishedAt: string;
  outcome: Outcome;
}

export interface ProgressResponse {
  childId: string;
  curriculumVersion: string;
  attemptCount: number;
  lastActivityAt?: string | null;
  skills: ServerSkill[];
  recentAttempts: AttemptSummary[];
}

export interface SyncEventResult {
  eventId: string;
  status: 'APPLIED' | 'DUPLICATE' | 'REJECTED';
  reason?: string | null;
}

export interface SyncResult {
  results: SyncEventResult[];
  skills: ServerSkill[];
  curriculumVersion: string;
  serverTime: string;
}

/** Every API response is wrapped like this. */
export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  timestamp: string;
}
