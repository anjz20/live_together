import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../../types/express';
import * as coupleService from './couple.service';

export async function sendRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await coupleService.sendPairingRequest(
      req.user!.userId,
      req.body.inviteCode,
      req.body.relationshipStartDate,
    );
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function getRequests(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const requests = await coupleService.getPendingRequests(req.user!.userId);
    res.json({ success: true, data: requests });
  } catch (error) {
    next(error);
  }
}

export async function respondRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await coupleService.respondToPairingRequest(
      req.user!.userId,
      String(req.params.requestId),
      req.body.action,
    );
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function getCurrentCouple(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const couple = await coupleService.getActiveCouple(req.user!.userId);
    res.json({ success: true, data: couple });
  } catch (error) {
    next(error);
  }
}

export async function updateDates(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const couple = await coupleService.updateCoupleDates(req.user!.coupleId!, req.body);
    res.json({ success: true, data: couple });
  } catch (error) {
    next(error);
  }
}

export async function unpair(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await coupleService.unpairCouple(req.user!.coupleId!);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
