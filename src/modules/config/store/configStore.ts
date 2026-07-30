import { create } from 'zustand'
import type { SystemConfig } from '../types'
import { configRepo } from '@/database/configRepo'

interface ConfigState {
  config: SystemConfig | null
  loading: boolean
  saving: boolean

  fetchConfig: () => Promise<void>
  setValue: (key: string, value: string) => Promise<void>
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  config: null,
  loading: false,
  saving: false,

  fetchConfig: async () => {
    set({ loading: true })
    try {
      const config = await configRepo.get()
      set({ config })
    } catch (e) { console.error(e) }
    finally { set({ loading: false }) }
  },

  setValue: async (key, value) => {
    set({ saving: true })
    try {
      await configRepo.set(key, value)
      await get().fetchConfig()
    } catch (e) { console.error(e) }
    finally { set({ saving: false }) }
  },
}))
