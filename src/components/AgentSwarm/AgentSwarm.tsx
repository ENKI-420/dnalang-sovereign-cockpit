import React, { useEffect } from 'react'
import { invoke } from '@tauri-apps/api/tauri'
import { useStore } from '../../store'
import type { Agent } from '../../types'

const AgentSwarm: React.FC = () => {
  const { agents, setAgents } = useStore()

  useEffect(() => {
    loadAgents()
    const interval = setInterval(loadAgents, 2000)
    return () => clearInterval(interval)
  }, [])

  const loadAgents = async () => {
    try {
      const agentList: Agent[] = await invoke('list_agents')
      setAgents(agentList)
    } catch (e) {
      console.error('Failed to load agents:', e)
    }
  }

  const spawnAgent = async (type: Agent['type']) => {
    try {
      await invoke('spawn_agent', { agentType: type, config: '{}' })
      loadAgents()
    } catch (e) {
      console.error('Failed to spawn agent:', e)
    }
  }

  const killAgent = async (id: string) => {
    try {
      await invoke('kill_agent', { agentId: id })
      loadAgents()
    } catch (e) {
      console.error('Failed to kill agent:', e)
    }
  }

  const getAgentColor = (type: Agent['type']) => {
    switch (type) {
      case 'AURA':
        return 'text-dna-aura'
      case 'AIDEN':
        return 'text-dna-aiden'
      case 'SENTINEL':
        return 'text-dna-gamma'
      case 'NAVIGATOR':
        return 'text-dna-lambda'
      default:
        return 'text-dna-accent'
    }
  }

  return (
    <div className="dna-panel h-full flex flex-col">
      <div className="dna-panel-header flex items-center justify-between">
        <span>AGENT SWARM CONSOLE</span>
        <span className="text-slate-500">{agents.length} active</span>
      </div>

      {/* Spawn Controls */}
      <div className="p-2 border-b border-dna-border flex gap-2 flex-wrap">
        {(['AURA', 'AIDEN', 'SENTINEL', 'NAVIGATOR', 'WITNESS', 'OBSERVER', 'FORGE'] as Agent['type'][]).map(
          (type) => (
            <button
              key={type}
              onClick={() => spawnAgent(type)}
              className={`dna-btn text-xs ${getAgentColor(type)}`}
            >
              + {type}
            </button>
          )
        )}
      </div>

      {/* Agent Grid */}
      <div className="flex-1 overflow-auto p-2 grid grid-cols-2 gap-2">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="dna-panel p-3 hover:border-dna-accent transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm font-tech ${getAgentColor(agent.type)}`}>
                {agent.type}
              </span>
              <button
                onClick={() => killAgent(agent.id)}
                className="text-dna-gamma hover:text-red-400 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-slate-500 mb-2 truncate">{agent.id}</div>

            <div className="space-y-1 text-xs">
              <div className="dna-metric">
                <span className="dna-metric-label">Status:</span>
                <span
                  className={`font-mono ${
                    agent.status === 'running'
                      ? 'text-dna-lambda'
                      : agent.status === 'error'
                      ? 'text-dna-gamma'
                      : 'text-slate-500'
                  }`}
                >
                  {agent.status.toUpperCase()}
                </span>
              </div>
              <div className="dna-metric">
                <span className="dna-metric-label">Ξ:</span>
                <span className="text-dna-accent font-bold">{agent.xi.toFixed(4)}</span>
              </div>
              <div className="dna-metric">
                <span className="dna-metric-label">Memory:</span>
                <span className="text-slate-400">{agent.memory.length} items</span>
              </div>
            </div>

            {/* Memory Preview */}
            {agent.memory.length > 0 && (
              <div className="mt-2 p-2 bg-dna-bg rounded text-xs text-slate-400 font-mono">
                {agent.memory[agent.memory.length - 1].substring(0, 40)}...
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default AgentSwarm
