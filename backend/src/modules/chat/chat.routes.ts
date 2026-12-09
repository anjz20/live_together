import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import { uploadMiddleware } from '../../middleware/upload.middleware';
import * as chatController from './chat.controller';

const router = Router();

router.use(authenticate, requireActiveCouple);
router.get('/messages', chatController.getMessages);
router.post('/messages', chatController.sendMessage);
router.post('/media', uploadMiddleware.single('media'), chatController.uploadChatMedia);
router.post('/messages/:messageId/react', chatController.reactToMessage);
router.delete('/messages/:messageId', chatController.deleteMessage);

export default router;
