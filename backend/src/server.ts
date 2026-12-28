import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import http from 'http';
import morgan from 'morgan';
import path from 'path';
import { connectDatabase } from './config/database';
import { env } from './config/env';
import { errorHandler } from './middleware/error.middleware';
import { apiLimiter } from './middleware/rateLimit.middleware';
import authRoutes from './modules/auth/auth.routes';
import callRoutes from './modules/calls/call.routes';
import chatRoutes from './modules/chat/chat.routes';
import coupleRoutes from './modules/couples/couple.routes';
import { invitePage } from './modules/couples/coupleInvite.page';
import gameRoutes from './modules/games/game.routes';
import memoryRoutes from './modules/memories/memory.routes';
import musicRoutes from './modules/music/music.routes';
import notificationRoutes from './modules/notifications/notification.routes';
import playlistRoutes from './modules/playlists/playlist.routes';
import relationshipRoutes from './modules/relationship/relationship.routes';
import userRoutes from './modules/users/user.routes';
import watchRoomRoutes from './modules/watch-rooms/watchRoom.routes';
import { GameSessionModel } from './modules/games/gameSession.model';
import { initializeSocketServer, resetRealtimeState } from './sockets';
import { logger } from './utils/logger';

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/api', apiLimiter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'together-backend', timestamp: new Date().toISOString() });
});

app.get('/invite/:token', apiLimiter, invitePage);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/couples', coupleRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/music', musicRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/watch-rooms', watchRoomRoutes);
app.use('/api/memories', memoryRoutes);
app.use('/api/relationship', relationshipRoutes);
app.use('/api/notifications', notificationRoutes);

app.use(errorHandler);

initializeSocketServer(server);

async function bootstrap(): Promise<void> {
  await connectDatabase();
  // The unique index is what stops two phones from opening the same game twice.
  await GameSessionModel.init();
  await resetRealtimeState();
  server.listen(env.port, () => {
    logger.info(`Together backend running on port ${env.port}`);
  });
}

bootstrap();
