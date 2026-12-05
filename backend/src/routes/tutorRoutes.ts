import { Router } from 'express';
import { createTutorController } from '../controllers/tutorController.js';
import type { AIClient } from '../services/geminiService.js';

export function createTutorRouter(aiClient?: AIClient): Router {
  const router = Router();
  const controller = createTutorController(aiClient);

  router.get('/health', controller.getHealth);
  router.get('/concept', controller.getConcept);

  router.post('/tutor/new-run', controller.newRun);
  router.post('/tutor/reset', controller.newRun);

  router.post('/tutor/turn', controller.submitTurn);
  router.post('/tutor/message', controller.submitTurn);

  router.post('/tutor/hint', controller.requestHint);
  router.post('/tutor/hint-decline', controller.declineHint);

  router.post('/tutor/show-solution', controller.showSolution);
  router.post('/tutor/solution', controller.showSolution);

  return router;
}
