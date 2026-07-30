/** 员工角色 */
export type StaffRole = 'boss' | 'employee' | 'probation'

/** 员工数据结构（对应Rust Staff） */
export interface Staff {
  id: number
  name: string
  role: StaffRole
  is_active: boolean
  created_at: string
}

/** 员工表单数据 */
export interface StaffFormData {
  name: string
  role: StaffRole
  password?: string   // 老板角色时需要验证
}
