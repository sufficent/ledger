import type { RouteObject } from 'react-router-dom'
import type { NavItem } from '@/shared/types'
import StaffPage from './pages/StaffPage'

export const navItem: NavItem = {
  key: 'staff',
  label: '成员管理',
  icon: 'TeamOutlined',
  path: '/staff',
  order: 3,
}

export const routes: RouteObject[] = [
  { index: true, element: <StaffPage /> },
]
