import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/together',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'together_dev_access_secret_key_change_me',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'together_dev_refresh_secret_key_change_me',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  /** The address people reach this server at from outside, such as https://together.example. Used in invitation links. */
  publicUrl: (process.env.PUBLIC_URL || '').replace(/\/+$/, ''),
  /** Where someone without the app can get it. Shown on the invitation page. */
  appDownloadUrl: process.env.APP_DOWNLOAD_URL || '',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    region: process.env.AWS_REGION || 'us-east-1',
    bucket: process.env.AWS_S3_BUCKET || '',
  },
  fcm: {
    projectId: process.env.FCM_PROJECT_ID || '',
    clientEmail: process.env.FCM_CLIENT_EMAIL || '',
    privateKey: process.env.FCM_PRIVATE_KEY || '',
  },
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  webrtc: {
    stunUrl: process.env.STUN_URL || 'stun:stun.l.google.com:19302',
    turnUrl: process.env.TURN_URL || '',
    turnUsername: process.env.TURN_USERNAME || '',
    turnCredential: process.env.TURN_CREDENTIAL || '',
  },
  spotify: {
    clientId: process.env.SPOTIFY_CLIENT_ID || '',
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET || '',
  },
};
