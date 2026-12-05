import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: 'Requested API endpoint does not exist.',
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Invalid request payload.',
      details: err.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
    });
    return;
  }

  if (err instanceof Error) {
    if (err.message === 'CORS_NOT_ALLOWED') {
      res.status(403).json({
        error: 'CORS_NOT_ALLOWED',
        message: 'Origin is not permitted by CORS policy.',
      });
      return;
    }

    if (err.message === 'INVALID_SESSION_TOKEN') {
      res.status(400).json({
        error: 'INVALID_SESSION_TOKEN',
        message:
          'Session state token is invalid or expired. Please click Start New Run.',
      });
      return;
    }

    if (err.message === 'RUN_ALREADY_COMPLETED') {
      res.status(409).json({
        error: 'RUN_ALREADY_COMPLETED',
        message:
          'This learning run is already complete. Click Start New Run to begin a fresh attempt.',
      });
      return;
    }
  }

  res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected server error occurred.',
  });
}
