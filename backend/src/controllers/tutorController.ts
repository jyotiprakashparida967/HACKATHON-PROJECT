import type { NextFunction, Request, Response } from 'express';
import { CONCEPT_CARD } from '../prompts/conceptCard.js';
import { defaultAIClient, type AIClient } from '../services/geminiService.js';
import {
  handleDeclineHint,
  handleRequestHint,
  handleShowSolution,
  processLearnerTurn,
  startNewRun,
} from '../services/tutorEngine.js';
import {
  hintRequestSchema,
  newRunRequestSchema,
  showSolutionRequestSchema,
  turnRequestSchema,
} from '../validators/tutorSchemas.js';

export function createTutorController(aiClient: AIClient = defaultAIClient) {
  return {
    getHealth(_req: Request, res: Response): void {
      const apiKeyConfigured = Boolean(
        process.env.GEMINI_API_KEY?.trim() &&
          process.env.GEMINI_API_KEY?.trim() !== 'your_gemini_api_key_here'
      );
      res.json({
        status: 'ok',
        service: 'mindora-api',
        model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
        aiConfigured: apiKeyConfigured,
      });
    },

    getConcept(_req: Request, res: Response): void {
      res.json({
        concept: CONCEPT_CARD,
      });
    },

    newRun(req: Request, res: Response, next: NextFunction): void {
      try {
        const parsed = newRunRequestSchema.parse(req.body);
        const result = startNewRun(Boolean(parsed?.researchFirstMode));
        res.json(result);
      } catch (err) {
        next(err);
      }
    },

    async submitTurn(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const parsed = turnRequestSchema.parse(req.body);
        const result = await processLearnerTurn(
          parsed.sessionToken,
          parsed.message,
          aiClient,
          parsed.researchFirstMode !== undefined
            ? { researchFirstMode: parsed.researchFirstMode }
            : undefined
        );
        res.json(result);
      } catch (err) {
        next(err);
      }
    },

    async requestHint(
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> {
      try {
        const parsed = hintRequestSchema.parse(req.body);
        const result = await handleRequestHint(parsed.sessionToken, aiClient);
        res.json(result);
      } catch (err) {
        next(err);
      }
    },

    declineHint(req: Request, res: Response, next: NextFunction): void {
      try {
        const parsed = hintRequestSchema.parse(req.body);
        const result = handleDeclineHint(parsed.sessionToken);
        res.json(result);
      } catch (err) {
        next(err);
      }
    },

    showSolution(req: Request, res: Response, next: NextFunction): void {
      try {
        const parsed = showSolutionRequestSchema.parse(req.body);
        const result = handleShowSolution(parsed.sessionToken);
        res.json(result);
      } catch (err) {
        next(err);
      }
    },
  };
}
