import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as coupleController from './couple.controller';
import * as inviteController from './coupleInvite.controller';
import {
  respondPairingSchema,
  sendPairingRequestSchema,
  unpairSchema,
  updateCoupleDatesSchema,
} from './couple.validation';

const router = Router();

// Before sign-in, so the app can say who is inviting while someone creates their account.
router.get('/invites/:token', inviteController.describe);

router.use(authenticate);
router.get('/invites', inviteController.current);
router.post('/invites', inviteController.create);
router.delete('/invites', inviteController.cancel);
router.post('/invites/:token/accept', inviteController.accept);
router.post('/pair/request', validate(sendPairingRequestSchema), coupleController.sendRequest);
router.get('/pair/requests', coupleController.getRequests);
router.post('/pair/requests/:requestId/respond', validate(respondPairingSchema), coupleController.respondRequest);
router.get('/me', coupleController.getCurrentCouple);
router.patch('/me/dates', requireActiveCouple, validate(updateCoupleDatesSchema), coupleController.updateDates);
router.post('/me/unpair', requireActiveCouple, validate(unpairSchema), coupleController.unpair);

export default router;
