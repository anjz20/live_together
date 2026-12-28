import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import * as watchRoomController from './watchRoom.controller';

const router = Router();

router.use(authenticate, requireActiveCouple);
router.get('/active', watchRoomController.getActiveWatchRoom);
router.get('/recent', watchRoomController.listRecentVideos);
router.post('/', watchRoomController.createWatchRoom);

export default router;
