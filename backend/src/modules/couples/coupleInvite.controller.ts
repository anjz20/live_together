import { NextFunction, Request, Response } from 'express';
import { AuthenticatedRequest } from '../../types/express';
import { ICoupleInvite } from './coupleInvite.model';
import { inviteUrl } from './coupleInvite.page';
import * as invites from './coupleInvite.service';

const toLink = (req: Request, { token, expiresAt }: ICoupleInvite) => ({ token, expiresAt, url: inviteUrl(req, token) });

export async function current(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const invite = await invites.findOpenInvite(req.user!.userId);
    res.json({ success: true, data: invite && toLink(req, invite) });
  } catch (error) {
    next(error);
  }
}

export async function create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.status(201).json({ success: true, data: toLink(req, await invites.createInvite(req.user!.userId)) });
  } catch (error) {
    next(error);
  }
}

export async function cancel(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await invites.cancelInvites(req.user!.userId);
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
}

export async function describe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json({ success: true, data: await invites.describeInvite(String(req.params.token)) });
  } catch (error) {
    next(error);
  }
}

export async function accept(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    res.json({ success: true, data: await invites.acceptInvite(req.user!.userId, String(req.params.token)) });
  } catch (error) {
    next(error);
  }
}
