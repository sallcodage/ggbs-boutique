import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export const useAuth = create(
  persist(
    (set) => ({
      access: null,
      refresh: null,
      setTokens: (access, refresh) => set({ access, refresh }),
      logout: () => set({ access: null, refresh: null }),
    }),
    { name: 'ggbs-auth', storage: createJSONStorage(() => sessionStorage) },
  ),
)
