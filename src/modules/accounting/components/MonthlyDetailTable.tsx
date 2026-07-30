import { useState, useEffect } from 'react'
import { Table, Button, Popconfirm, InputNumber, DatePicker, Select, App } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import type { OrderRecord, Staff } from '@/shared/types'
import { useAccountingStore } from '../store/accountingStore'
import { staffRepo } from '@/database/staffRepo'

function MonthlyDetailTable(): JSX.Element {
  const { message } = App.useApp()
  const records = useAccountingStore(s => s.records)
  const loading = useAccountingStore(s => s.loading)
  const year = useAccountingStore(s => s.year)
  const month = useAccountingStore(s => s.month)
  const selectedRowKeys = useAccountingStore(s => s.selectedRowKeys)
  const setSelectedRowKeys = useAccountingStore(s => s.setSelectedRowKeys)
  const updateRecord = useAccountingStore(s => s.updateRecord)
  const updateRecordFull = useAccountingStore(s => s.updateRecordFull)
  const deleteRecord = useAccountingStore(s => s.deleteRecord)
  const batchDelete = useAccountingStore(s => s.batchDelete)
  const updatePenalty = useAccountingStore(s => s.updatePenalty)

  const [staffList, setStaffList] = useState<Staff[]>([])

  useEffect(() => {
    staffRepo.getAll().then(setStaffList).catch(() => {})
  }, [year, month])

  const handleEditDailyOrder = async (record: OrderRecord, dailyOrder: number): Promise<void> => {
    try {
      await updateRecord(record.id, dailyOrder, record.remark)
    } catch (e: unknown) {
      message.error(String(e))
    }
  }

  const handleEditPenalty = async (record: OrderRecord, penalty: number): Promise<void> => {
    try {
      await updatePenalty(record.id, penalty)
    } catch (e: unknown) {
      message.error(String(e))
    }
  }

  const handleEditDate = async (record: OrderRecord, date: dayjs.Dayjs | null): Promise<void> => {
    if (!date) return
    try {
      await updateRecordFull(
        record.id, date.year(), date.month() + 1, date.date(),
        record.staff_id, record.daily_order, record.remark,
      )
      message.success('日期已更新')
    } catch (e: unknown) {
      message.error(String(e))
    }
  }

  const handleEditStaff = async (record: OrderRecord, staffId: number): Promise<void> => {
    try {
      await updateRecordFull(
        record.id, record.year, record.month, record.day,
        staffId, record.daily_order, record.remark,
      )
      message.success('员工已更新')
    } catch (e: unknown) {
      message.error(String(e))
    }
  }

  const handleDelete = async (id: number, staffName: string): Promise<void> => {
    try {
      await deleteRecord(id)
      message.success(`已删除「${staffName}」的记录`)
    } catch (e: unknown) {
      message.error(String(e))
    }
  }

  const columns: ColumnsType<OrderRecord> = [
    {
      title: '日期',
      dataIndex: 'day',
      key: 'day',
      width: 150,
      sorter: (a, b) => a.day - b.day,
      render: (_: number, record: OrderRecord) => (
        <DatePicker
          size="small"
          value={dayjs(`${record.year}-${String(record.month).padStart(2, '0')}-${String(record.day).padStart(2, '0')}`)}
          onChange={(d) => handleEditDate(record, d)}
          allowClear={false}
          style={{ width: 130 }}
          variant="borderless"
        />
      ),
    },
    {
      title: '员工',
      dataIndex: 'staff_name',
      key: 'staff_name',
      width: 140,
      filters: (() => {
        const names = [...new Set(records.map(r => r.staff_name))]
        return names.map(n => ({ text: n, value: n }))
      })(),
      onFilter: (value, record) => record.staff_name === value,
      render: (_: string, record: OrderRecord) => (
        <Select
          size="small"
          value={record.staff_id}
          onChange={(v) => handleEditStaff(record, v)}
          options={staffList.map(s => ({ label: s.name, value: s.id }))}
          style={{ width: 120 }}
          variant="borderless"
          showSearch
          filterOption={(input, option) =>
            (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
          }
        />
      ),
    },
    {
      title: '日单量',
      dataIndex: 'daily_order',
      key: 'daily_order',
      width: 110,
      sorter: (a, b) => a.daily_order - b.daily_order,
      render: (val: number, record: OrderRecord) => (
        <InputNumber
          size="small" value={val} min={0} style={{ width: 72 }}
          variant="borderless"
          onChange={(v) => v !== null && handleEditDailyOrder(record, v)}
        />
      ),
    },
    {
      title: '扣罚单',
      dataIndex: 'penalty',
      key: 'penalty',
      width: 110,
      sorter: (a, b) => a.penalty - b.penalty,
      render: (val: number, record: OrderRecord) => (
        <InputNumber
          size="small" value={val} min={0} style={{ width: 72 }}
          variant="borderless"
          onChange={(v) => v !== null && handleEditPenalty(record, v)}
        />
      ),
    },
    {
      title: '剩余单量',
      dataIndex: 'remaining',
      key: 'remaining',
      width: 110,
      sorter: (a, b) => a.remaining - b.remaining,
      render: (val: number) => (
        <span style={{ fontWeight: 600, color: val >= 0 ? '#1A8A4A' : '#E55353' }}>
          {val}
        </span>
      ),
    },
    {
      title: '班/休', key: 'work_rest', width: 90, align: 'center',
      filters: [
        { text: '班', value: 'work' },
        { text: '休', value: 'rest' },
      ],
      onFilter: (value, record) => value === 'rest' ? record.is_rest : !record.is_rest,
      render: (_: unknown, record: OrderRecord) => {
        return (
          <span style={{
            fontWeight: 600, fontSize: 14,
            color: record.is_rest ? '#E55353' : '#4F6EF7',
          }}>
            {record.is_rest ? '休' : '班'}
          </span>
        )
      },
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      ellipsis: true,
      render: (val: string) => val || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 80,
      render: (_: unknown, record: OrderRecord) => (
        <Popconfirm
          title="确定删除？"
          onConfirm={() => handleDelete(record.id, record.staff_name)}
          okText="删除"
          cancelText="取消"
          okButtonProps={{ danger: true }}
        >
          <Button type="link" size="small" danger>删除</Button>
        </Popconfirm>
      ),
    },
  ]

  return (
    <div style={{
      background: '#fff', borderRadius: 8,
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    }}>
      {selectedRowKeys.length > 0 && (
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>已选择 {selectedRowKeys.length} 条</span>
          <Popconfirm
            title={`确定批量删除${selectedRowKeys.length}条记录？`}
            onConfirm={batchDelete}
            okText="确认删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button danger size="small">批量删除</Button>
          </Popconfirm>
        </div>
      )}

      <Table<OrderRecord>
        columns={columns}
        dataSource={records}
        rowKey="id"
        loading={loading}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys as number[]),
        }}
        scroll={{ y: 480 }}
        pagination={{
          defaultPageSize: 20,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '31', '50'],
          showTotal: (total) => `共 ${total} 条记录`,
        }}
        locale={{ emptyText: '本月暂无记录' }}
      />
    </div>
  )
}

export default MonthlyDetailTable
