import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import { uploadMiddleware } from '../../middleware/upload.middleware';
import * as memoryController from './memory.controller';

const router = Router();

router.use(authenticate, requireActiveCouple);
router.get('/', memoryController.listMemories);
router.post('/', uploadMiddleware.single('image'), memoryController.createMemory);
router.delete('/:memoryId', memoryController.deleteMemory);

export default router;
