import { Request } from 'express';

export interface AuthUserPayload {
  userId: string;
  email: string;
  coupleId?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}
