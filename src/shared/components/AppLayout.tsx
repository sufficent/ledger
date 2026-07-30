import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Button } from 'antd'
import {
  DashboardOutlined,
  BookOutlined,
  TeamOutlined,
  DollarOutlined,
  SettingOutlined,
  ExportOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import type { NavItem } from '@/shared/types'

const { Sider, Content } = Layout

interface AppLayoutProps {
  navItems: NavItem[]
}

/** 将图标字符串映射为Ant Design图标组件 */
const iconMap: Record<string, React.ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  BookOutlined: <BookOutlined />,
  TeamOutlined: <TeamOutlined />,
  DollarOutlined: <DollarOutlined />,
  SettingOutlined: <SettingOutlined />,
  ExportOutlined: <ExportOutlined />,
}

function AppLayout({ navItems }: AppLayoutProps): JSX.Element {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  // 根据当前路径确定选中的菜单项
  const selectedKey = navItems.find(item =>
    location.pathname.startsWith(item.path)
  )?.path || '/dashboard'

  const menuItems = navItems.map(item => ({
    key: item.path,
    icon: iconMap[item.icon] || <BookOutlined />,
    label: item.label,
  }))

  return (
    <Layout style={{ height: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={220}
        style={{
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
        }}
      >
        <div className="sidebar-logo">
          {!collapsed && <h2>单量管理平台</h2>}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{
            borderRight: 'none',
            marginTop: 8,
            padding: '0 8px',
          }}
        />

        <div style={{ flex: 1 }} />

        <div style={{ padding: '8px 16px', borderTop: '1px solid #f0f0f0' }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ width: '100%', fontSize: 16 }}
          />
        </div>
      </Sider>

      <Layout>
        <Content style={{
          overflow: 'auto',
          background: '#F5F6FA',
        }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default AppLayout
