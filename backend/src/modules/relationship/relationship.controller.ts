import { NextFunction, Response } from 'express';
import { coupleRoom, getIo, userRoom } from '../../realtime/io';
import { AuthenticatedRequest } from '../../types/express';
import { AppError } from '../../utils/appError';
import { CoupleModel } from '../couples/couple.model';
import { NotificationModel } from '../notifications/notification.model';
import { BucketListModel } from './bucketList.model';
import { DailyQuestionModel, IDailyQuestion } from './dailyQuestion.model';
import { DAILY_QUESTIONS } from './dailyQuestions';
import { LoveLetterModel } from './loveLetter.model';

const GIFTS: Record<string, string> = {
  hug: 'A warm hug',
  kiss: 'A sweet kiss',
  hearts: 'Floating hearts',
  coffee: 'Morning coffee',
};

/** Lets the partner's phone refresh a shared list the moment it changes. */
function announce(req: AuthenticatedRequest, kind: 'daily_question' | 'letters' | 'bucket_list'): void {
  getIo()?.to(coupleRoom(req.user!.coupleId!)).emit('relationship:updated', { kind, byUserId: req.user!.userId });
}

/** You only see your partner's answer after sharing your own. */
function sealAnswers(question: Pick<IDailyQuestion, 'answers'>, userId: string) {
  const answered = question.answers.some((item) => String(item.userId) === userId);
  return question.answers.map(({ userId: author, answer, answeredAt }) => ({
    userId: author,
    answeredAt,
    answer: answered || String(author) === userId ? answer : null,
  }));
}

export async function getTodayQuestion(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const dateKey = new Date().toISOString().slice(0, 10);
    const { coupleId } = req.user!;
    let doc = await DailyQuestionModel.findOne({ coupleId, dateKey });
    if (!doc) {
      const asked = new Set(await DailyQuestionModel.distinct('question', { coupleId }));
      const fresh = DAILY_QUESTIONS.filter((question) => !asked.has(question));
      const pool = fresh.length > 0 ? fresh : DAILY_QUESTIONS;
      // Both phones may ask at the same moment. Whoever is first decides, and the other gets the same question.
      doc = await DailyQuestionModel.findOneAndUpdate(
        { coupleId, dateKey },
        { $setOnInsert: { question: pool[Math.floor(Math.random() * pool.length)], answers: [] } },
        { new: true, upsert: true },
      ).catch(() => DailyQuestionModel.findOne({ coupleId, dateKey }));
    }
    if (!doc) return next(new AppError("Could not prepare today's question", 500, 'QUESTION_UNAVAILABLE'));
    const history = await DailyQuestionModel.find({
      coupleId: req.user!.coupleId,
      dateKey: { $ne: dateKey },
    })
      .sort({ dateKey: -1 })
      .limit(10)
      .lean();

    const { userId } = req.user!;
    res.json({
      success: true,
      data: {
        today: { ...doc.toObject(), answers: sealAnswers(doc, userId) },
        history: history.map((item) => ({ ...item, answers: sealAnswers(item, userId) })),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function answerTodayQuestion(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const answer = typeof req.body.answer === 'string' ? req.body.answer.trim() : '';
    if (!answer) return next(new AppError('Write your answer first', 400, 'ANSWER_REQUIRED'));
    const dateKey = new Date().toISOString().slice(0, 10);
    const doc = await DailyQuestionModel.findOne({ coupleId: req.user!.coupleId, dateKey });
    if (!doc) {
      res.status(404).json({ success: false, message: 'Daily question not initialized' });
      return;
    }
    const idx = doc.answers.findIndex((a) => a.userId.toString() === req.user!.userId);
    if (idx >= 0) {
      doc.answers[idx].answer = answer;
      doc.answers[idx].answeredAt = new Date();
    } else {
      doc.answers.push({ userId: req.user!.userId as never, answer, answeredAt: new Date() });
    }
    await doc.save();
    announce(req, 'daily_question');
    res.json({ success: true, data: { ...doc.toObject(), answers: sealAnswers(doc, req.user!.userId) } });
  } catch (error) {
    next(error);
  }
}

export async function listLetters(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const letters = await LoveLetterModel.find({ coupleId: req.user!.coupleId }).sort({ createdAt: -1 }).lean();
    // A sealed letter arrives without its text, so it cannot be read before it is opened.
    const data = letters.map((letter) => {
      const sealed = !letter.isOpened && String(letter.recipientId) === req.user!.userId;
      return sealed ? { ...letter, body: null } : letter;
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function createLetter(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!String(req.body.title ?? '').trim() || !String(req.body.body ?? '').trim()) {
      return next(new AppError('Give your letter a title and a few words', 400, 'LETTER_INCOMPLETE'));
    }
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
    announce(req, 'letters');
    res.status(201).json({ success: true, data: letter });
  } catch (error) {
    next(error);
  }
}

export async function openLetter(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const letter = await LoveLetterModel.findOneAndUpdate(
      { _id: req.params.letterId, coupleId: req.user!.coupleId, recipientId: req.user!.userId },
      // Reopening a letter keeps the date it was first opened.
      [{ $set: { isOpened: true, openedAt: { $ifNull: ['$openedAt', '$$NOW'] } } }],
      { new: true },
    );
    if (!letter) return next(new AppError('Letter not found', 404, 'LETTER_NOT_FOUND'));
    announce(req, 'letters');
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
    if (!String(req.body.title ?? '').trim()) return next(new AppError('Name your dream first', 400, 'TITLE_REQUIRED'));
    const item = await BucketListModel.create({
      coupleId: req.user!.coupleId,
      createdBy: req.user!.userId,
      title: req.body.title,
      notes: req.body.notes,
      photoUrl: req.body.photoUrl,
    });
    announce(req, 'bucket_list');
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
    announce(req, 'bucket_list');
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

export async function sendVirtualGift(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const giftType = String(req.body.giftType ?? 'hug');
    if (!GIFTS[giftType]) return next(new AppError('Unknown gift', 400, 'UNKNOWN_GIFT'));
    const couple = await CoupleModel.findById(req.user!.coupleId);
    const recipientId = couple?.members.find((m) => m.toString() !== req.user!.userId);
    const message = String(req.body.message ?? '').trim().slice(0, 200);
    if (recipientId) {
      await NotificationModel.create({
        userId: recipientId,
        coupleId: req.user!.coupleId,
        type: 'gift',
        title: `${GIFTS[giftType]} for you`,
        body: message || 'Sent with love.',
        data: { giftType },
      });
      getIo()?.to(userRoom(String(recipientId))).emit('gift:received', { giftType, message, fromUserId: req.user!.userId });
    }
    res.status(201).json({ success: true, data: { giftType, sentAt: new Date() } });
  } catch (error) {
    next(error);
  }
}
