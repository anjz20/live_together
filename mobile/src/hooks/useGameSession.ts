import { useCallback, useEffect, useRef, useState } from 'react';
import { getSocket, notify, request } from '../services/socket';
import { toast } from '../services/toast';
import { forgetGame, upsertGame } from '../store/gamesSlice';
import { GameSession, GameType } from '../types/realtime';
import { useAppDispatch, useAppSelector } from './useAppStore';
import { useCouple } from './useCouple';

/** The board moved on while the finger was on its way. The fresh board that comes back says enough. */
const QUIET_CODES = new Set(['ROUND_OVER', 'STALE_STATE', 'GAME_OVER', 'NOT_ACTIVE']);
const CLOSED = new Set(['declined', 'expired', 'abandoned']);

/**
 * One game, as the server has it. Opening the screen invites the partner, accepts their invitation,
 * or returns to the game already running. Moves are requests: nothing changes until the server says so.
 */
export function useGameSession<S>(gameType: GameType) {
  const dispatch = useAppDispatch();
  const { me, partner, live, partnerLive, connection, isPreview } = useCouple();
  const epoch = useAppSelector((s) => s.live.epoch);
  const session = useAppSelector((s) => s.games.byId[s.games.currentByType[gameType] ?? '']) as GameSession<S> | undefined;
  const latest = useRef(session);
  latest.current = session;
  const [problem, setProblem] = useState<string | null>(null);
  const [sending, setSending] = useState(0);
  const connected = connection === 'connected';

  const invite = useCallback(async () => {
    setProblem(null);
    const ack = await request('game:invite', { gameType });
    if (ack.success) dispatch(upsertGame(ack.session));
    else if (ack.code !== 'OFFLINE') setProblem(ack.error ?? 'Could not open this game');
  }, [dispatch, gameType]);

  // Runs when the screen opens and after every reconnect.
  const opened = useRef(false);
  useEffect(() => {
    if (!connected) return;
    const current = latest.current;
    const stale = !opened.current && current && CLOSED.has(current.status);
    opened.current = true;
    if (stale) dispatch(forgetGame(gameType));
    if (!current || stale || current.status === 'pending') invite();
  }, [connected, dispatch, epoch, gameType, invite]);

  // Being "in" the game is what runs the clock and what the partner sees.
  const id = session?._id;
  const isActive = session?.status === 'active';
  useEffect(() => {
    if (!id || !isActive || !connected) return;
    request('game:join', { sessionId: id }).then((ack) => {
      if (ack.success) dispatch(upsertGame(ack.session));
    });
    return () => notify('game:leave', { sessionId: id });
  }, [connected, dispatch, epoch, id, isActive]);

  // A rematch that started while this phone was away.
  const running = live?.games.find((game) => game.gameType === gameType && game.status === 'active')?.sessionId;
  useEffect(() => {
    if (!running || running === id) return;
    request('game:join', { sessionId: running }).then((ack) => {
      if (ack.success) dispatch(upsertGame(ack.session));
    });
  }, [dispatch, id, running]);

  useEffect(
    () => () => {
      const last = latest.current;
      if (last && last.status !== 'active' && last.status !== 'pending') dispatch(forgetGame(gameType));
    },
    [dispatch, gameType],
  );

  const play = useCallback(
    async (action: { type: string; [key: string]: unknown }): Promise<boolean> => {
      const current = latest.current;
      if (!current || current.status !== 'active') return false;
      const move = {
        sessionId: current._id,
        version: current.version,
        moveId: `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`,
        action,
      };
      setSending((count) => count + 1);
      let ack = await request('game:move', move);
      // No answer does not mean no effect. The same move id makes asking again safe.
      if (ack.code === 'OFFLINE' && getSocket()?.connected) ack = await request('game:move', move);
      setSending((count) => count - 1);
      if (ack.session) dispatch(upsertGame(ack.session));
      if (!ack.success && !QUIET_CODES.has(ack.code ?? '')) toast(ack.error ?? 'That did not go through. Try again.', 'error');
      return ack.success;
    },
    [dispatch],
  );

  const act = useCallback(
    async (event: string) => {
      const current = latest.current;
      if (!current) return;
      const ack = await request(event, { sessionId: current._id });
      if (ack.session) dispatch(upsertGame(ack.session));
      if (!ack.success) toast(ack.error ?? 'That did not go through. Try again.', 'error');
    },
    [dispatch],
  );

  const activity = partnerLive?.activity;
  return {
    session,
    state: (session?.state ?? null) as S | null,
    me,
    partner,
    isPreview,
    connected,
    problem,
    sending: sending > 0,
    isMyMove: Boolean(isActive && connected && session?.waitingOn.includes(me.id)),
    partnerIsHere: activity?.kind === 'playing' && activity.sessionId === id,
    play,
    invite: async () => {
      dispatch(forgetGame(gameType));
      await invite();
    },
    rematch: () => act('game:rematch'),
    end: () => act('game:end'),
    cancelInvite: () => act('game:invite-cancel'),
  };
}

export type GameController<S = any> = ReturnType<typeof useGameSession<S>>;
