import mongoose, { ClientSession } from 'mongoose';

let unsupported = false;

/** Older standalone servers, including the mongo:7 image in our docker-compose, refuse transactions. */
const isUnsupported = (error: unknown) =>
  (error as { code?: number })?.code === 20 && /transaction numbers/i.test((error as Error).message);

export type Work<T> = (session: ClientSession | undefined, undo: (step: () => Promise<unknown>) => void) => Promise<T>;

/**
 * Runs `work` in a transaction where the database allows it. Otherwise it runs without one, so `work`
 * registers an undo step after each write; they run in reverse if anything fails.
 */
export async function runAtomically<T>(work: Work<T>): Promise<T> {
  if (!unsupported) {
    const session = await mongoose.connection.startSession();
    try {
      return await session.withTransaction(() => work(session, () => undefined));
    } catch (error) {
      // The very first statement is what gets refused, so nothing has been written yet.
      if (!isUnsupported(error)) throw error;
      unsupported = true;
    } finally {
      await session.endSession();
    }
  }

  const steps: Array<() => Promise<unknown>> = [];
  try {
    return await work(undefined, (step) => steps.push(step));
  } catch (error) {
    for (const step of steps.reverse()) await step();
    throw error;
  }
}
