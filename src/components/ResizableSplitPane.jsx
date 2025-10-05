import { useState, useEffect, useRef } from 'react'

function ResizableSplitPane({ leftPanel, rightPanel, defaultLeftWidth = 50 }) {
  const [leftWidth, setLeftWidth] = useState(() => {
    const v = Number(defaultLeftWidth) || 50
    return Math.min(Math.max(v, 0), 100)
  })
  const [isDragging, setIsDragging] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!isDragging || !containerRef.current) return

      const containerRect = containerRef.current.getBoundingClientRect()
      const newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100

      // Calculate min/max percentages from 200px minimum width
      const minWidthPx = 200
      const minLeftPercent = (minWidthPx / containerRect.width) * 100
      const maxLeftPercent = 100 - minLeftPercent

      // Clamp newLeftWidth to enforce pixel-based minimum widths
      if (newLeftWidth >= minLeftPercent && newLeftWidth <= maxLeftPercent) {
        setLeftWidth(newLeftWidth)
      }
    }

    const handlePointerUp = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [isDragging])

  useEffect(() => {
    const clampToBounds = () => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      const minPct = (200 / rect.width) * 100
      const maxPct = 100 - minPct
      setLeftWidth(prev => Math.min(Math.max(prev, minPct), maxPct))
    }
    clampToBounds()
    window.addEventListener('resize', clampToBounds)
    return () => window.removeEventListener('resize', clampToBounds)
  }, [])

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
  }

  const handleKeyDown = (e) => {
    const step = 2 // percent
    if (e.key === 'ArrowLeft') {
      setLeftWidth(v => Math.max(v - step, 0))
    }
    if (e.key === 'ArrowRight') {
      setLeftWidth(v => Math.min(v + step, 100))
    }
  }

  return (
    <div className={`split-pane-container ${isDragging ? 'dragging' : ''}`} ref={containerRef}>
      <div className="split-pane-left" style={{ flexBasis: `${leftWidth}%` }}>
        {leftPanel}
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-valuenow={Math.round(leftWidth)}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        className={`split-pane-divider ${isDragging ? 'dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
      />
      <div className="split-pane-right">
        {rightPanel}
      </div>
    </div>
  )
}

export default ResizableSplitPane
