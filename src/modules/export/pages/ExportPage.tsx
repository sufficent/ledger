import { useState } from 'react'
import { App, Card, Button, Space, Modal, message } from 'antd'
import {
  DownloadOutlined, UploadOutlined, CloudDownloadOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons'
import MonthlyExportCard from '../components/MonthlyExportCard'
import EmployeeExportCard from '../components/EmployeeExportCard'
import ComparisonExportCard from '../components/ComparisonExportCard'
import { exportRepo, orderRepo } from '@/database/orderRepo'

function ExportPage(): JSX.Element {
  const { message: appMessage } = App.useApp()
  const [backingUp, setBackingUp] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [exportingAll, setExportingAll] = useState(false)
  const [backupPath, setBackupPath] = useState<string | null>(null)

  const handleBackup = async (): Promise<void> => {
    setBackingUp(true)
    try {
      const path = await orderRepo.backupDatabase()
      setBackupPath(path)
    } catch (e: unknown) {
      if (String(e).includes('用户取消了')) return
      appMessage.error(`备份失败: ${String(e)}`)
    } finally {
      setBackingUp(false)
    }
  }

  const handleRestoreClick = (): void => {
    Modal.confirm({
      title: '恢复数据',
      icon: <ExclamationCircleOutlined />,
      content: '恢复数据将覆盖当前所有数据，确定继续？建议先备份当前数据再恢复。',
      okText: '确认恢复',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        setRestoring(true)
        try {
          const result = await orderRepo.restoreDatabase()
          message.success('数据恢复成功！请重启应用以刷新数据')
        } catch (e: unknown) {
          if (String(e).includes('用户取消了')) return
          message.error(`恢复失败: ${String(e)}`)
        } finally {
          setRestoring(false)
        }
      },
    })
  }

  const handleExportAll = async (): Promise<void> => {
    setExportingAll(true)
    try {
      const path = await exportRepo.monthlyComparison(
        // 导出所有有数据的月份作为对比
        Array.from({ length: 12 }, (_, i) => {
          const now = new Date()
          let m = now.getMonth() + 1 - i
          let y = now.getFullYear()
          while (m < 1) { m += 12; y -= 1 }
          return [y, m] as [number, number]
        })
      )
      message.success(`已导出: ${path}`)
    } catch (e: unknown) {
      if (String(e).includes('用户取消了')) return
      message.error(`导出失败: ${String(e)}`)
    } finally {
      setExportingAll(false)
    }
  }

  return (
    <App>
      <div className="page-container">
        <h2 style={{ marginBottom: 20, fontSize: 20, fontWeight: 600 }}>
          数据导出
        </h2>

        {/* 备份与恢复 */}
        <Card
          title="数据备份与恢复"
          style={{ marginBottom: 16, maxWidth: 800 }}
        >
          <p style={{ color: '#7F8C9B', marginBottom: 16 }}>
            备份：将当前数据库文件另存为备份文件（.db）。恢复：从备份文件恢复数据（会覆盖当前数据）。
          </p>
          <Space>
            <Button icon={<CloudDownloadOutlined />} onClick={handleBackup} loading={backingUp}>
              备份数据库
            </Button>
            <Button icon={<UploadOutlined />} danger loading={restoring} onClick={handleRestoreClick}>
              恢复数据库
            </Button>
          </Space>
        </Card>

        {/* 导出全部 */}
        <Card
          title="导出全部数据"
          style={{ marginBottom: 16, maxWidth: 800 }}
        >
          <p style={{ color: '#7F8C9B', marginBottom: 16 }}>
            导出最近12个月所有数据的月度汇总对比表
          </p>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExportAll}
            loading={exportingAll}
          >
            导出全部数据
          </Button>
        </Card>

        <div style={{ maxWidth: 800 }}>
          <MonthlyExportCard />
          <EmployeeExportCard />
          <ComparisonExportCard />
        </div>
      </div>

        <Modal
          title="备份成功"
          open={!!backupPath}
          onOk={() => setBackupPath(null)}
          onCancel={() => setBackupPath(null)}
          okText="知道了"
          cancelButtonProps={{ style: { display: 'none' } }}
        >
          <p style={{ fontSize: 14 }}>数据库已备份至：</p>
          <p style={{
            fontSize: 13, fontFamily: 'monospace',
            background: '#F5F6FA', padding: '8px 12px',
            borderRadius: 6, wordBreak: 'break-all',
            marginTop: 8,
          }}>
            {backupPath}
          </p>
          <p style={{ fontSize: 12, color: '#7F8C9B', marginTop: 8 }}>
            备份文件包含全部成员、订单记录和历史数据
          </p>
        </Modal>
    </App>
  )
}

export default ExportPage
