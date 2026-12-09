import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as coupleController from './couple.controller';
import {
  respondPairingSchema,
  sendPairingRequestSchema,
  unpairSchema,
  updateCoupleDatesSchema,
} from './couple.validation';

const router = Router();

router.use(authenticate);
router.post('/pair/request', validate(sendPairingRequestSchema), coupleController.sendRequest);
router.get('/pair/requests', coupleController.getRequests);
router.post('/pair/requests/:requestId/respond', validate(respondPairingSchema), coupleController.respondRequest);
router.get('/me', coupleController.getCurrentCouple);
router.patch('/me/dates', requireActiveCouple, validate(updateCoupleDatesSchema), coupleController.updateDates);
router.post('/me/unpair', requireActiveCouple, validate(unpairSchema), coupleController.unpair);

export default router;
