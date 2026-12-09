import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import * as callController from './call.controller';

const router = Router();

router.use(authenticate, requireActiveCouple);
router.get('/ice-servers', callController.getIceServers);
router.get('/history', callController.getCallHistory);

export default router;
