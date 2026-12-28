import mongoose, { ClientSession } from 'mongoose';

let supported: boolean | null = null;

/** Transactions need a replica set or Atlas. A plain local `mongod` (and our docker-compose) is neither. */
async function supportsTransactions(): Promise<boolean> {
  if (supported === null) {
    const hello = await mongoose.connection.db!.admin().command({ hello: 1 });
    supported = Boolean(hello.setName) || hello.msg === 'isdbgrid';
  }
  return supported;
}

/**
 * Runs `work` in a transaction where the database allows it. On a standalone server it runs without one,
 * so `work` must register an undo step for each write; they run in reverse if anything fails.
 */
export async function runAtomically<T>(
  work: (session: ClientSession | undefined, undo: (step: () => Promise<unknown>) => void) => Promise<T>,
): Promise<T> {
  if (await supportsTransactions()) {
    return mongoose.connection.transaction((session) => work(session, () => undefined)) as Promise<T>;
  }
  const steps: Array<() => Promise<unknown>> = [];
  try {
    return await work(undefined, (step) => steps.push(step));
  } catch (error) {
    for (const step of steps.reverse()) await step();
    throw error;
  }
}
