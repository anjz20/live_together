import { combineReducers, configureStore, UnknownAction } from '@reduxjs/toolkit';
import authReducer, { clearAuth } from './authSlice';
import callReducer from './callSlice';
import coupleReducer from './coupleSlice';
import gamesReducer from './gamesSlice';
import inviteReducer from './inviteSlice';
import liveReducer from './liveSlice';

const appReducer = combineReducers({
  auth: authReducer,
  couple: coupleReducer,
  call: callReducer,
  live: liveReducer,
  games: gamesReducer,
  invite: inviteReducer,
});

/** Signing out clears everything, so the next account never sees the previous couple. */
const rootReducer = (state: ReturnType<typeof appReducer> | undefined, action: UnknownAction) =>
  appReducer(clearAuth.match(action) ? undefined : state, action);

export const store = configureStore({ reducer: rootReducer });

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
