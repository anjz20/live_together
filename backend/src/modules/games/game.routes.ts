import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import * as gameController from './game.controller';

const router = Router();

router.use(authenticate, requireActiveCouple);
router.post('/sessions', gameController.createOrResumeGame);
router.get('/history', gameController.getGameHistory);
router.get('/sessions/:sessionId', gameController.getGameSession);

export default router;
