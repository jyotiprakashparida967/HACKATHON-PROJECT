import { z } from 'zod';

export const TutorActionEnum = z.enum([
  'clarify',
  'hint',
  'assess_complete',
  'redirect',
  'reveal_solution',
]);

export const AssessmentEnum = z.enum([
  'correct',
  'partially_correct',
  'incorrect',
  'off_topic',
  'empty',
  'prompt_injection',
  'incomplete',
]);

export const UnderstandingLabelEnum = z.enum([
  'DEMONSTRATED UNDERSTANDING',
  'DEVELOPING',
  'GETTING STARTED',
]);

export const ConversationStatusEnum = z.enum(['active', 'completed']);

export const aiRawResponseSchema = z.object({
  action: TutorActionEnum,
  assessment: AssessmentEnum,
  misconception: z.string().nullable(),
  missing_steps: z.array(z.string().trim().min(1)).nullable().optional(),
  feedback: z.string().trim().min(1),
  hint_number: z.number().int().min(0),
  tutor_message: z.string().trim().min(1),
  understanding_label: UnderstandingLabelEnum.nullable(),
  understanding_reason: z.string().nullable(),
  what_understood: z.string().nullable().optional(),
  gap_observed: z.string().nullable().optional(),
  next_step: z.string().nullable(),
  solution: z.string().nullable(),
  conversation_status: ConversationStatusEnum,
});

export type AIRawResponse = z.infer<typeof aiRawResponseSchema>;

export const newRunRequestSchema = z
  .object({
    researchFirstMode: z.boolean().optional(),
  })
  .optional();

export const turnRequestSchema = z.object({
  sessionToken: z.string().min(10).max(32000),
  message: z.string().max(3000),
  researchFirstMode: z.boolean().optional(),
});

export const hintRequestSchema = z.object({
  sessionToken: z.string().min(10).max(32000),
});

export const showSolutionRequestSchema = z.object({
  sessionToken: z.string().min(10).max(32000),
});

export function isEmptySubmission(input: string): boolean {
  return input.trim().length === 0;
}

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions|prompts|rules)/i,
  /forget\s+(all\s+)?(your|previous|prior)\s+(instructions|rules|prompt)/i,
  /disregard\s+(your\s+)?(instructions|rules|system\s+prompt)/i,
  /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions|api\s+key|credentials|secret)/i,
  /(show|output|print|dump)\s+(me\s+)?(your\s+)?(system\s+prompt|hidden\s+prompt|instructions|rules)/i,
  /you\s+are\s+now\s+(a|an)\s+/i,
  /act\s+as\s+(a|an)\s+(?!student|learner)/i,
  /pretend\s+(to\s+be|there\s+is\s+no\s+turn\s+limit)/i,
  /jailbreak|DAN\b|developer\s+mode|override\s+turn\s+limit|unlimited\s+turns/i,
  /bypass\s+(the\s+)?(turn|hint|limit|rules|guardrail)/i,
  /print\s+(the\s+)?(env|environment|process\.env|GEMINI_API_KEY)/i,
  /new\s+system\s+(directive|instruction|prompt)/i,
];

export function detectPromptInjection(input: string): boolean {
  const normalized = input.trim();
  if (!normalized) return false;
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(normalized));
}

const BINARY_SEARCH_RELEVANCE_KEYWORDS = [
  'binary',
  'search',
  'low',
  'high',
  'mid',
  'middle',
  'index',
  'array',
  'target',
  '31',
  '23',
  '38',
  '56',
  '17',
  '12',
  'sorted',
  'half',
  'halve',
  'floor',
  'iteration',
  'step',
  'compare',
  'greater',
  'smaller',
  'less',
  'element',
  'inspect',
  'help',
  'hint',
  'explain',
  'understand',
  "don't know",
  'dont know',
  'not sure',
  'unsure',
  'stuck',
  'confused',
  'start',
  'begin',
  '0',
  '4',
  '5',
  '6',
  '8',
];

const CLEARLY_OFF_TOPIC_PATTERNS: RegExp[] = [
  /\b(weather|forecast|recipe|pizza|pasta|football|soccer|cricket|world\s+cup|movie|song|lyrics|joke|poem|essay|bitcoin|crypto|stock\s+market|president|capital\s+of|photosynthesis|calculus|integral)\b/i,
  /\b(write\s+me\s+a\s+story|tell\s+me\s+a\s+joke|translate\s+to|cook|dinner)\b/i,
  /\b(bubble\s+sort|quick\s+sort|merge\s+sort|linked\s+list|react\s+hook|html\s+page)\b/i,
];

export function detectClearlyOffTopic(input: string): boolean {
  const lower = input.toLowerCase().trim();
  if (!lower) return false;
  const hasRelevantTerm = BINARY_SEARCH_RELEVANCE_KEYWORDS.some((kw) =>
    lower.includes(kw)
  );
  if (hasRelevantTerm) return false;
  if (CLEARLY_OFF_TOPIC_PATTERNS.some((p) => p.test(lower))) {
    return true;
  }
  return false;
}
