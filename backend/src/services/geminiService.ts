import { GoogleGenAI, Type } from '@google/genai';
import {
  aiRawResponseSchema,
  type AIRawResponse,
} from '../validators/tutorSchemas.js';
import {
  buildTurnUserPrompt,
  SOCRATIC_SYSTEM_PROMPT,
  type PromptContext,
} from '../prompts/socraticPrompt.js';

export type AICallErrorCode =
  | 'MISSING_API_KEY'
  | 'INVALID_AI_JSON'
  | 'TIMEOUT'
  | 'PROVIDER_ERROR';

export class AIProviderError extends Error {
  readonly code: AICallErrorCode;

  constructor(code: AICallErrorCode, message: string) {
    super(message);
    this.name = 'AIProviderError';
    this.code = code;
  }
}

export interface AIClient {
  evaluateTurn(context: PromptContext): Promise<AIRawResponse>;
}

const GEMINI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    action: {
      type: Type.STRING,
      enum: ['clarify', 'hint', 'assess_complete', 'redirect', 'reveal_solution'],
    },
    assessment: {
      type: Type.STRING,
      enum: [
        'correct',
        'partially_correct',
        'incorrect',
        'off_topic',
        'empty',
        'prompt_injection',
        'incomplete',
      ],
    },
    misconception: { type: Type.STRING, nullable: true },
    missing_steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      nullable: true,
    },
    feedback: { type: Type.STRING },
    hint_number: { type: Type.INTEGER },
    tutor_message: { type: Type.STRING },
    understanding_label: {
      type: Type.STRING,
      enum: ['DEMONSTRATED UNDERSTANDING', 'DEVELOPING', 'GETTING STARTED'],
      nullable: true,
    },
    understanding_reason: { type: Type.STRING, nullable: true },
    what_understood: { type: Type.STRING, nullable: true },
    gap_observed: { type: Type.STRING, nullable: true },
    next_step: { type: Type.STRING, nullable: true },
    solution: { type: Type.STRING, nullable: true },
    conversation_status: {
      type: Type.STRING,
      enum: ['active', 'completed'],
    },
  },
  required: [
    'action',
    'assessment',
    'misconception',
    'feedback',
    'hint_number',
    'tutor_message',
    'understanding_label',
    'understanding_reason',
    'next_step',
    'solution',
    'conversation_status',
  ],
};

export function parseAndValidateAIJson(rawText: string): AIRawResponse {
  let parsed: unknown;
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '');
    parsed = JSON.parse(cleaned);
  } catch {
    throw new AIProviderError(
      'INVALID_AI_JSON',
      'AI response was not valid JSON.'
    );
  }

  const validation = aiRawResponseSchema.safeParse(parsed);
  if (!validation.success) {
    throw new AIProviderError(
      'INVALID_AI_JSON',
      `AI response failed schema validation: ${validation.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ')}`
    );
  }

  return validation.data;
}

const cachedClients = new Map<string, GoogleGenAI>();

function getGeminiClient(apiKey: string): GoogleGenAI {
  let client = cachedClients.get(apiKey);
  if (!client) {
    client = new GoogleGenAI({ apiKey });
    cachedClients.set(apiKey, client);
  }
  return client;
}

export class GeminiAIClient implements AIClient {
  async evaluateTurn(context: PromptContext): Promise<AIRawResponse> {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      throw new AIProviderError(
        'MISSING_API_KEY',
        'GEMINI_API_KEY is not configured on the server.'
      );
    }

    const modelName = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
    const timeoutMs = Number(process.env.GEMINI_TIMEOUT_MS) || 20000;
    const ai = getGeminiClient(apiKey);

    let responseText = '';
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    try {
      const generationPromise = ai.models.generateContent({
        model: modelName,
        contents: buildTurnUserPrompt(context),
        config: {
          systemInstruction: SOCRATIC_SYSTEM_PROMPT,
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: GEMINI_RESPONSE_SCHEMA,
        },
      });

      const timeoutPromise = new Promise<never>((_resolve, reject) => {
        timeoutHandle = setTimeout(() => {
          reject(
            new AIProviderError(
              'TIMEOUT',
              `Gemini API request timed out after ${timeoutMs}ms.`
            )
          );
        }, timeoutMs);
      });

      const response = await Promise.race([generationPromise, timeoutPromise]);
      responseText = response.text ?? '';
    } catch (error) {
      if (error instanceof AIProviderError) {
        throw error;
      }
      const message =
        error instanceof Error ? error.message : 'Gemini request failed.';
      throw new AIProviderError('PROVIDER_ERROR', message);
    } finally {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
    }

    if (!responseText.trim()) {
      throw new AIProviderError(
        'INVALID_AI_JSON',
        'Gemini returned an empty response.'
      );
    }

    return parseAndValidateAIJson(responseText);
  }
}

export const defaultAIClient = new GeminiAIClient();
