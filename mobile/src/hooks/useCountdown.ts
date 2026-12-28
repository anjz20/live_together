import { useEffect, useState } from 'react';
import { GameTimer } from '../types/realtime';
import { useAppSelector } from './useAppStore';

/** Both phones count down to the same instant on the server's clock. */
export function useCountdown(timer: GameTimer | null | undefined) {
  const offset = useAppSelector((s) => s.live.clockOffset);
  const [now, setNow] = useState(Date.now());
  const running = Boolean(timer?.endsAt);

  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [running, timer?.endsAt]);

  if (!timer) return null;
  const left = timer.endsAt ? new Date(timer.endsAt).getTime() - (now + offset) : timer.remainingMs;
  const remainingMs = Math.max(0, Math.min(timer.durationMs, left));
  return { seconds: Math.ceil(remainingMs / 1000), ratio: remainingMs / timer.durationMs, paused: !running };
}
