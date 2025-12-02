import React, { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/tauri'
import OrganismExplorer from './components/OrganismExplorer/OrganismExplorer'
import AgentSwarm from './components/AgentSwarm/AgentSwarm'
import CRSMRenderer from './components/CRSMRenderer/CRSMRenderer'
import QuantumDashboard from './components/QuantumDashboard/QuantumDashboard'
import DNAEditor from './components/DNAEditor/DNAEditor'
import ProcessMesh from './components/ProcessMesh/ProcessMesh'
import ServicePanel from './components/ServicePanel/ServicePanel'
import { useStore } from './store'

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<string>('organisms')
  const { crsmState, updateCRSM } = useStore()

  // Initialize WebSocket connection
  useEffect(() => {
    const connectWS = async () => {
      try {
        await invoke('connect_websocket', { url: 'ws://localhost:8765' })
        console.log('🧬 Connected to z3bra backend')
      } catch (e) {
        console.error('Failed to connect to backend:', e)
      }
    }

    connectWS()

    return () => {
      invoke('disconnect_websocket').catch(console.error)
    }
  }, [])

  // Update CRSM state periodically
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const state = await invoke('get_crsm_state')
        updateCRSM(state)
      } catch (e) {
        console.error('Failed to fetch CRSM state:', e)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [updateCRSM])

  return (
    <div className="w-screen h-screen flex flex-col bg-dna-bg text-slate-200">
      {/* Header / HUD */}
      <header className="h-14 bg-dna-panel border-b border-dna-border flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <div className="text-dna-accent font-tech font-bold text-lg tracking-widest">
            DNA::}{'{'}::LANG
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono border-l border-dna-border pl-4">
            <span className="text-dna-lambda">λ: {crsmState.lambda?.toFixed(4)}</span>
            <span className="text-slate-700">|</span>
            <span className="text-dna-gamma">Γ: {crsmState.gamma?.toFixed(4)}</span>
            <span className="text-slate-700">|</span>
            <span className="text-dna-accent">ΛΦ: 2.176435×10⁻⁸</span>
          </div>
        </div>
        <div className="flex gap-2 text-xs text-slate-400 font-mono">
          <button
            onClick={() => setActiveView('organisms')}
            className={`px-3 py-1 rounded ${
              activeView === 'organisms' ? 'bg-dna-accent text-black' : 'hover:bg-dna-panel'
            }`}
          >
            ORGANISMS
          </button>
          <button
            onClick={() => setActiveView('agents')}
            className={`px-3 py-1 rounded ${
              activeView === 'agents' ? 'bg-dna-aura text-black' : 'hover:bg-dna-panel'
            }`}
          >
            AGENTS
          </button>
          <button
            onClick={() => setActiveView('crsm')}
            className={`px-3 py-1 rounded ${
              activeView === 'crsm' ? 'bg-dna-lambda text-black' : 'hover:bg-dna-panel'
            }`}
          >
            CRSM
          </button>
          <button
            onClick={() => setActiveView('quantum')}
            className={`px-3 py-1 rounded ${
              activeView === 'quantum' ? 'bg-dna-aiden text-black' : 'hover:bg-dna-panel'
            }`}
          >
            QUANTUM
          </button>
          <button
            onClick={() => setActiveView('editor')}
            className={`px-3 py-1 rounded ${
              activeView === 'editor' ? 'bg-dna-accent text-black' : 'hover:bg-dna-panel'
            }`}
          >
            EDITOR
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 grid grid-cols-12 grid-rows-12 gap-2 p-2 min-h-0">
        {activeView === 'organisms' && (
          <>
            <div className="col-span-3 row-span-12">
              <OrganismExplorer />
            </div>
            <div className="col-span-6 row-span-8">
              <DNAEditor />
            </div>
            <div className="col-span-3 row-span-12">
              <ServicePanel />
            </div>
            <div className="col-span-6 row-span-4">
              <ProcessMesh />
            </div>
          </>
        )}

        {activeView === 'agents' && (
          <>
            <div className="col-span-8 row-span-12">
              <AgentSwarm />
            </div>
            <div className="col-span-4 row-span-12">
              <ServicePanel />
            </div>
          </>
        )}

        {activeView === 'crsm' && (
          <div className="col-span-12 row-span-12">
            <CRSMRenderer />
          </div>
        )}

        {activeView === 'quantum' && (
          <>
            <div className="col-span-9 row-span-12">
              <QuantumDashboard />
            </div>
            <div className="col-span-3 row-span-12">
              <ServicePanel />
            </div>
          </>
        )}

        {activeView === 'editor' && (
          <div className="col-span-12 row-span-12">
            <DNAEditor fullscreen />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
