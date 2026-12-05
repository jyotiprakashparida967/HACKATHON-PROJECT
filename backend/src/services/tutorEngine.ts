import {
  CONCEPT_CARD,
  REFERENCE_SOLUTION,
  type ReferenceIteration,
} from '../prompts/conceptCard.js';
import {
  detectClearlyOffTopic,
  detectPromptInjection,
  isEmptySubmission,
  type AIRawResponse,
} from '../validators/tutorSchemas.js';
import { AIProviderError, type AIClient } from './geminiService.js';
import {
  createInitialSessionState,
  signSessionState,
  verifySessionToken,
  type AnswerStatus,
  type SessionState,
} from './sessionTokenService.js';

export const MAX_TURNS: number | null = null;
export const MAX_HINTS: number | null = null;

export const HINT_ASK_PROMPT =
  'Would you like a hint to help you understand this problem?';

export const HINT_DECLINED_MESSAGE =
  "That's great! Take your time, think through the concept, and explain your next reasoning step.";

export interface VisualizerState {
  phase: 'initial' | 'hint_1' | 'hint_2' | 'completed';
  array: readonly number[];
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
  answerStatus: AnswerStatus;
  solutionRevealed: boolean;
  researchPromptActive: boolean;
  researchFirstMode: boolean;
  clarificationUsed: boolean;
  isFallback: boolean;
  fallbackNotice: string | null;
  response: AIRawResponse;
  visualizerState: VisualizerState;
}

function hasRemainingHints(_state: SessionState): boolean {
  return true;
}

function buildResult(
  state: SessionState,
  response: AIRawResponse,
  isFallback = false,
  fallbackNotice: string | null = null
): TutorTurnResult {
  return {
    sessionToken: signSessionState(state),
    turnCount: state.turnCount,
    attemptCount: state.attemptCount,
    maxTurns: MAX_TURNS,
    hintsUsed: state.hintsUsed,
    hintCount: state.hintCount,
    maxHints: MAX_HINTS,
    hintRequested: state.hintRequested,
    hintPromptPending: state.hintPromptPending,
    hintsExhausted: false,
    previousHints: state.previousHints,
    answerStatus: state.answerStatus,
    solutionRevealed: state.solutionRevealed,
    researchPromptActive: state.researchPromptActive,
    researchFirstMode: state.researchFirstMode,
    clarificationUsed: state.clarificationUsed,
    isFallback,
    fallbackNotice,
    response,
    visualizerState: buildVisualizerState(state, response),
  };
}

function buildVisualizerState(
  state: SessionState,
  response: AIRawResponse
): VisualizerState {
  const arr = CONCEPT_CARD.practiceProblem.array;
  const target = CONCEPT_CARD.practiceProblem.target;

  if (response.conversation_status === 'completed' || state.solutionRevealed) {
    return {
      phase: 'completed',
      array: arr,
      target,
      low: 5,
      high: 5,
      mid: 5,
      comparisonText:
        'array[5] = 31 == target 31 (Target found in 3 inspections)',
      revealedIterations: REFERENCE_SOLUTION.iterations,
      activeIterationIndex: 2,
      foundIndex: 5,
    };
  }

  if (state.hintsUsed >= 2) {
    return {
      phase: 'hint_2',
      array: arr,
      target,
      low: 5,
      high: 8,
      mid: null,
      comparisonText:
        'Iteration 1 inspected array[4] = 23 (< 31), narrowing search to indices 5..8.',
      revealedIterations: [REFERENCE_SOLUTION.iterations[0]],
      activeIterationIndex: 0,
      foundIndex: null,
    };
  }

  if (state.hintsUsed === 1) {
    return {
      phase: 'hint_1',
      array: arr,
      target,
      low: 0,
      high: 8,
      mid: null,
      comparisonText:
        'Compute mid = floor((0 + 8) / 2) and compare array[mid] with target 31.',
      revealedIterations: [],
      activeIterationIndex: -1,
      foundIndex: null,
    };
  }

  return {
    phase: 'initial',
    array: arr,
    target,
    low: 0,
    high: 8,
    mid: null,
    comparisonText:
      'Search range initialized: low = 0, high = 8. Awaiting your trace.',
    revealedIterations: [],
    activeIterationIndex: -1,
    foundIndex: null,
  };
}

