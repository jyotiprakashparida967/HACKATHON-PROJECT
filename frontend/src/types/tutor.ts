export type TutorAction =
  | 'clarify'
  | 'hint'
  | 'assess_complete'
  | 'redirect'
  | 'reveal_solution';

export type AssessmentType =
  | 'correct'
  | 'partially_correct'
  | 'incorrect'
  | 'off_topic'
  | 'empty'
  | 'prompt_injection'
  | 'incomplete';

export type UnderstandingLabel =
  | 'DEMONSTRATED UNDERSTANDING'
  | 'DEVELOPING'
  | 'GETTING STARTED';

export interface TutorResponsePayload {
  action: TutorAction;
  assessment: AssessmentType;
  misconception: string | null;
  missing_steps?: string[] | null;
  feedback: string;
  hint_number: number;
  tutor_message: string;
  understanding_label: UnderstandingLabel | null;
  understanding_reason: string | null;
  what_understood?: string | null;
  gap_observed?: string | null;
  next_step: string | null;
  solution: string | null;
  conversation_status: 'active' | 'completed';
}

export interface ReferenceIteration {
  iteration: number;
  low: number;
  high: number;
  mid: number;
  midValue: number;
  comparison: string;
  update: string;
}

export interface VisualizerState {
  phase: 'initial' | 'hint_1' | 'hint_2' | 'completed';
  array: number[];
  target: number;
  low: number | null;
  high: number | null;
  mid: number | null;
  comparisonText: string;
  revealedIterations: ReferenceIteration[];
  activeIterationIndex: number;
  foundIndex: number | null;
}

export interface TutorTurnResult {
  sessionToken: string;
  turnCount: number;
  attemptCount: number;
  maxTurns: number | null;
  hintsUsed: number;
  hintCount: number;
  maxHints: number | null;
  hintRequested: boolean;
  hintPromptPending: boolean;
  hintsExhausted: boolean;
  previousHints: string[];
  answerStatus: AssessmentType | 'idle';
  solutionRevealed: boolean;
  researchPromptActive: boolean;
  researchFirstMode: boolean;
  clarificationUsed: boolean;
  isFallback: boolean;
  fallbackNotice: string | null;
  response: TutorResponsePayload;
  visualizerState: VisualizerState;
}

export interface ConceptCardData {
  id: string;
  title: string;
  learningObjective: string;
  conceptNotes: {
    summary: string;
    algorithm: string[];
    importantPoints: string[];
  };
  practiceProblem: {
    array: number[];
    target: number;
    requirements: string[];
  };
}

export interface ChatMessage {
  id: string;
  role: 'learner' | 'tutor' | 'system_fallback';
  content: string;
  turnNumber?: number;
  meta?: TutorResponsePayload;
  timestamp: string;
}

export interface SessionRunHistoryItem {
  id: string;
  completedAt: string;
  turnsUsed: number;
  hintsUsed: number;
  label: UnderstandingLabel;
  whatUnderstood: string;
  gapObserved: string | null;
  nextStep: string;
}
