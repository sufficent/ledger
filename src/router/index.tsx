import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from '@/shared/components/AppLayout'
import type { NavItem } from '@/shared/types'

// 模块导航和路由导入
import { navItem as dashboardNav, routes as dashboardRoutes } from '@/modules/dashboard'
import { navItem as accountingNav, routes as accountingRoutes } from '@/modules/accounting'
import { navItem as staffNav, routes as staffRoutes } from '@/modules/staff'
import { navItem as salaryNav, routes as salaryRoutes } from '@/modules/salary'
import { navItem as configNav, routes as configRoutes } from '@/modules/config'
import { navItem as exportNav, routes as exportRoutes } from '@/modules/export'

/** 按order排序的导航菜单项（动态生成） */
export const navItems: NavItem[] = [
  dashboardNav,
  accountingNav,
  staffNav,
  salaryNav,
  configNav,
  exportNav,
].sort((a, b) => a.order - b.order)

/** 应用路由配置 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout navItems={navItems} />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', children: dashboardRoutes },
      { path: 'accounting', children: accountingRoutes },
      { path: 'staff', children: staffRoutes },
      { path: 'salary', children: salaryRoutes },
      { path: 'config', children: configRoutes },
      { path: 'export', children: exportRoutes },
    ],
  },
])
