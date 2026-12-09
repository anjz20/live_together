import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../../types/express';
import { CoupleModel } from '../couples/couple.model';
import { NotificationModel } from '../notifications/notification.model';
import { BucketListModel } from './bucketList.model';
import { DailyQuestionModel } from './dailyQuestion.model';
import { LoveLetterModel } from './loveLetter.model';

const DAILY_QUESTIONS = [
  'What is your favorite memory of us from this past month?',
  'If we could teleport anywhere together right now, where would we go?',
  'What little thing did I do recently that made you smile?',
  'What song reminds you of me the most?',
  'What is one dream you want us to achieve together this year?',
  'When did you first realize you were falling for me?',
  'What is your favorite comfort food we should cook together?',
];

export async function getTodayQuestion(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const dateKey = new Date().toISOString().slice(0, 10);
    let doc = await DailyQuestionModel.findOne({ coupleId: req.user!.coupleId, dateKey });
    if (!doc) {
      const idx = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % DAILY_QUESTIONS.length;
      doc = await DailyQuestionModel.create({
        coupleId: req.user!.coupleId,
        dateKey,
        question: DAILY_QUESTIONS[idx],
        answers: [],
      });
    }
    const history = await DailyQuestionModel.find({
      coupleId: req.user!.coupleId,
      dateKey: { $ne: dateKey },
    })
      .sort({ dateKey: -1 })
      .limit(10)
      .lean();

    res.json({ success: true, data: { today: doc, history } });
  } catch (error) {
    next(error);
  }
}

export async function answerTodayQuestion(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const dateKey = new Date().toISOString().slice(0, 10);
    const doc = await DailyQuestionModel.findOne({ coupleId: req.user!.coupleId, dateKey });
    if (!doc) {
      res.status(404).json({ success: false, message: 'Daily question not initialized' });
      return;
    }
    const idx = doc.answers.findIndex((a) => a.userId.toString() === req.user!.userId);
    if (idx >= 0) {
      doc.answers[idx].answer = req.body.answer;
      doc.answers[idx].answeredAt = new Date();
    } else {
      doc.answers.push({ userId: req.user!.userId as never, answer: req.body.answer, answeredAt: new Date() });
    }
    await doc.save();
    res.json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
}

export async function listLetters(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const letters = await LoveLetterModel.find({ coupleId: req.user!.coupleId }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: letters });
  } catch (error) {
    next(error);
  }
}

export async function createLetter(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const couple = await CoupleModel.findById(req.user!.coupleId);
    const recipientId = couple?.members.find((m) => m.toString() !== req.user!.userId);
    const letter = await LoveLetterModel.create({
      coupleId: req.user!.coupleId,
      authorId: req.user!.userId,
      recipientId: recipientId || req.user!.userId,
      promptCategory: req.body.promptCategory || 'miss_me',
      title: req.body.title,
      body: req.body.body,
    });
    res.status(201).json({ success: true, data: letter });
  } catch (error) {
    next(error);
  }
}

export async function openLetter(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const letter = await LoveLetterModel.findOneAndUpdate(
      { _id: req.params.letterId, coupleId: req.user!.coupleId },
      { isOpened: true, openedAt: new Date() },
      { new: true },
    );
    res.json({ success: true, data: letter });
  } catch (error) {
    next(error);
  }
}

export async function listBucketList(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const items = await BucketListModel.find({ coupleId: req.user!.coupleId }).sort({ completed: 1, createdAt: -1 });
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

export async function createBucketItem(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await BucketListModel.create({
      coupleId: req.user!.coupleId,
      createdBy: req.user!.userId,
      title: req.body.title,
      notes: req.body.notes,
      photoUrl: req.body.photoUrl,
    });
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

export async function toggleBucketItem(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const item = await BucketListModel.findOne({ _id: req.params.itemId, coupleId: req.user!.coupleId });
    if (!item) {
      res.status(404).json({ success: false, message: 'Item not found' });
      return;
    }
    item.completed = !item.completed;
    item.completedAt = item.completed ? new Date() : undefined;
    await item.save();
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

export async function sendVirtualGift(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const couple = await CoupleModel.findById(req.user!.coupleId);
    const recipientId = couple?.members.find((m) => m.toString() !== req.user!.userId);
    if (recipientId) {
      await NotificationModel.create({
        userId: recipientId,
        coupleId: req.user!.coupleId,
        type: 'gift',
        title: `Virtual ${req.body.giftType || 'Hug'} ❤️`,
        body: req.body.message || 'Your partner sent you a little love!',
        data: { giftType: req.body.giftType || 'hug' },
      });
    }
    res.status(201).json({ success: true, data: { giftType: req.body.giftType || 'hug', sentAt: new Date() } });
  } catch (error) {
    next(error);
  }
}
