import { useState } from 'react'
import { Table, Button, Space, Popconfirm, Tag, Input, App } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { Staff } from '@/shared/types'
import { useStaffStore } from '../store/staffStore'

function StaffTable(): JSX.Element {
  const { message } = App.useApp()
  const staffList = useStaffStore(s => s.staffList)
  const loading = useStaffStore(s => s.loading)
  const openEditModal = useStaffStore(s => s.openEditModal)
  const toggleActive = useStaffStore(s => s.toggleActive)
  const deleteStaff = useStaffStore(s => s.deleteStaff)

  const [deleteTarget, setDeleteTarget] = useState<Staff | null>(null)
  const [confirmName, setConfirmName] = useState('')
  const [deleteRecords, setDeleteRecords] = useState(false)

  const handleDeleteConfirm = async (): Promise<void> => {
    if (!deleteTarget) return
    if (confirmName !== deleteTarget.name) { message.warning('输入的名称不匹配'); return }
    try {
      await deleteStaff(deleteTarget.id, deleteRecords)
      message.success(deleteRecords
        ? `已删除「${deleteTarget.name}」及其全部历史数据`
        : `已删除「${deleteTarget.name}」`)
      setDeleteTarget(null); setConfirmName(''); setDeleteRecords(false)
    } catch (e: unknown) { message.error(String(e)) }
  }

  const columns: ColumnsType<Staff> = [
    { title: '序号', key: 'index', width: 70, render: (_, __, i) => i + 1 },
    { title: '姓名', dataIndex: 'name', key: 'name' },
    {
      title: '角色', dataIndex: 'role', key: 'role', width: 130,
      render: (role: string, record: Staff) => {
        const labels: Record<string, { text: string; color: string }> = {
          boss: { text: '老板', color: 'gold' },
          employee: { text: '正式员工', color: 'blue' },
          probation: { text: '试用期员工', color: 'orange' },
        }
        const info = labels[role] || { text: role, color: 'default' }
        return (
          <Space size={4}>
            <Tag color={info.color}>{info.text}</Tag>
            {record.threshold_exempt && (
              <Tag color="purple" style={{ fontSize: 11 }}>免审</Tag>
            )}
          </Space>
        )
      },
    },
    {
      title: '状态', dataIndex: 'is_active', key: 'is_active', width: 90,
      render: (active: boolean) => (
        <Tag color={active ? 'green' : 'default'}>{active ? '在职' : '离职'}</Tag>
      ),
    },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170 },
    {
      title: '操作', key: 'actions', width: 260,
      render: (_: unknown, record: Staff) => {
        const isBoss = record.role === 'boss'
        return (
          <Space>
            <Button type="link" size="small" onClick={() => openEditModal(record)}>编辑</Button>
            {!isBoss && (
              <>
                <Popconfirm
                  title={record.is_active ? '设为离职？' : '设为在职？'}
                  description={record.is_active ? '离职后不再出现在录入表单中' : '恢复后重新出现在录入表单中'}
                  onConfirm={async () => {
                    try {
                      await toggleActive(record.id, !record.is_active)
                      message.success(record.is_active ? `「${record.name}」已设为离职` : `「${record.name}」已恢复在职`)
                    } catch (e) { message.error(String(e)) }
                  }}
                  okText="确认" cancelText="取消"
                >
                  <Button type="link" size="small">{record.is_active ? '设为离职' : '恢复在职'}</Button>
                </Popconfirm>
                <Popconfirm
                  title="删除成员"
                  description={
                    <div style={{ maxWidth: 280 }}>
                      <p style={{ marginBottom: 8 }}>删除后无法恢复，请输入姓名 <b>"{record.name}"</b> 确认：</p>
                      <Input size="small"
                        value={deleteTarget?.id === record.id ? confirmName : ''}
                        onChange={e => setConfirmName(e.target.value)}
                        placeholder={`输入 "${record.name}" 确认`}
                        onFocus={() => { setDeleteTarget(record); setConfirmName('') }}
                      />
                      <div style={{ marginTop: 8 }}>
                        <label style={{ fontSize: 13, cursor: 'pointer' }}>
                          <input type="checkbox"
                            checked={deleteTarget?.id === record.id ? deleteRecords : false}
                            onChange={e => setDeleteRecords(e.target.checked)}
                            onFocus={() => setDeleteTarget(record)}
                            style={{ marginRight: 6 }}
                          /> 同时清除全部历史数据
                        </label>
                      </div>
                    </div>
                  }
                  onConfirm={handleDeleteConfirm}
                  onCancel={() => { setDeleteTarget(null); setConfirmName('') }}
                  okText="确认删除" cancelText="取消"
                  okButtonProps={{ danger: true, disabled: confirmName !== record.name }}
                >
                  <Button type="link" size="small" danger>删除</Button>
                </Popconfirm>
              </>
            )}
          </Space>
        )
      },
    },
  ]

  return (
    <Table<Staff> columns={columns} dataSource={staffList} rowKey="id"
      loading={loading} pagination={false}
      locale={{ emptyText: '暂无成员，请添加' }}
    />
  )
}

export default StaffTable
