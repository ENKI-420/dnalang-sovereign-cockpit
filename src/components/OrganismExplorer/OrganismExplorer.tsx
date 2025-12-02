import React, { useEffect, useState } from 'react'
import { invoke } from '@tauri-apps/api/tauri'
import { useStore } from '../../store'
import type { Organism } from '../../types'

const OrganismExplorer: React.FC = () => {
  const { organisms, setOrganisms, selectedOrganism, selectOrganism } = useStore()
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('')

  // Load organisms on mount
  useEffect(() => {
    loadOrganisms()
  }, [])

  const loadOrganisms = async () => {
    setLoading(true)
    try {
      const orgs: Organism[] = await invoke('list_organisms')
      setOrganisms(orgs)
    } catch (e) {
      console.error('Failed to load organisms:', e)
    } finally {
      setLoading(false)
    }
  }

  const filtered = organisms.filter((org) =>
    org.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="dna-panel h-full flex flex-col">
      <div className="dna-panel-header flex items-center justify-between">
        <span>ORGANISM EXPLORER</span>
        <button onClick={loadOrganisms} className="text-dna-lambda hover:text-dna-accent">
          ↻
        </button>
      </div>

      {/* Filter */}
      <div className="p-2 border-b border-dna-border">
        <input
          type="text"
          placeholder="Filter..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full bg-dna-bg border border-dna-border rounded px-2 py-1 text-xs focus:outline-none focus:border-dna-accent"
        />
      </div>

      {/* Organism List */}
      <div className="flex-1 overflow-auto p-2 space-y-1">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="dna-spinner" />
          </div>
        ) : (
          filtered.map((org) => (
            <div
              key={org.path}
              onClick={() => selectOrganism(org)}
              className={`p-2 rounded cursor-pointer transition-colors ${
                selectedOrganism?.path === org.path
                  ? 'bg-dna-accent bg-opacity-20 border border-dna-accent'
                  : 'hover:bg-dna-bg border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-dna-accent">{org.name}</span>
                <span className="text-xs text-slate-500">{org.genes.length} genes</span>
              </div>
              <div className="mt-1 flex gap-3 text-xs">
                <span className="text-dna-lambda">λ: {org.lambda.toFixed(3)}</span>
                <span className="text-dna-gamma">Γ: {org.gamma.toFixed(3)}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Actions */}
      {selectedOrganism && (
        <div className="p-2 border-t border-dna-border flex gap-2">
          <button className="dna-btn-primary flex-1">RUN</button>
          <button className="dna-btn-secondary flex-1">MUTATE</button>
          <button className="dna-btn-danger">DELETE</button>
        </div>
      )}
    </div>
  )
}

export default OrganismExplorer
