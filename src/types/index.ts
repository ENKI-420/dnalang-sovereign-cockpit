// Core DNA-Lang Types

export interface Organism {
  name: string
  path: string
  genes: string[]
  lineage: string[]
  lambda: number
  gamma: number
}

export interface Agent {
  id: string
  name: string
  status: 'idle' | 'running' | 'evolving' | 'error'
  xi: number
  memory: string[]
  type: 'AURA' | 'AIDEN' | 'SENTINEL' | 'NAVIGATOR' | 'WITNESS' | 'OBSERVER' | 'FORGE'
}

export interface QuantumJob {
  job_id: string
  backend: string
  status: 'queued' | 'running' | 'completed' | 'error'
  shots: number
  results?: Record<string, number>
}

export interface CRSMState {
  c: number  // Coherence
  r: number  // Resonance
  s: number  // Stability
  m: number  // Mutation
  t: number  // Time
  omega: number  // Angular momentum
  lambda?: number  // Λ (coherence proxy)
  gamma?: number  // Γ (decoherence)
}

export interface ProcessNode {
  id: string
  name: string
  status: 'running' | 'idle' | 'error'
  connections: string[]
}

export interface LocalService {
  name: string
  port: number
  status: 'online' | 'offline'
  url: string
}

export interface Mutation {
  type: 'crossover' | 'point' | 'insertion' | 'deletion' | 'swap'
  target: string
  timestamp: number
}

export interface Lineage {
  organism_id: string
  parent_id: string | null
  generation: number
  mutations: Mutation[]
  fitness: number
}
