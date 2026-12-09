import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import * as musicController from './music.controller';

const router = Router();

router.use(authenticate, requireActiveCouple);
router.get('/room', musicController.getMusicRoom);

export default router;