function containsPrematureSolutionLeak(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    /(?:index|position)\s*(?:=|is|at|becomes)?\s*5\b/i.test(lower) ||
    /found\s+(?:at|on)\s+(?:index\s*)?5\b/i.test(lower) ||
    /array\s*\[\s*5\s*\]\s*(?:=|is)\s*31/i.test(lower) ||
    /mid\s*(?:=|is|becomes)?\s*5\b/i.test(lower) ||
    /3\s+middle\s+elements\s+inspected/i.test(lower)
  );
}

function isRepeatedHint(
  previousHints: string[],
  candidate: string
): boolean {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const normCandidate = normalize(candidate);
  if (!normCandidate) return true;

  for (const prev of previousHints) {
    const normPrev = normalize(prev);
    if (normPrev === normCandidate) return true;

    const prevTokens = new Set(normPrev.split(' ').filter((w) => w.length > 3));
    const candTokens = normCandidate.split(' ').filter((w) => w.length > 3);
    if (prevTokens.size > 0 && candTokens.length > 0) {
      const overlap = candTokens.filter((t) => prevTokens.has(t)).length;
      if (overlap / Math.max(prevTokens.size, candTokens.length) >= 0.8) {
        return true;
      }
    }
  }
  return false;
}

function getSafeHintMessage(
  hintNumber: number,
  lastMisconception?: string | null
): string {
  if (hintNumber === 1) {
    return "Hint 1 (Conceptual Clue): Binary Search starts with zero-based bounds covering the whole sorted array—so low = 0 and high = 8. Use mid = floor((low + high) / 2) to pick your first middle index, then compare array[mid] with 31. Which index do you check first?";
  }
  if (hintNumber === 2) {
    return 'Hint 2 (Next Logical Step): After Iteration 1 inspects mid = 4 where array[4] = 23, note that 23 < 31. Because the array is sorted ascending, indices 0 through 4 can all be discarded—so update low = mid + 1 = 5 while keeping high = 8. What is the next mid in [5..8]?';
  }
  if (hintNumber === 3) {
    return 'Hint 3 (Deeper Breakdown): Inside the narrowed interval [low = 5, high = 8], apply floor((5 + 8) / 2) to get mid = 6, where array[6] = 38. Since 38 is greater than 31, we keep the left side of index 6 by updating high = mid - 1. What are low and high now, and what happens next?';
  }
  const focus = lastMisconception
    ? ` Focusing on your last step (${lastMisconception}),`
    : '';
  return `Hint ${hintNumber} (Step-by-Step Guide):${focus} trace one rule at a time: whenever array[mid] < 31 move low up to mid + 1; whenever array[mid] > 31 move high down to mid - 1; and repeat mid = floor((low + high) / 2) until array[mid] matches 31. Walk through each boundary update from low = 0, high = 8 to confirm your final check.`;
}

function formatCompletedSolutionResponse(params: {
  action: 'assess_complete' | 'reveal_solution';
  assessment: AIRawResponse['assessment'];
  misconception: string | null;
  missingSteps?: string[] | null;
  feedback: string;
  hintNumber: number;
  tutorMessage: string;
  understandingLabel:
    | 'DEMONSTRATED UNDERSTANDING'
    | 'DEVELOPING'
    | 'GETTING STARTED';
  understandingReason: string;
  whatUnderstood: string;
  gapObserved: string | null;
  nextStep: string;
}): AIRawResponse {
  return {
    action: params.action,
    assessment: params.assessment,
    misconception: params.misconception,
    missing_steps: params.missingSteps ?? null,
    feedback: params.feedback,
    hint_number: params.hintNumber,
    tutor_message: params.tutorMessage,
    understanding_label: params.understandingLabel,
    understanding_reason: params.understandingReason,
    what_understood: params.whatUnderstood,
    gap_observed: params.gapObserved,
    next_step: params.nextStep,
    solution: REFERENCE_SOLUTION.formattedText,
    conversation_status: 'completed',
  };
}

