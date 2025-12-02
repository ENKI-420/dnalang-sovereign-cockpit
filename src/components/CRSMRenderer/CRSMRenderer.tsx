import React, { useRef, useEffect } from 'react'
import { useStore } from '../../store'

const CRSMRenderer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { crsmState } = useStore()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    // Clear canvas
    ctx.fillStyle = '#050505'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw 6D CRSM visualization (simplified 2D projection)
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const radius = Math.min(canvas.width, canvas.height) / 3

    // Draw dimension axes
    const dimensions = [
      { key: 'c', label: 'C', color: '#00ffff', value: crsmState.c },
      { key: 'r', label: 'R', color: '#00ff88', value: crsmState.r },
      { key: 's', label: 'S', color: '#ff8800', value: crsmState.s },
      { key: 'm', label: 'M', color: '#8844ff', value: crsmState.m },
      { key: 't', label: 'T', color: '#ff0066', value: crsmState.t },
      { key: 'omega', label: 'Ω', color: '#ffff00', value: crsmState.omega },
    ]

    dimensions.forEach((dim, i) => {
      const angle = (i / dimensions.length) * 2 * Math.PI - Math.PI / 2
      const x = centerX + Math.cos(angle) * radius
      const y = centerY + Math.sin(angle) * radius

      // Draw axis line
      ctx.strokeStyle = dim.color
      ctx.lineWidth = 1
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(x, y)
      ctx.stroke()
      ctx.setLineDash([])

      // Draw label
      ctx.fillStyle = dim.color
      ctx.font = '14px monospace'
      ctx.fillText(dim.label, x + (x - centerX) * 0.2, y + (y - centerY) * 0.2)

      // Draw value
      const valueX = centerX + Math.cos(angle) * radius * dim.value
      const valueY = centerY + Math.sin(angle) * radius * dim.value
      ctx.fillStyle = dim.color
      ctx.beginPath()
      ctx.arc(valueX, valueY, 4, 0, 2 * Math.PI)
      ctx.fill()
    })

    // Draw polygon connecting values
    ctx.strokeStyle = '#00ffff'
    ctx.lineWidth = 2
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    dimensions.forEach((dim, i) => {
      const angle = (i / dimensions.length) * 2 * Math.PI - Math.PI / 2
      const x = centerX + Math.cos(angle) * radius * dim.value
      const y = centerY + Math.sin(angle) * radius * dim.value
      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })
    ctx.closePath()
    ctx.stroke()
    ctx.fillStyle = 'rgba(0, 255, 255, 0.1)'
    ctx.fill()
    ctx.globalAlpha = 1.0
  }, [crsmState])

  return (
    <div className="dna-panel h-full flex flex-col">
      <div className="dna-panel-header">CRSM MANIFOLD RENDERER (6D)</div>

      {/* Canvas */}
      <div className="flex-1 relative">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>

      {/* Metrics */}
      <div className="p-3 border-t border-dna-border grid grid-cols-3 gap-2 text-xs">
        <div className="dna-metric">
          <span className="dna-metric-label">C:</span>
          <span className="text-dna-accent">{crsmState.c.toFixed(3)}</span>
        </div>
        <div className="dna-metric">
          <span className="dna-metric-label">R:</span>
          <span className="text-dna-lambda">{crsmState.r.toFixed(3)}</span>
        </div>
        <div className="dna-metric">
          <span className="dna-metric-label">S:</span>
          <span className="text-dna-aiden">{crsmState.s.toFixed(3)}</span>
        </div>
        <div className="dna-metric">
          <span className="dna-metric-label">M:</span>
          <span className="text-dna-aura">{crsmState.m.toFixed(3)}</span>
        </div>
        <div className="dna-metric">
          <span className="dna-metric-label">T:</span>
          <span className="text-dna-gamma">{crsmState.t.toFixed(3)}</span>
        </div>
        <div className="dna-metric">
          <span className="dna-metric-label">Ω:</span>
          <span className="text-yellow-400">{crsmState.omega.toFixed(3)}</span>
        </div>
      </div>
    </div>
  )
}

export default CRSMRenderer
