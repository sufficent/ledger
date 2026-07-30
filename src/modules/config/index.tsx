import type { RouteObject } from 'react-router-dom'
import type { NavItem } from '@/shared/types'
import ConfigPage from './pages/ConfigPage'

export const navItem: NavItem = {
  key: 'config',
  label: '参数配置',
  icon: 'SettingOutlined',
  path: '/config',
  order: 6,
}

export const routes: RouteObject[] = [
  { index: true, element: <ConfigPage /> },
]
