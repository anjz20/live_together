import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  displayName: string;
  inviteCode: string;
  coupleId?: string | null;
  avatarUrl?: string;
  bio?: string;
  preferences?: { notifications?: { messages?: boolean; calls?: boolean; games?: boolean; anniversary?: boolean } };
}

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthUser: (state, action: PayloadAction<UserProfile>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
    },
    setCoupleId: (state, action: PayloadAction<string | null>) => {
      if (state.user) state.user.coupleId = action.payload;
    },
    clearAuth: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
    },
    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setAuthUser, setCoupleId, clearAuth, setAuthLoading } = authSlice.actions;
export default authSlice.reducer;
