import type { RouteObject } from 'react-router-dom'
import type { NavItem } from '@/shared/types'
import ExportPage from './pages/ExportPage'

export const navItem: NavItem = {
  key: 'export',
  label: '数据导出',
  icon: 'ExportOutlined',
  path: '/export',
  order: 5,
}

export const routes: RouteObject[] = [
  { index: true, element: <ExportPage /> },
]
