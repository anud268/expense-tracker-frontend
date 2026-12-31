import { configureStore, createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../services/api';

export interface User { id: string; name: string; email: string; currency: string; currencySymbol: string; dateFormat: string; theme: 'light' | 'dark'; notificationsEnabled: boolean; budgetAlertEnabled: boolean; }

const login = createAsyncThunk('auth/login', async (b: { email: string; password: string }) => (await api.post('/auth/login', b)).data);
const register = createAsyncThunk('auth/register', async (b: { name: string; email: string; password: string }) => (await api.post('/auth/register', b)).data);
const fetchMe = createAsyncThunk('auth/me', async () => (await api.get('/auth/me')).data);
const fetchNotifications = createAsyncThunk('notif/list', async () => (await api.get('/notifications')).data);

interface State { user: User | null; token: string | null; unread: number; notifications: any[]; theme: 'light' | 'dark'; loading: boolean; }
const initial: State = { user: null, token: localStorage.getItem('token'), unread: 0, notifications: [], theme: (localStorage.getItem('theme') as any) || 'light', loading: !!localStorage.getItem('token') };

const slice = createSlice({
  name: 'app', initialState: initial,
  reducers: {
    logout: s => { s.user = null; s.token = null; s.unread = 0; localStorage.removeItem('token'); },
    setTheme: (s, a: PayloadAction<'light' | 'dark'>) => { s.theme = a.payload; localStorage.setItem('theme', a.payload); document.documentElement.classList.toggle('dark', a.payload === 'dark'); if (s.user) s.user.theme = a.payload; },
    setUser: (s, a: PayloadAction<User>) => { s.user = a.payload; if (a.payload.theme) { s.theme = a.payload.theme; document.documentElement.classList.toggle('dark', a.payload.theme === 'dark'); } },
  },
  extraReducers: b => {
    const authOk = (s: State, a: any) => { s.user = a.payload.user; s.token = a.payload.token; if (a.payload.token) localStorage.setItem('token', a.payload.token); s.loading = false; if (a.payload.user?.theme) { s.theme = a.payload.user.theme; document.documentElement.classList.toggle('dark', a.payload.user.theme === 'dark'); } };
    b.addCase(login.fulfilled, authOk).addCase(register.fulfilled, authOk)
      .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload.user; s.loading = false; })
      .addCase(fetchMe.rejected, s => { s.loading = false; s.user = null; s.token = null; localStorage.removeItem('token'); })
      .addCase(fetchNotifications.fulfilled, (s, a) => { s.notifications = a.payload.data; s.unread = a.payload.unread; });
  },
});
export const { logout, setTheme, setUser } = slice.actions;
export const store = configureStore({ reducer: { app: slice.reducer } });
export type RootState = ReturnType<typeof store.getState>;
export const thunks = { login, register, fetchMe, fetchNotifications };
