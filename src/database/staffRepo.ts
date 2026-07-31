import { invoke } from '@tauri-apps/api/core'
import type { Staff } from '@/shared/types'

/** 员工数据仓库 — 封装所有员工相关的Tauri调用 */
export const staffRepo = {
  /** 获取全部员工列表（含在职和离职） */
  getAll: () => invoke<Staff[]>('get_all_staff'),

  /** 获取在职员工列表 */
  getActive: () => invoke<Staff[]>('get_active_staff'),

  /** 新增员工（thresholdExempt 可选，默认 false） */
  add: (name: string, role: string, thresholdExempt?: boolean) =>
    invoke<Staff>('add_staff', { name, role, thresholdExempt: thresholdExempt ?? false }),

  /** 更新员工名称、角色和免审标记 */
  update: (id: number, name: string, role: string, thresholdExempt?: boolean) =>
    invoke<Staff>('update_staff', { id, name, role, thresholdExempt: thresholdExempt ?? false }),

  /** 验证系统密码 */
  verifyPassword: (password: string) => invoke<boolean>('verify_system_password', { password }),

  /** 切换员工在职/离职状态 */
  toggleActive: (id: number, isActive: boolean) =>
    invoke<Staff>('toggle_staff_active', { id, isActive }),

  /** 删除员工（deleteRecords=true时同步清除历史数据） */
  delete: (id: number, deleteRecords: boolean) =>
    invoke<boolean>('delete_staff', { id, deleteRecords }),
}
