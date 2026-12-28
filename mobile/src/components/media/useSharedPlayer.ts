import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { WebView as WebViewType } from 'react-native-webview';
import { useAppSelector } from '../../hooks/useAppStore';
import { store } from '../../store';

export interface Room {
  isPlaying: boolean;
  positionSec: number;
  since: string;
}

interface Tick {
  playing: boolean;
  buffering: boolean;
  position: number;
  duration: number;
  ended: boolean;
}

type Message = { type: 'ready' } | ({ type: 'tick' } & Tick) | { type: 'error'; code: number };

/** Phones drift a little. Correcting less than this would be heard as a skip. */
const MAX_DRIFT_SEC = 2.5;
/** After following the room, the player reports its own reaction. That is an echo, not a person. */
const ECHO_MS = 1800;
/** Dragging the progress bar pauses for an instant. Only a pause that lasts is meant. */
const PAUSE_SETTLE_MS = 500;

/** Where the room is right now, on the server's clock. */
export function roomPosition(room: Room): number {
  const elapsed = (Date.now() + store.getState().live.clockOffset - new Date(room.since).getTime()) / 1000;
  return room.positionSec + (room.isPlaying ? Math.max(0, elapsed) : 0);
}

/**
 * Keeps an embedded player and the shared room in step, in both directions:
 * the room moves the player, and a person touching the player moves the room.
 */
export function useSharedPlayer(room: Room | null, onPersonChanged: (change: { playing: boolean; positionSec: number }) => void) {
  const webView = useRef<WebViewType>(null);
  const roomRef = useRef(room);
  roomRef.current = room;
  const announce = useRef(onPersonChanged);
  announce.current = onPersonChanged;

  const last = useRef<(Tick & { at: number }) | null>(null);
  const quietUntil = useRef(0);
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<number | null>(null);
  const [tick, setTick] = useState<Tick | null>(null);
  const epoch = useAppSelector((s) => s.live.epoch);

  const send = useCallback((command: { play?: boolean; pause?: boolean; seek?: number }) => {
    quietUntil.current = Date.now() + ECHO_MS;
    webView.current?.injectJavaScript(`window.command(${JSON.stringify(command)});true;`);
  }, []);

  const followRoom = useCallback(() => {
    const target = roomRef.current;
    if (!target) return;
    const position = roomPosition(target);
    const now = last.current;
    // Something left playing long ago has simply finished.
    if (target.isPlaying && now && now.duration > 0 && position >= now.duration - 1) return;
    const offBy = now ? Math.abs(now.position - position) : Infinity;
    send({
      ...(offBy > MAX_DRIFT_SEC ? { seek: position } : {}),
      ...(target.isPlaying ? { play: true } : { pause: true }),
    });
  }, [send]);

  // Every change the server announces, and every reconnect, is followed.
  useEffect(() => {
    if (ready) followRoom();
  }, [ready, followRoom, epoch, room?.isPlaying, room?.positionSec, room?.since]);
  useEffect(() => () => clearTimeout(pauseTimer.current as any), []);

  const onTick = (next: Tick) => {
    const before = last.current;
    const at = Date.now();
    last.current = { ...next, at };
    setTick(next);
    clearTimeout(pauseTimer.current as any);
    const target = roomRef.current;
    if (!target || at < quietUntil.current || AppState.currentState !== 'active') return;

    if (next.ended) {
      if (target.isPlaying) announce.current({ playing: false, positionSec: 0 });
      return;
    }
    if (next.buffering) return;
    if (next.playing && !target.isPlaying) {
      quietUntil.current = at + ECHO_MS;
      announce.current({ playing: true, positionSec: next.position });
      return;
    }
    if (!next.playing && target.isPlaying) {
      pauseTimer.current = setTimeout(() => {
        const settled = last.current;
        if (settled && !settled.playing && !settled.buffering && roomRef.current?.isPlaying && AppState.currentState === 'active') {
          announce.current({ playing: false, positionSec: settled.position });
        }
      }, PAUSE_SETTLE_MS);
      return;
    }
    if (!next.playing || !before) return;

    const moved = next.position - before.position;
    const passed = (at - before.at) / 1000;
    // A jump is a person. Falling behind is only a slow connection, and is caught up quietly.
    if (moved < -1.5 || moved > passed + 2.5) announce.current({ playing: true, positionSec: next.position });
    else if (roomPosition(target) - next.position > MAX_DRIFT_SEC * 1.6) followRoom();
  };

  const onMessage = (raw: string) => {
    let message: Message;
    try {
      message = JSON.parse(raw);
    } catch {
      return;
    }
    if (message.type === 'ready') setReady(true);
    else if (message.type === 'error') setError(message.code);
    else if (message.type === 'tick') onTick(message);
  };

  const inStep = Boolean(room && tick && tick.playing === room.isPlaying && Math.abs(tick.position - roomPosition(room)) < MAX_DRIFT_SEC * 2);
  return { webView, onMessage, ready, error, tick, inStep, followRoom };
}
