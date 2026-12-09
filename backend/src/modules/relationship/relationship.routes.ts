import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import * as relationshipController from './relationship.controller';

const router = Router();

router.use(authenticate, requireActiveCouple);
router.get('/daily-question', relationshipController.getTodayQuestion);
router.post('/daily-question/answer', relationshipController.answerTodayQuestion);
router.get('/letters', relationshipController.listLetters);
router.post('/letters', relationshipController.createLetter);
router.post('/letters/:letterId/open', relationshipController.openLetter);
router.get('/bucket-list', relationshipController.listBucketList);
router.post('/bucket-list', relationshipController.createBucketItem);
router.patch('/bucket-list/:itemId/toggle', relationshipController.toggleBucketItem);
router.post('/gifts', relationshipController.sendVirtualGift);

export default router;
