import { useEffect, useState, useMemo } from 'react'
import { Modal, Form, Input, Select, Switch, App } from 'antd'
import { useStaffStore } from '../store/staffStore'
import { staffRepo } from '@/database/staffRepo'
import { useConfigStore } from '@/modules/config/store/configStore'
import type { StaffFormData, StaffRole } from '@/shared/types'

function StaffFormModal(): JSX.Element {
  const [form] = Form.useForm<StaffFormData>()
  const { message } = App.useApp()
  const modalVisible = useStaffStore(s => s.modalVisible)
  const editingStaff = useStaffStore(s => s.editingStaff)
  const staffList = useStaffStore(s => s.staffList)
  const closeModal = useStaffStore(s => s.closeModal)
  const addStaff = useStaffStore(s => s.addStaff)
  const updateStaff = useStaffStore(s => s.updateStaff)
  const config = useConfigStore(s => s.config)
  const [verifying, setVerifying] = useState(false)

  const threshold = config?.threshold_3120 ?? 3120

  // 是否已存在老板（新增时判断，编辑已有老板时不管）
  const bossExists = useMemo(() =>
    staffList.some(s => s.role === 'boss'),
    [staffList]
  )

  const selectedRole: StaffRole = Form.useWatch('role', form) || 'employee'
  const isEditingBoss = editingStaff?.role === 'boss'

  // 当前编辑/选择的角色是否为正式员工（只有正式员工才能设置豁免）
  const targetRole = isEditingBoss ? 'boss' : (selectedRole || editingStaff?.role || 'employee')
  const showExemptSwitch = targetRole === 'employee' && !isEditingBoss

  useEffect(() => {
    if (modalVisible) {
      if (editingStaff) {
        form.setFieldsValue({
          name: editingStaff.name,
          role: editingStaff.role,
          thresholdExempt: editingStaff.threshold_exempt,
        })
      } else {
        form.resetFields()
        form.setFieldsValue({ role: 'employee', thresholdExempt: false })
      }
    }
  }, [modalVisible, editingStaff, form])

  // 编辑的成员当前是试用期
  const isEditingProbation = editingStaff?.role === 'probation'

  // 构建角色选项
  const roleOptions = useMemo(() => {
    const options: { label: string; value: StaffRole }[] = []
    // 编辑已有老板时保留老板选项
    if (isEditingBoss) {
      options.push({ label: '老板', value: 'boss' })
    } else if (!bossExists) {
      options.push({ label: '老板', value: 'boss' })
    }
    if (!isEditingBoss) {
      if (isEditingProbation) {
        // 试用期 → 可选正式员工或保留试用期
        options.push({ label: '正式员工', value: 'employee' })
        options.push({ label: '试用期员工', value: 'probation' })
      } else if (editingStaff?.role === 'employee') {
        // 正式员工 → 不可降为试用期，仅保留正式员工
        options.push({ label: '正式员工', value: 'employee' })
      } else {
        // 新增时两个都显示
        options.push({ label: '正式员工', value: 'employee' })
        options.push({ label: '试用期员工', value: 'probation' })
      }
    }
    return options
  }, [bossExists, isEditingBoss, isEditingProbation, editingStaff])

  const handleOk = async (): Promise<void> => {
    try {
      const values = await form.validateFields()

      if (values.role === 'boss' && !isEditingBoss) {
        if (!values.password) {
          message.warning('选择老板角色需要输入系统密码')
          return
        }
        setVerifying(true)
        try {
          await staffRepo.verifyPassword(values.password)
        } catch {
          message.error('系统密码错误')
          setVerifying(false)
          return
        }
        setVerifying(false)
      }

      const thresholdExempt = values.thresholdExempt ?? false

      if (editingStaff) {
        const role = isEditingBoss ? 'boss' : (values.role || editingStaff.role)
        await updateStaff(editingStaff.id, values.name, role, thresholdExempt)
        message.success('信息已更新')
      } else {
        await addStaff(values.name, values.role, thresholdExempt)
        message.success('成员添加成功')
      }
    } catch (e: unknown) {
      if (e && typeof e === 'object' && 'errorFields' in e) return
      message.error(String(e))
    }
  }

  return (
    <Modal
      title={editingStaff ? '编辑' : '添加成员'}
      open={modalVisible}
      onOk={handleOk}
      onCancel={closeModal}
      confirmLoading={verifying}
      destroyOnClose
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item
          name="name" label="姓名"
          rules={[
            { required: true, message: '请输入姓名' },
            { max: 20, message: '不能超过20个字符' },
          ]}
        >
          <Input placeholder="请输入姓名" autoFocus />
        </Form.Item>

        {/* 编辑老板时隐藏角色选择；其他情况显示 */}
        {!isEditingBoss && (
          <Form.Item
            name="role" label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select options={roleOptions} />
          </Form.Item>
        )}

        {/* 仅正式员工可设置免审月任务阈值 */}
        {showExemptSwitch && (
          <Form.Item
            name="thresholdExempt" label="免审月任务阈值"
            valuePropName="checked"
            tooltip={`开启后不受月任务单量（${threshold}）限制，始终按达标单价计算`}
          >
            <Switch checkedChildren="豁免" unCheckedChildren="正常" />
          </Form.Item>
        )}

        {selectedRole === 'boss' && !isEditingBoss && (
          <Form.Item
            name="password" label="系统密码"
            rules={[{ required: true, message: '选择老板角色需要输入系统密码' }]}
          >
            <Input.Password placeholder="请输入系统登录密码" />
          </Form.Item>
        )}
      </Form>
    </Modal>
  )
}

export default StaffFormModal