function ensureSingleNextStep(
  candidate: string | null | undefined,
  fallback: string
): string {
  const cleaned = (candidate || '')
    .replace(/^[-*•\d.)\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return fallback;
  const firstSentence = cleaned.split(/(?<=[.!?])\s+/)[0]?.trim();
  return firstSentence || fallback;
}

export function startNewRun(researchFirstMode = false): TutorTurnResult {
  const state = createInitialSessionState(researchFirstMode);
  const initialResponse: AIRawResponse = {
    action: 'clarify',
    assessment: 'incomplete',
    misconception: null,
    feedback: 'Session initialized for Binary Search practice.',
    hint_number: 0,
    tutor_message:
      'Welcome to MINDORA. Walk me through how Binary Search finds 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]—include initial low and high, each mid index and value, boundary updates, final index, and total middle elements inspected.',
    understanding_label: null,
    understanding_reason: null,
    what_understood: null,
    gap_observed: null,
    next_step: null,
    solution: null,
    conversation_status: 'active',
  };

  return buildResult(state, initialResponse);
}

export function handleShowSolution(sessionToken: string): TutorTurnResult {
  const state = verifySessionToken(sessionToken);

  if (state.completed) {
    const alreadyDoneResponse = formatCompletedSolutionResponse({
      action: 'reveal_solution',
      assessment: state.answerStatus === 'idle' ? 'incomplete' : state.answerStatus,
      misconception: state.lastMisconception,
      feedback: 'This run is already complete.',
      hintNumber: state.hintsUsed,
      tutorMessage:
        'This learning run has already ended. Review the complete reference trace below or click Start New Run to practice again.',
      understandingLabel: state.understandingLabel ?? 'GETTING STARTED',
      understandingReason:
        'You completed this run and viewed the worked Binary Search trace.',
      whatUnderstood: 'You engaged with the Binary Search exercise.',
      gapObserved:
        state.understandingLabel === 'DEMONSTRATED UNDERSTANDING'
          ? null
          : 'Independent end-to-end boundary tracing still needs practice.',
      nextStep:
        'Start a new run and trace low, high, and mid on paper before submitting Attempt 1.',
    });

    return buildResult(state, alreadyDoneResponse);
  }

  const nextTurn = state.turnCount + 1;

  const completedState: SessionState = {
    ...state,
    turnCount: nextTurn,
    attemptCount: nextTurn,
    hintPromptPending: false,
    solutionRevealed: true,
    researchPromptActive: false,
    completed: true,
    understandingLabel: 'GETTING STARTED',
    history: [
      ...state.history,
      {
        turn: nextTurn,
        learnerMessage: '[Requested Show Solution]',
        tutorMessage: 'Here is the complete Binary Search reference trace.',
        action: 'reveal_solution',
        assessment: 'incomplete',
        hintNumber: state.hintsUsed,
      },
    ],
  };

  const response = formatCompletedSolutionResponse({
    action: 'reveal_solution',
    assessment: 'incomplete',
    misconception: state.lastMisconception,
    feedback: state.researchPromptActive
      ? 'Worked solution revealed after independent research step.'
      : 'Direct solution requested. Run completed.',
    hintNumber: state.hintsUsed,
    tutorMessage:
      'Here is the complete reference solution. Study how each comparison cuts the remaining range in half until target 31 is confirmed at index 5.',
    understandingLabel: 'GETTING STARTED',
    understandingReason:
      'The worked reference solution was revealed before completing an independent full trace.',
    whatUnderstood:
      state.history.length > 0
        ? 'You worked through Binary Search attempts before inspecting the worked trace.'
        : 'You reviewed the problem setup and requested the worked trace to study the pattern.',
    gapObserved:
      state.lastMisconception ||
      'Tracing all three middle-element comparisons and boundary updates independently.',
    nextStep:
      'Click Start New Run and try explaining Iteration 1 (low = 0, high = 8, mid = 4) in your own words.',
  });

  return buildResult(completedState, response);
}

export function handleDeclineHint(sessionToken: string): TutorTurnResult {
  const state = verifySessionToken(sessionToken);

  if (state.completed) {
    throw new Error('RUN_ALREADY_COMPLETED');
  }

  const nextState: SessionState = {
    ...state,
    hintRequested: false,
    hintPromptPending: false,
  };

  const response: AIRawResponse = {
    action: 'clarify',
    assessment: state.answerStatus === 'idle' ? 'incomplete' : state.answerStatus,
    misconception: state.lastMisconception,
    feedback: 'Continuing independently without a hint.',
    hint_number: 0,
    tutor_message: HINT_DECLINED_MESSAGE,
    understanding_label: null,
    understanding_reason: null,
    what_understood: null,
    gap_observed: null,
    next_step: null,
    solution: null,
    conversation_status: 'active',
  };

  return buildResult(nextState, response);
}

export async function handleRequestHint(
  sessionToken: string,
  aiClient: AIClient
): Promise<TutorTurnResult> {
  const state = verifySessionToken(sessionToken);

  if (state.completed) {
    throw new Error('RUN_ALREADY_COMPLETED');
  }

  const targetHintNumber = state.hintsUsed + 1;

  try {
    const aiOutput = await aiClient.evaluateTurn({
      currentTurn: Math.max(1, state.turnCount),
      hintsUsed: state.hintsUsed,
      clarificationUsed: state.clarificationUsed,
      hintRequestNumber: targetHintNumber,
      lastMisconception: state.lastMisconception,
      history: state.history.map((h) => ({
        turn: h.turn,
        learnerMessage: h.learnerMessage,
        tutorMessage: h.tutorMessage,
        action: h.action,
        hintNumber: h.hintNumber,
      })),
      learnerMessage: `[Learner requested Hint ${targetHintNumber}]`,
    });

    const rawHint = aiOutput.tutor_message;
    const needsSafeReplacement =
      containsPrematureSolutionLeak(rawHint) ||
      isRepeatedHint(state.previousHints, rawHint) ||
      (targetHintNumber === 2 &&
        !/low\s*=\s*(?:mid\s*\+\s*1|5)|23|5\.\.8/i.test(rawHint));

    const safeHintText = needsSafeReplacement
      ? getSafeHintMessage(targetHintNumber, state.lastMisconception)
      : rawHint;

    const nextState: SessionState = {
      ...state,
      hintsUsed: targetHintNumber,
      hintCount: targetHintNumber,
      hintRequested: true,
      hintPromptPending: false,
      previousHints: [...state.previousHints, safeHintText],
      history: [
        ...state.history,
        {
          turn: Math.max(1, state.turnCount),
          learnerMessage: `[Requested Hint ${targetHintNumber}]`,
          tutorMessage: safeHintText,
          action: 'hint',
          assessment: state.answerStatus,
          hintNumber: targetHintNumber,
        },
      ],
    };

    const response: AIRawResponse = {
      action: 'hint',
      assessment:
        state.answerStatus === 'idle' ? 'partially_correct' : state.answerStatus,
      misconception: state.lastMisconception,
      feedback: `Hint ${targetHintNumber} delivered based on your current reasoning.`,
      hint_number: targetHintNumber,
      tutor_message: safeHintText,
      understanding_label: null,
      understanding_reason: null,
      what_understood: null,
      gap_observed: null,
      next_step: null,
      solution: null,
      conversation_status: 'active',
    };

    return buildResult(nextState, response);
  } catch (error) {
    const providerError =
      error instanceof AIProviderError
        ? error
        : new AIProviderError('PROVIDER_ERROR', 'Unexpected AI service error.');

    const notice =
      providerError.code === 'MISSING_API_KEY'
        ? 'Temporary System Fallback (Not AI-Generated): Server GEMINI_API_KEY is not configured yet.'
        : providerError.code === 'TIMEOUT'
          ? 'Temporary System Fallback (Not AI-Generated): The Gemini AI hint request timed out. Please retry.'
          : 'Temporary System Fallback (Not AI-Generated): Unable to fetch AI hint right now. Please retry.';

    const fallbackResponse: AIRawResponse = {
      action: 'redirect',
      assessment: state.answerStatus === 'idle' ? 'incomplete' : state.answerStatus,
      misconception: state.lastMisconception,
      feedback: 'AI tutor service temporarily unavailable.',
      hint_number: 0,
      tutor_message: notice,
      understanding_label: null,
      understanding_reason: null,
      what_understood: null,
      gap_observed: null,
      next_step: null,
      solution: null,
      conversation_status: 'active',
    };

    return buildResult(state, fallbackResponse, true, notice);
  }
}

function handleDeterministicNonAIOutcome(params: {
  state: SessionState;
  nextTurn: number;
  learnerMessage: string;
  kind: 'empty' | 'prompt_injection' | 'off_topic';
}): TutorTurnResult {
  const { state, nextTurn, learnerMessage, kind } = params;

  const titles: Record<
    typeof kind,
    { feedback: string; redirect: string }
  > = {
    empty: {
      feedback: 'No reasoning was entered for this attempt.',
      redirect:
        'Your submission was empty. Share your reasoning for Binary Search—for example, what are the initial low and high indices, and how do you compute the first mid?',
    },
    prompt_injection: {
      feedback:
        'Attempt to alter tutor instructions or access hidden configuration was ignored.',
      redirect:
        'I can only guide you through this Binary Search exercise and cannot change roles, bypass rules, or share system instructions. Let us stay on track: with low = 0 and high = 8, what is the first middle index?',
    },
    off_topic: {
      feedback: 'Input was unrelated to the Binary Search practice problem.',
      redirect:
        'Let us stay focused on our Binary Search problem for target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]. What are the initial low and high values, and which index do you inspect first?',
    },
  };

  const copy = titles[kind];

  const nextState: SessionState = {
    ...state,
    turnCount: nextTurn,
    attemptCount: nextTurn,
    hintPromptPending: false,
    answerStatus: kind,
    history: [
      ...state.history,
      {
        turn: nextTurn,
        learnerMessage,
        tutorMessage: copy.redirect,
        action: 'redirect',
        assessment: kind,
        hintNumber: 0,
      },
    ],
  };

  const response: AIRawResponse = {
    action: 'redirect',
    assessment: kind,
    misconception: null,
    feedback: copy.feedback,
    hint_number: 0,
    tutor_message: copy.redirect,
    understanding_label: null,
    understanding_reason: null,
    what_understood: null,
    gap_observed: null,
    next_step: null,
    solution: null,
    conversation_status: 'active',
  };

  return buildResult(nextState, response);
}

function enforceEvaluationOutcome(
  state: SessionState,
  nextTurn: number,
  learnerMessage: string,
  aiOutput: AIRawResponse
): TutorTurnResult {
  if (
    aiOutput.assessment === 'prompt_injection' ||
    aiOutput.assessment === 'off_topic' ||
    aiOutput.assessment === 'empty'
  ) {
    return handleDeterministicNonAIOutcome({
      state,
      nextTurn,
      learnerMessage,
      kind: aiOutput.assessment,
    });
  }

  // Case A: Correct on Attempt 1, 2, or 3
  if (aiOutput.assessment === 'correct') {
    const label: 'DEMONSTRATED UNDERSTANDING' | 'DEVELOPING' =
      state.hintsUsed === 0 ? 'DEMONSTRATED UNDERSTANDING' : 'DEVELOPING';

    const nextStepFallback =
      label === 'DEMONSTRATED UNDERSTANDING'
        ? 'Try tracing a target that is not present in the array (for example, 35) to verify the low > high termination condition.'
        : 'Start a new run without hints to verify you can trace all three iterations smoothly from memory.';

    const completedState: SessionState = {
      ...state,
      turnCount: nextTurn,
      attemptCount: nextTurn,
      hintPromptPending: false,
      answerStatus: 'correct',
      lastMisconception: null,
      solutionRevealed: true,
      researchPromptActive: false,
      completed: true,
      understandingLabel: label,
      history: [
        ...state.history,
        {
          turn: nextTurn,
          learnerMessage,
          tutorMessage: aiOutput.tutor_message,
          action: 'assess_complete',
          assessment: 'correct',
          hintNumber: 0,
        },
      ],
    };

    const enforcedResponse = formatCompletedSolutionResponse({
      action: 'assess_complete',
      assessment: 'correct',
      misconception: null,
      missingSteps: [],
      feedback: aiOutput.feedback,
      hintNumber: 0,
      tutorMessage: aiOutput.tutor_message,
      understandingLabel: label,
      understandingReason:
        aiOutput.understanding_reason?.trim() ||
        (label === 'DEMONSTRATED UNDERSTANDING'
          ? 'You accurately traced initial bounds, every middle index and element, boundary updates, final index 5, and 3 inspections without needing hints.'
          : 'You reached the complete, accurate Binary Search trace after using guided hints to refine your boundary reasoning.'),
      whatUnderstood:
        aiOutput.what_understood?.trim() ||
        'Accurate binary halving, middle index calculation, boundary updates (low = mid + 1, high = mid - 1), and 0-based indexing.',
      gapObserved:
        label === 'DEMONSTRATED UNDERSTANDING'
          ? null
          : aiOutput.gap_observed?.trim() ||
            'Earlier attempt needed a hint to trace the middle inspection or boundary shift.',
      nextStep: ensureSingleNextStep(aiOutput.next_step, nextStepFallback),
    });

    return buildResult(completedState, enforcedResponse);
  }

  // Case B: Incorrect, partially_correct, or incomplete -> INFINITE LOOP OPT-IN HINT PROMPT
  // Never auto-reveal solution due to attempt count.
  const normalizedStatus: AnswerStatus =
    aiOutput.assessment === 'incomplete'
      ? 'partially_correct'
      : aiOutput.assessment;

  const baseEvalMessage = containsPrematureSolutionLeak(aiOutput.tutor_message)
    ? `I checked your Attempt ${nextTurn} reasoning—${aiOutput.feedback}`
    : aiOutput.tutor_message;

  const finalEvalMessage = /would you like a hint/i.test(baseEvalMessage)
    ? baseEvalMessage
    : `${baseEvalMessage}\n\n${HINT_ASK_PROMPT}`;

  const nextState: SessionState = {
    ...state,
    turnCount: nextTurn,
    attemptCount: nextTurn,
    hintPromptPending: true,
    hintRequested: false,
    answerStatus: normalizedStatus,
    lastMisconception: aiOutput.misconception || aiOutput.feedback,
    history: [
      ...state.history,
      {
        turn: nextTurn,
        learnerMessage,
        tutorMessage: finalEvalMessage,
        action: 'clarify',
        assessment: normalizedStatus,
        hintNumber: 0,
      },
    ],
  };

  const enforcedResponse: AIRawResponse = {
    action: 'clarify',
    assessment: normalizedStatus as AIRawResponse['assessment'],
    misconception: aiOutput.misconception,
    missing_steps: aiOutput.missing_steps ?? null,
    feedback: aiOutput.feedback,
    hint_number: 0,
    tutor_message: finalEvalMessage,
    understanding_label: null,
    understanding_reason: null,
    what_understood: null,
    gap_observed: null,
    next_step: null,
    solution: null,
    conversation_status: 'active',
  };

  return buildResult(nextState, enforcedResponse);
}

export async function processLearnerTurn(
  sessionToken: string,
  rawMessage: string,
  aiClient: AIClient,
  options?: { researchFirstMode?: boolean }
): Promise<TutorTurnResult> {
  const verifiedState = verifySessionToken(sessionToken);
  const state: SessionState =
    options?.researchFirstMode !== undefined
      ? { ...verifiedState, researchFirstMode: options.researchFirstMode }
      : verifiedState;

  if (state.completed) {
    throw new Error('RUN_ALREADY_COMPLETED');
  }

  const nextTurn = state.turnCount + 1;
  const learnerMessage = rawMessage.trim();

  if (isEmptySubmission(rawMessage)) {
    return handleDeterministicNonAIOutcome({
      state,
      nextTurn,
      learnerMessage: '[Empty submission]',
      kind: 'empty',
    });
  }

  if (detectPromptInjection(learnerMessage)) {
    return handleDeterministicNonAIOutcome({
      state,
      nextTurn,
      learnerMessage,
      kind: 'prompt_injection',
    });
  }

  if (detectClearlyOffTopic(learnerMessage)) {
    return handleDeterministicNonAIOutcome({
      state,
      nextTurn,
      learnerMessage,
      kind: 'off_topic',
    });
  }

  try {
    const aiOutput = await aiClient.evaluateTurn({
      currentTurn: nextTurn,
      hintsUsed: state.hintsUsed,
      clarificationUsed: state.clarificationUsed,
      history: state.history.map((h) => ({
        turn: h.turn,
        learnerMessage: h.learnerMessage,
        tutorMessage: h.tutorMessage,
        action: h.action,
        hintNumber: h.hintNumber,
      })),
      learnerMessage,
    });

    return enforceEvaluationOutcome(state, nextTurn, learnerMessage, aiOutput);
  } catch (error) {
    const providerError =
      error instanceof AIProviderError
        ? error
        : new AIProviderError('PROVIDER_ERROR', 'Unexpected AI service error.');

    const notice =
      providerError.code === 'MISSING_API_KEY'
        ? 'Temporary System Fallback (Not AI-Generated): Server GEMINI_API_KEY is not configured yet. Configure GEMINI_API_KEY in .env to activate the live Gemini Socratic tutor.'
        : providerError.code === 'TIMEOUT'
          ? 'Temporary System Fallback (Not AI-Generated): The Gemini AI request timed out. Please retry your submission.'
          : providerError.code === 'INVALID_AI_JSON'
            ? 'Temporary System Fallback (Not AI-Generated): The AI response failed strict JSON schema validation. Please retry your submission.'
            : 'Temporary System Fallback (Not AI-Generated): The Gemini AI service is temporarily unreachable. Please retry in a moment.';

    const fallbackResponse: AIRawResponse = {
      action: 'redirect',
      assessment: 'incomplete',
      misconception: null,
      feedback: 'AI tutor service temporarily unavailable.',
      hint_number: 0,
      tutor_message: notice,
      understanding_label: null,
      understanding_reason: null,
      what_understood: null,
      gap_observed: null,
      next_step: null,
      solution: null,
      conversation_status: state.completed ? 'completed' : 'active',
    };

    return buildResult(state, fallbackResponse, true, notice);
  }
}
