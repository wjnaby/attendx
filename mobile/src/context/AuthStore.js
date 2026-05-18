/**
 * Mobile Auth Store
 */

import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { authAPI } from '../services/api';

const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  init: async () => {
    try {
      const token = await SecureStore.getItemAsync('access_token');
      if (token) {
        const { data } = await authAPI.me();
        set({ user: data.user, isAuthenticated: true });
      }
    } catch {
      await SecureStore.deleteItemAsync('access_token');
      await SecureStore.deleteItemAsync('refresh_token');
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (credentials) => {
    const { data } = await authAPI.login(credentials);
    await SecureStore.setItemAsync('access_token', data.tokens.access);
    await SecureStore.setItemAsync('refresh_token', data.tokens.refresh);
    set({ user: data.user, isAuthenticated: true });
    return data;
  },

  register: async (userData) => {
    const { data } = await authAPI.register(userData);
    await SecureStore.setItemAsync('access_token', data.tokens.access);
    await SecureStore.setItemAsync('refresh_token', data.tokens.refresh);
    set({ user: data.user, isAuthenticated: true });
    return data;
  },

  logout: async () => {
    try { await authAPI.logout(); } catch {}
    await SecureStore.deleteItemAsync('access_token');
    await SecureStore.deleteItemAsync('refresh_token');
    set({ user: null, isAuthenticated: false });
  },
}));

export default useAuthStore;
