function Header({ mode, onModeToggle }) {
  const isVisualizationMode = mode === 'visualization'

  return (
    <header className="header">
      <h1 className="header-title">Code Visualizer</h1>
      <button
        aria-pressed={isVisualizationMode}
        aria-label={isVisualizationMode ? 'Switch to Rearrangement Mode' : 'Switch to Visualization Mode'}
        className={`mode-toggle-btn ${isVisualizationMode ? 'mode-visualization' : 'mode-rearrangement'}`}
        onClick={onModeToggle}
      >
        {isVisualizationMode ? '👁️ Visualization Mode' : '🔧 Rearrangement Mode'}
      </button>
    </header>
  )
}

export default Header
