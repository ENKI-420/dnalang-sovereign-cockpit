import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { Organism, Agent, QuantumJob, CRSMState, LocalService } from './types'

interface AppState {
  // Organisms
  organisms: Organism[]
  selectedOrganism: Organism | null
  setOrganisms: (organisms: Organism[]) => void
  selectOrganism: (organism: Organism | null) => void

  // Agents
  agents: Agent[]
  setAgents: (agents: Agent[]) => void

  // Quantum
  quantumJobs: QuantumJob[]
  addQuantumJob: (job: QuantumJob) => void
  updateQuantumJob: (jobId: string, updates: Partial<QuantumJob>) => void

  // CRSM
  crsmState: CRSMState
  updateCRSM: (state: Partial<CRSMState>) => void

  // Services
  services: LocalService[]
  setServices: (services: LocalService[]) => void

  // Editor
  editorContent: string
  setEditorContent: (content: string) => void

  // UI State
  activeView: string
  setActiveView: (view: string) => void
}

export const useStore = create<AppState>()(
  immer((set) => ({
    // Organisms
    organisms: [],
    selectedOrganism: null,
    setOrganisms: (organisms) => set({ organisms }),
    selectOrganism: (organism) => set({ selectedOrganism: organism }),

    // Agents
    agents: [],
    setAgents: (agents) => set({ agents }),

    // Quantum
    quantumJobs: [],
    addQuantumJob: (job) =>
      set((state) => {
        state.quantumJobs.push(job)
      }),
    updateQuantumJob: (jobId, updates) =>
      set((state) => {
        const job = state.quantumJobs.find((j) => j.job_id === jobId)
        if (job) {
          Object.assign(job, updates)
        }
      }),

    // CRSM
    crsmState: {
      c: 0,
      r: 0,
      s: 0,
      m: 0,
      t: 0,
      omega: 0,
      lambda: 0,
      gamma: 0,
    },
    updateCRSM: (state) =>
      set((current) => {
        Object.assign(current.crsmState, state)
      }),

    // Services
    services: [],
    setServices: (services) => set({ services }),

    // Editor
    editorContent: '',
    setEditorContent: (content) => set({ editorContent: content }),

    // UI
    activeView: 'organisms',
    setActiveView: (view) => set({ activeView: view }),
  }))
)
