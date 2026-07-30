import type { RouteObject } from 'react-router-dom'
import type { NavItem } from '@/shared/types'
import DashboardPage from './pages/DashboardPage'

export const navItem: NavItem = {
  key: 'dashboard',
  label: '工作台',
  icon: 'DashboardOutlined',
  path: '/dashboard',
  order: 1,
}

export const routes: RouteObject[] = [
  { index: true, element: <DashboardPage /> },
]
