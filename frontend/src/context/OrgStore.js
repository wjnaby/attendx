/**
 * Organization Store
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { orgAPI } from '../services/api';

const useOrgStore = create(
  persist(
    (set, get) => ({
      organizations: [],
      activeOrg: null,
      isLoading: false,

      fetchOrgs: async () => {
        set({ isLoading: true });
        try {
          const { data } = await orgAPI.list();
          set({ organizations: data.organizations, isLoading: false });
        } catch {
          set({ isLoading: false });
        }
      },

      setActiveOrg: (org) => set({ activeOrg: org }),

      createOrg: async (orgData) => {
        const { data } = await orgAPI.create(orgData);
        set(state => ({ organizations: [...state.organizations, data.organization] }));
        return data;
      },

      joinOrg: async (joinCode) => {
        const { data } = await orgAPI.join(joinCode);
        await get().fetchOrgs();
        return data;
      },
    }),
    {
      name: 'attendx-org',
      partialize: (state) => ({ activeOrg: state.activeOrg }),
    }
  )
);

export default useOrgStore;
