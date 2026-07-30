import { useEffect } from 'react'
import { Button, App } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useStaffStore } from '../store/staffStore'
import StaffTable from '../components/StaffTable'
import StaffFormModal from '../components/StaffFormModal'

function StaffPage(): JSX.Element {
  const fetchStaff = useStaffStore(s => s.fetchStaff)
  const openAddModal = useStaffStore(s => s.openAddModal)

  useEffect(() => {
    fetchStaff()
  }, [fetchStaff])

  return (
    <App>
      <div className="page-container">
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 24,
        }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>成员管理</h2>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
            添加成员
          </Button>
        </div>

        <div style={{
          background: '#fff', borderRadius: 8,
          padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        }}>
          <StaffTable />
        </div>

        <StaffFormModal />
      </div>
    </App>
  )
}

export default StaffPage
