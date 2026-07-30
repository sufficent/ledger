import { create } from 'zustand'

interface ExportState {
  exportInProgress: boolean
  lastExportPath: string | null

  setExporting: (v: boolean) => void
  setLastPath: (path: string) => void
}

export const useExportStore = create<ExportState>((set) => ({
  exportInProgress: false,
  lastExportPath: null,

  setExporting: (v) => set({ exportInProgress: v }),
  setLastPath: (path) => set({ lastExportPath: path }),
}))
