import type { RouteObject } from 'react-router-dom'
import type { NavItem } from '@/shared/types'
import SalaryPage from './pages/SalaryPage'

export const navItem: NavItem = {
  key: 'salary',
  label: '薪资管理',
  icon: 'DollarOutlined',
  path: '/salary',
  order: 4,
}

export const routes: RouteObject[] = [
  { index: true, element: <SalaryPage /> },
]
