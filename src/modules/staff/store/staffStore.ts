import { create } from 'zustand'
import type { Staff } from '@/shared/types'
import { staffRepo } from '@/database/staffRepo'

interface StaffState {
  staffList: Staff[]
  loading: boolean
  modalVisible: boolean
  editingStaff: Staff | null

  fetchStaff: () => Promise<void>
  addStaff: (name: string, role: string, thresholdExempt?: boolean) => Promise<void>
  updateStaff: (id: number, name: string, role: string, thresholdExempt?: boolean) => Promise<void>
  toggleActive: (id: number, isActive: boolean) => Promise<void>
  deleteStaff: (id: number, deleteRecords: boolean) => Promise<void>
  openAddModal: () => void
  openEditModal: (staff: Staff) => void
  closeModal: () => void
}

export const useStaffStore = create<StaffState>((set, get) => ({
  staffList: [],
  loading: false,
  modalVisible: false,
  editingStaff: null,

  fetchStaff: async () => {
    set({ loading: true })
    try {
      const staffList = await staffRepo.getAll()
      set({ staffList })
    } catch (e) {
      console.error('获取员工列表失败:', e)
    } finally {
      set({ loading: false })
    }
  },

  addStaff: async (name: string, role: string, thresholdExempt?: boolean) => {
    await staffRepo.add(name, role, thresholdExempt)
    await get().fetchStaff()
    set({ modalVisible: false })
  },

  updateStaff: async (id: number, name: string, role: string, thresholdExempt?: boolean) => {
    await staffRepo.update(id, name, role, thresholdExempt)
    await get().fetchStaff()
    set({ modalVisible: false, editingStaff: null })
  },

  toggleActive: async (id: number, isActive: boolean) => {
    await staffRepo.toggleActive(id, isActive)
    await get().fetchStaff()
  },

  deleteStaff: async (id: number, deleteRecords: boolean) => {
    await staffRepo.delete(id, deleteRecords)
    await get().fetchStaff()
  },

  openAddModal: () => set({ modalVisible: true, editingStaff: null }),
  openEditModal: (staff: Staff) => set({ modalVisible: true, editingStaff: staff }),
  closeModal: () => set({ modalVisible: false, editingStaff: null }),
}))
