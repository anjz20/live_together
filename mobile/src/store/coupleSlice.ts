import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface PartnerInfo {
  _id: string;
  displayName: string;
  username: string;
  avatarUrl?: string;
  isOnline: boolean;
  lastSeen?: string;
}

export interface CoupleState {
  id: string | null;
  relationshipStartDate: string | null;
  anniversaryDate: string | null;
  partner: PartnerInfo | null;
}

const initialState: CoupleState = {
  id: null,
  relationshipStartDate: null,
  anniversaryDate: null,
  partner: null,
};

const coupleSlice = createSlice({
  name: 'couple',
  initialState,
  reducers: {
    setCoupleData: (state, action: PayloadAction<CoupleState>) => {
      state.id = action.payload.id;
      state.relationshipStartDate = action.payload.relationshipStartDate;
      state.anniversaryDate = action.payload.anniversaryDate;
      state.partner = action.payload.partner;
    },
    setPartnerPresence: (state, action: PayloadAction<{ isOnline: boolean; lastSeen?: string }>) => {
      if (state.partner) {
        state.partner.isOnline = action.payload.isOnline;
        if (action.payload.lastSeen) state.partner.lastSeen = action.payload.lastSeen;
      }
    },
    clearCouple: () => initialState,
  },
});

export const { setCoupleData, setPartnerPresence, clearCouple } = coupleSlice.actions;
export default coupleSlice.reducer;
