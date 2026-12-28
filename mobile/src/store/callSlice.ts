import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type CallType = 'audio' | 'video';

export interface Call {
  /** Unknown for a moment while an outgoing call is being placed. */
  callId: string | null;
  type: CallType;
  phase: 'calling' | 'incoming' | 'connected';
  connectedAt: number | null;
}

const callSlice = createSlice({
  name: 'call',
  initialState: { current: null as Call | null },
  reducers: {
    setCall: (state, action: PayloadAction<Call>) => {
      state.current = action.payload;
    },
    callConnected: (state, action: PayloadAction<number>) => {
      if (!state.current) return;
      state.current.phase = 'connected';
      state.current.connectedAt = action.payload;
    },
    clearCall: (state) => {
      state.current = null;
    },
  },
});

export const { setCall, callConnected, clearCall } = callSlice.actions;
export default callSlice.reducer;
