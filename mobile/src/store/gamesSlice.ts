import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GameSession, GameStatus, GameType, Stroke } from '../types/realtime';

interface GamesState {
  byId: Record<string, GameSession>;
  /** The game each screen should show. A rematch simply replaces it. */
  currentByType: Partial<Record<GameType, string>>;
  /** The stroke the partner is drawing right now. */
  liveStroke: Stroke | null;
  /** Invites the user chose to answer later. */
  snoozedInvites: string[];
}

const initialState: GamesState = { byId: {}, currentByType: {}, liveStroke: null, snoozedInvites: [] };
const isOpen = (status: GameStatus) => status === 'pending' || status === 'active';

const gamesSlice = createSlice({
  name: 'games',
  initialState,
  reducers: {
    upsertGame: (state, action: PayloadAction<GameSession>) => {
      const next = action.payload;
      const known = state.byId[next._id];
      // Messages can overtake each other. An older board must never replace a newer one.
      if (known && known.version > next.version) return;
      state.byId[next._id] = next;
      const current = state.byId[state.currentByType[next.gameType] ?? ''];
      if (!current || isOpen(next.status)) state.currentByType[next.gameType] = next._id;
    },
    closeGame: (state, action: PayloadAction<{ sessionId: string; status: GameStatus }>) => {
      const session = state.byId[action.payload.sessionId];
      if (session) session.status = action.payload.status;
    },
    forgetGame: (state, action: PayloadAction<GameType>) => {
      const id = state.currentByType[action.payload];
      if (id) delete state.byId[id];
      delete state.currentByType[action.payload];
    },
    receiveStroke: (state, action: PayloadAction<{ sessionId: string; stroke: Stroke; done: boolean }>) => {
      const { sessionId, stroke, done } = action.payload;
      if (!done) {
        state.liveStroke = stroke;
        return;
      }
      if (state.liveStroke?.id === stroke.id) state.liveStroke = null;
      const session = state.byId[sessionId];
      if (!session || session.canvas?.some((item) => item.id === stroke.id)) return;
      session.canvas = [...(session.canvas ?? []), stroke];
    },
    snoozeInvite: (state, action: PayloadAction<string>) => {
      state.snoozedInvites.push(action.payload);
    },
    resetGames: () => initialState,
  },
});

export const { upsertGame, closeGame, forgetGame, receiveStroke, snoozeInvite, resetGames } = gamesSlice.actions;
export default gamesSlice.reducer;
