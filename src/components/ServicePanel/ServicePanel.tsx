import React, { useEffect } from 'react'
import { useStore } from '../../store'
import type { LocalService } from '../../types'

const ServicePanel: React.FC = () => {
  const { services, setServices } = useStore()

  useEffect(() => {
    // Mock services for now
    setServices([
      { name: 'z3bra Backend', port: 8765, status: 'online', url: 'ws://localhost:8765' },
      { name: 'CRSM Server', port: 8080, status: 'online', url: 'http://localhost:8080' },
      { name: 'ΛΦ Monitor', port: 8000, status: 'online', url: 'http://localhost:8000' },
    ])
  }, [])

  return (
    <div className="dna-panel h-full flex flex-col">
      <div className="dna-panel-header">LOCAL SERVICES</div>

      <div className="flex-1 overflow-auto p-2 space-y-2">
        {services.map((service) => (
          <div key={service.port} className="dna-panel p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-mono text-dna-accent">{service.name}</span>
              <span
                className={`text-xs font-mono ${
                  service.status === 'online' ? 'text-dna-lambda' : 'text-dna-gamma'
                }`}
              >
                ● {service.status.toUpperCase()}
              </span>
            </div>
            <div className="text-xs text-slate-500 font-mono">{service.url}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ServicePanel
