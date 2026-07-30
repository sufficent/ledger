import type { RouteObject } from 'react-router-dom'

/** 导航菜单项配置 */
export interface NavItem {
  key: string
  label: string
  icon: string       // @ant-design/icons 组件名
  path: string
  order: number       // 排序权重，越小越靠前
}

/** 模块注册接口：每个模块的 index.ts 必须导出 */
export interface ModuleRegistration {
  navItem: NavItem
  routes: RouteObject[]
}
