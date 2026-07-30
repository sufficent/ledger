import { invoke } from '@tauri-apps/api/core'
import type { SystemConfig } from '@/modules/config/types'

export const configRepo = {
  get: () => invoke<SystemConfig>('get_config'),
  set: (key: string, value: string) => invoke<void>('set_config_value', { key, value }),
}
