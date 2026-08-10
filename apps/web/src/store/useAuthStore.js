import { create } from 'zustand';
import { api } from '../lib/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('jwt_token') || null,
  isAuthenticated: !!localStorage.getItem('jwt_token'),
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (res.success) {
        const { token, user } = res.data;
        localStorage.setItem('jwt_token', token);
        set({ user, token, isAuthenticated: true, loading: false });
      } else {
        throw new Error(res.error?.message || 'Login failed');
      }
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  register: async (email, password, displayName) => {
    set({ loading: true, error: null });
    try {
      const res = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, display_name: displayName })
      });
      if (res.success) {
        const { token, user } = res.data;
        localStorage.setItem('jwt_token', token);
        set({ user, token, isAuthenticated: true, loading: false });
      } else {
        throw new Error(res.error?.message || 'Registration failed');
      }
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('jwt_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  loadUser: async () => {
    const { token } = get();
    if (!token) return;
    
    set({ loading: true });
    try {
      const res = await api('/auth/me');
      if (res.success) {
        set({ user: res.data, isAuthenticated: true, loading: false });
      } else {
        throw new Error(res.error?.message || 'Failed to load user');
      }
    } catch (error) {
      set({ error: error.message, loading: false });
      get().logout();
    }
  },
  
  setTheme: (theme) => {
    document.body.setAttribute('data-theme', theme);
  }
}));

