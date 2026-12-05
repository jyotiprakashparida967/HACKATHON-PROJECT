import crypto from 'node:crypto';

export interface SessionTurnRecord {
  turn: number;
  learnerMessage: string;
  tutorMessage: string;
  action: string;
  assessment: string;
  hintNumber: number;
}

export type AnswerStatus =
  | 'idle'
  | 'correct'
  | 'partially_correct'
  | 'incorrect'
  | 'off_topic'
  | 'empty'
  | 'prompt_injection'
  | 'incomplete';

export interface SessionState {
  runId: string;
  turnCount: number;
  attemptCount: number;
  hintsUsed: number;
  hintCount: number;
  hintRequested: boolean;
  hintPromptPending: boolean;
  previousHints: string[];
  answerStatus: AnswerStatus;
  solutionRevealed: boolean;
  researchPromptActive: boolean;
  researchFirstMode: boolean;
  lastMisconception: string | null;
  clarificationUsed: boolean;
  completed: boolean;
  understandingLabel:
    | 'DEMONSTRATED UNDERSTANDING'
    | 'DEVELOPING'
    | 'GETTING STARTED'
    | null;
  history: SessionTurnRecord[];
}

const RUNTIME_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
let cachedSecretSource: string | undefined;
let cachedDerivedSecret: string | undefined;

function getHmacSecret(): string {
  const configured = process.env.SESSION_HMAC_SECRET?.trim();
  if (
    configured &&
    configured !== 'change_this_to_a_random_32_byte_secret_in_production'
  ) {
    return configured;
  }
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    if (cachedSecretSource !== apiKey || !cachedDerivedSecret) {
      cachedSecretSource = apiKey;
      cachedDerivedSecret = crypto
        .createHash('sha256')
        .update(`mindora-session:${apiKey}`)
        .digest('hex');
    }
    return cachedDerivedSecret;
  }
  return RUNTIME_FALLBACK_SECRET;
}

export function createInitialSessionState(
  researchFirstMode = false
): SessionState {
  return {
    runId: crypto.randomUUID(),
    turnCount: 0,
    attemptCount: 0,
    hintsUsed: 0,
    hintCount: 0,
    hintRequested: false,
    hintPromptPending: false,
    previousHints: [],
    answerStatus: 'idle',
    solutionRevealed: false,
    researchPromptActive: false,
    researchFirstMode,
    lastMisconception: null,
    clarificationUsed: false,
    completed: false,
    understandingLabel: null,
    history: [],
  };
}

const MAX_STORED_HISTORY = 12;
const MAX_STORED_HINTS = 12;

function trimForToken(text: string, maxLen = 320): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  return cleaned.length <= maxLen ? cleaned : `${cleaned.slice(0, maxLen - 3)}...`;
}

export function signSessionState(state: SessionState): string {
  const compactedState: SessionState = {
    ...state,
    previousHints: state.previousHints
      .slice(-MAX_STORED_HINTS)
      .map((h) => trimForToken(h, 280)),
    history: state.history.slice(-MAX_STORED_HISTORY).map((entry) => ({
      ...entry,
      learnerMessage: trimForToken(entry.learnerMessage, 320),
      tutorMessage: trimForToken(entry.tutorMessage, 320),
    })),
  };
  const payload = Buffer.from(JSON.stringify(compactedState), 'utf8').toString(
    'base64url'
  );
  const signature = crypto
    .createHmac('sha256', getHmacSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string): SessionState {
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new Error('INVALID_SESSION_TOKEN');
  }

  const [payload, signature] = parts;
  if (!payload || !signature) {
    throw new Error('INVALID_SESSION_TOKEN');
  }

  const expectedSignature = crypto
    .createHmac('sha256', getHmacSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSignature, 'utf8');

  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    throw new Error('INVALID_SESSION_TOKEN');
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as SessionState;

    if (
      typeof decoded.runId !== 'string' ||
      typeof decoded.turnCount !== 'number' ||
      typeof decoded.hintsUsed !== 'number' ||
      typeof decoded.clarificationUsed !== 'boolean' ||
      typeof decoded.completed !== 'boolean' ||
      !Array.isArray(decoded.history)
    ) {
      throw new Error('INVALID_SESSION_TOKEN');
    }

    return {
      ...decoded,
      attemptCount: decoded.attemptCount ?? decoded.turnCount,
      hintCount: decoded.hintCount ?? decoded.hintsUsed,
      hintRequested: Boolean(decoded.hintRequested),
      hintPromptPending: Boolean(decoded.hintPromptPending),
      previousHints: Array.isArray(decoded.previousHints)
        ? decoded.previousHints
        : [],
      answerStatus: decoded.answerStatus ?? 'idle',
      solutionRevealed: Boolean(decoded.solutionRevealed),
      researchPromptActive: Boolean(decoded.researchPromptActive),
      researchFirstMode: Boolean(decoded.researchFirstMode),
      lastMisconception: decoded.lastMisconception ?? null,
    };
  } catch {
    throw new Error('INVALID_SESSION_TOKEN');
  }
}
