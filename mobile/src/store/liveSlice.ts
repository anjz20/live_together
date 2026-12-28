import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LiveState } from '../types/realtime';

/** `idle` means there is no socket at all, for example in the preview without an account. */
export type ConnectionPhase = 'idle' | 'connecting' | 'connected' | 'reconnecting';

interface LiveSlice {
  connection: ConnectionPhase;
  /** Goes up on every successful connect. Screens reload what they may have missed when it changes. */
  epoch: number;
  /** Add to Date.now() to get the server's clock, so both phones count down together. */
  clockOffset: number;
  state: LiveState | null;
}

const initialState: LiveSlice = { connection: 'idle', epoch: 0, clockOffset: 0, state: null };

const liveSlice = createSlice({
  name: 'live',
  initialState,
  reducers: {
    setConnection: (slice, action: PayloadAction<ConnectionPhase>) => {
      if (action.payload === 'connected') slice.epoch += 1;
      slice.connection = action.payload;
    },
    setLiveState: (slice, action: PayloadAction<LiveState | null>) => {
      slice.state = action.payload;
      if (action.payload) slice.clockOffset = action.payload.serverNow - Date.now();
    },
    resetLive: () => initialState,
  },
});

export const { setConnection, setLiveState, resetLive } = liveSlice.actions;
export default liveSlice.reducer;
