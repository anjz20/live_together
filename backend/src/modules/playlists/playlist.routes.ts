import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireActiveCouple } from '../../middleware/couple.middleware';
import * as playlistController from './playlist.controller';

const router = Router();

router.use(authenticate, requireActiveCouple);
router.get('/', playlistController.listPlaylists);
router.post('/', playlistController.createPlaylist);
router.post('/:playlistId/tracks', playlistController.addTrack);
router.delete('/:playlistId/tracks/:trackId', playlistController.removeTrack);

export default router;
