import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as notificationController from './notification.controller';

const router = Router();

router.use(authenticate);
router.get('/', notificationController.listNotifications);
router.post('/read-all', notificationController.markAllRead);

export default router;
