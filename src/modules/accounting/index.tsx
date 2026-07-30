import type { RouteObject } from 'react-router-dom'
import type { NavItem } from '@/shared/types'
import AccountingPage from './pages/AccountingPage'

export const navItem: NavItem = {
  key: 'accounting',
  label: '记账管理',
  icon: 'BookOutlined',
  path: '/accounting',
  order: 2,
}

export const routes: RouteObject[] = [
  { index: true, element: <AccountingPage /> },
]
