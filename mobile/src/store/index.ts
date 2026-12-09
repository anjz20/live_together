import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import coupleReducer from './coupleSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    couple: coupleReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
