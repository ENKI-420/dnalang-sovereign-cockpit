import React, { useEffect, useRef } from 'react'
import { useStore } from '../../store'

interface DNAEditorProps {
  fullscreen?: boolean
}

const DNAEditor: React.FC<DNAEditorProps> = ({ fullscreen = false }) => {
  const { editorContent, setEditorContent, selectedOrganism } = useStore()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Load selected organism content
  useEffect(() => {
    if (selectedOrganism) {
      // In production, this would use Monaco Editor
      setEditorContent(`// ${selectedOrganism.name}\n\nORGANISM ${selectedOrganism.name} {\n  DNA {\n    // Define organism DNA\n  }\n}`)
    }
  }, [selectedOrganism])

  return (
    <div className={`dna-panel h-full flex flex-col ${fullscreen ? 'col-span-12 row-span-12' : ''}`}>
      <div className="dna-panel-header flex items-center justify-between">
        <span>DNA-LANG EDITOR</span>
        {selectedOrganism && (
          <span className="text-slate-500 text-xs">{selectedOrganism.name}</span>
        )}
      </div>

      {/* Editor Area - In production, use Monaco Editor */}
      <div className="flex-1 overflow-hidden relative">
        <textarea
          ref={textareaRef}
          value={editorContent}
          onChange={(e) => setEditorContent(e.target.value)}
          className="w-full h-full bg-dna-bg text-slate-200 font-mono text-sm p-4 resize-none focus:outline-none"
          placeholder="// Write DNA-Lang code here..."
          spellCheck={false}
        />
      </div>

      {/* Editor Actions */}
      <div className="p-2 border-t border-dna-border flex gap-2 items-center">
        <button className="dna-btn-primary">COMPILE</button>
        <button className="dna-btn-secondary">RUN</button>
        <button className="dna-btn-secondary">MUTATE</button>
        <div className="flex-1" />
        <span className="text-xs text-slate-500 font-mono">
          {editorContent.split('\n').length} lines
        </span>
      </div>
    </div>
  )
}

export default DNAEditor
