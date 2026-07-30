import { useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { ConfigProvider, App as AntApp } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { router } from '@/router'
import LoginPage from '@/pages/LoginPage'

/** 应用根组件 — 认证 + 路由 */
function App(): JSX.Element {
  // 登录状态仅保存在内存中，关闭窗口即失效，再次打开需重新登录
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  if (!isLoggedIn) {
    return (
      <ConfigProvider locale={zhCN} theme={{ token: { colorPrimary: '#4F6EF7' } }}>
        <AntApp>
          <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />
        </AntApp>
      </ConfigProvider>
    )
  }

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#4F6EF7',
          borderRadius: 8,
        },
      }}
    >
      <RouterProvider router={router} />
    </ConfigProvider>
  )
}

export default App
