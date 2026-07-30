import { useState, FormEvent } from 'react'
import { Input, Button, App } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import './LoginPage.css'

// 硬编码的登录凭证
const VALID_USERNAME = 'admin'
const VALID_PASSWORD = 'mf19970627'

interface LoginPageProps {
  onLoginSuccess: () => void
}

function LoginPage({ onLoginSuccess }: LoginPageProps): JSX.Element {
  const { message } = App.useApp()
  const [username, setUsername] = useState(VALID_USERNAME)
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault()

    if (!username.trim() || !password) {
      message.warning('请输入用户名和密码')
      return
    }

    setLoading(true)

    // 模拟短暂验证延迟，体验更自然
    setTimeout(() => {
      if (username === VALID_USERNAME && password === VALID_PASSWORD) {
        message.success('登录成功，欢迎使用')
        onLoginSuccess()
      } else {
        message.error('用户名或密码错误')
      }
      setLoading(false)
    }, 600)
  }

  return (
    <div className="login-page">
      {/* 全屏背景图 */}
      <div
        className="login-bg"
        style={{ backgroundImage: `url('/login-bg.png')` }}
      />

      {/* 右侧登录卡片 */}
      <div className="login-overlay">
        <div className="login-card">
          <div className="login-card-header">
            <h1>传奇工作室</h1>
            <p>单量管理平台</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="login-form-item">
              <Input
                size="large"
                prefix={<UserOutlined style={{ color: '#999' }} />}
                placeholder="用户名"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>

            <div className="login-form-item">
              <Input.Password
                size="large"
                prefix={<LockOutlined style={{ color: '#999' }} />}
                placeholder="密码"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
              block
              style={{ height: 48, fontSize: 16, fontWeight: 500 }}
            >
              登 录
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
