import React, { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/tauri'
import { useStore } from '../../store'

const QuantumDashboard: React.FC = () => {
  const { quantumJobs } = useStore()
  const [backends, setBackends] = useState<string[]>([])
  const [selectedBackend, setSelectedBackend] = useState('')

  useEffect(() => {
    loadBackends()
  }, [])

  const loadBackends = async () => {
    try {
      const backendList: string[] = await invoke('list_backends')
      setBackends(backendList)
      if (backendList.length > 0) {
        setSelectedBackend(backendList[0])
      }
    } catch (e) {
      console.error('Failed to load backends:', e)
    }
  }

  return (
    <div className="dna-panel h-full flex flex-col">
      <div className="dna-panel-header">QUANTUM TELEMETRY DASHBOARD</div>

      {/* Backend Selection */}
      <div className="p-3 border-b border-dna-border">
        <div className="text-xs text-slate-500 mb-2">IBM Quantum Backend:</div>
        <select
          value={selectedBackend}
          onChange={(e) => setSelectedBackend(e.target.value)}
          className="w-full bg-dna-bg border border-dna-border rounded px-2 py-1 text-xs focus:outline-none focus:border-dna-accent"
        >
          {backends.map((backend) => (
            <option key={backend} value={backend}>
              {backend}
            </option>
          ))}
        </select>
      </div>

      {/* Job List */}
      <div className="flex-1 overflow-auto p-3 space-y-2">
        {quantumJobs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500 text-sm">
            No quantum jobs submitted yet
          </div>
        ) : (
          quantumJobs.map((job) => (
            <div key={job.job_id} className="dna-panel p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-dna-accent">{job.job_id}</span>
                <span
                  className={`text-xs font-mono ${
                    job.status === 'completed'
                      ? 'text-dna-lambda'
                      : job.status === 'running'
                      ? 'text-dna-aiden'
                      : job.status === 'error'
                      ? 'text-dna-gamma'
                      : 'text-slate-500'
                  }`}
                >
                  {job.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="dna-metric">
                  <span className="dna-metric-label">Backend:</span>
                  <span>{job.backend}</span>
                </div>
                <div className="dna-metric">
                  <span className="dna-metric-label">Shots:</span>
                  <span>{job.shots}</span>
                </div>
              </div>

              {job.results && (
                <div className="mt-2 p-2 bg-dna-bg rounded text-xs font-mono">
                  {Object.entries(job.results)
                    .slice(0, 4)
                    .map(([bitstring, count]) => (
                      <div key={bitstring} className="flex justify-between">
                        <span className="text-dna-accent">{bitstring}:</span>
                        <span className="text-slate-400">{count}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Submit Job */}
      <div className="p-3 border-t border-dna-border">
        <button className="dna-btn-primary w-full">SUBMIT QUANTUM JOB</button>
      </div>
    </div>
  )
}

export default QuantumDashboard
