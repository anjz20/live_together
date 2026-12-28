import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/** An invitation link that was opened on this phone and still waits for an answer. */
export interface OpenedInvite {
  token: string;
  inviterId: string;
  inviterName: string;
  avatarUrl?: string;
}

const inviteSlice = createSlice({
  name: 'invite',
  initialState: { opened: null as OpenedInvite | null },
  reducers: {
    setOpenedInvite: (state, action: PayloadAction<OpenedInvite | null>) => {
      state.opened = action.payload;
    },
  },
});

export const { setOpenedInvite } = inviteSlice.actions;
export default inviteSlice.reducer;
