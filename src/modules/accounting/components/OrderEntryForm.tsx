import { useState, useEffect } from 'react'
import { Form, DatePicker, Select, InputNumber, Input, Button, Switch, App } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { Staff } from '@/shared/types'
import type { OrderRecordInput } from '@/shared/types'
import { staffRepo } from '@/database/staffRepo'
import { useAccountingStore } from '../store/accountingStore'

function OrderEntryForm(): JSX.Element {
  const [form] = Form.useForm()
  const { message } = App.useApp()
  const [staffList, setStaffList] = useState<Staff[]>([])
  const [submitting, setSubmitting] = useState(false)
  const addRecord = useAccountingStore(s => s.addRecord)

  const isRest = Form.useWatch('is_rest', form)

  useEffect(() => {
    staffRepo.getActive().then(setStaffList).catch(console.error)
  }, [])

  const handleSubmit = async (): Promise<void> => {
    try {
      const values = await form.validateFields()
      setSubmitting(true)

      const date = values.date as dayjs.Dayjs
      const input: OrderRecordInput = {
        year: date.year(),
        month: date.month() + 1,
        day: date.date(),
        staff_id: values.staff_id,
        daily_order: values.is_rest ? 0 : values.daily_order,
        is_rest: values.is_rest || false,
        remark: values.remark || '',
      }

      await addRecord(input)
      message.success(values.is_rest ? '已记录休息日' : '记录添加成功')
      form.resetFields()
    } catch (e: unknown) {
      if (e && typeof e === 'object' && 'errorFields' in e) return
      message.error(String(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{
      background: '#fff', borderRadius: 8, padding: 20,
      marginBottom: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    }}>
      <Form form={form} layout="inline" style={{ flexWrap: 'wrap', gap: 8 }}>
        <Form.Item
          name="date" label="日期"
          rules={[{ required: true, message: '请选择日期' }]}
          initialValue={dayjs()}
        >
          <DatePicker style={{ width: 140 }} allowClear={false} />
        </Form.Item>

        <Form.Item
          name="staff_id" label="成员"
          rules={[{ required: true, message: '请选择成员' }]}
        >
          <Select placeholder="选择成员" style={{ width: 150 }}
            options={staffList.map(s => ({ label: s.name, value: s.id }))}
            showSearch
            filterOption={(input, option) =>
              (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
            }
          />
        </Form.Item>

        <Form.Item name="is_rest" label="休息" valuePropName="checked"
          style={{ marginRight: 0 }}>
          <Switch checkedChildren="休" unCheckedChildren="班" />
        </Form.Item>

        <Form.Item
          name="daily_order" label="日单量"
          rules={isRest ? [] : [
            { required: true, message: '请输入单量' },
            { type: 'number', min: 0, message: '不能为负数' },
          ]}
        >
          <InputNumber style={{ width: 120 }} min={0} placeholder="0"
            disabled={isRest} value={isRest ? 0 : undefined} />
        </Form.Item>

        <Form.Item name="remark" label="备注">
          <Input style={{ width: 180 }} placeholder="可选备注" maxLength={100} disabled={isRest} />
        </Form.Item>

        <Form.Item>
          <Button type="primary" icon={<PlusOutlined />}
            onClick={handleSubmit} loading={submitting}>
            添加记录
          </Button>
        </Form.Item>
      </Form>
    </div>
  )
}

export default OrderEntryForm
