import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { uploadMiddleware } from '../../middleware/upload.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as userController from './user.controller';
import { registerFcmSchema, updatePreferencesSchema, updateProfileSchema } from './user.validation';

const router = Router();

router.use(authenticate);
router.get('/me', userController.getMe);
router.patch('/me', validate(updateProfileSchema), userController.updateProfile);
router.patch('/me/preferences', validate(updatePreferencesSchema), userController.updatePreferences);
router.post('/me/fcm', validate(registerFcmSchema), userController.registerFcmToken);
router.post('/me/avatar', uploadMiddleware.single('avatar'), userController.uploadAvatar);
router.delete('/me', userController.deleteAccount);

export default router;
