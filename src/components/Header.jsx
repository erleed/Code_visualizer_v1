import { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'

function Header({ mode, onModeToggle, hasChanges, onApplyChanges, onSearchClick, onExportClick, onExportPNG, onExportSVG, onHelpClick }) {
  const isVisualizationMode = mode === 'visualization'
  const isRearrangementMode = mode === 'rearrangement'
  const { theme, toggleTheme } = useTheme()
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false)

  const handleExportDropdownClick = () => {
    setExportDropdownOpen(!exportDropdownOpen)
  }

  const handleExportOption = (callback) => {
    callback()
    setExportDropdownOpen(false)
  }

  return (
    <header className="header">
      <h1 className="header-title">Code Visualizer</h1>
      <div className="header-controls">
        <button
          aria-pressed={isVisualizationMode}
          aria-label={isVisualizationMode ? 'Switch to Rearrangement Mode' : 'Switch to Visualization Mode'}
          className={`mode-toggle-btn ${isVisualizationMode ? 'mode-visualization' : 'mode-rearrangement'}`}
          onClick={onModeToggle}
        >
          {isVisualizationMode ? '👁️ Visualization Mode' : '🔧 Rearrangement Mode'}
        </button>
        {isRearrangementMode && hasChanges && (
          <span className="changes-indicator" title="You have unsaved rearrangements">
            ⚠️ Unsaved Changes
          </span>
        )}
        {isRearrangementMode && hasChanges && (
          <button
            className="apply-changes-btn"
            onClick={onApplyChanges}
            title="Apply rearrangement and regenerate code"
          >
            Apply Rearrangement
          </button>
        )}

        <button
          className="header-action-btn"
          onClick={onSearchClick}
          title="Search (Ctrl+F)"
          aria-label="Search functions"
        >
          🔍
        </button>

        <div className="export-dropdown-container" style={{ position: 'relative' }}>
          <button
            className="header-action-btn"
            onClick={handleExportDropdownClick}
            title="Export options"
            aria-label="Export"
          >
            💾
          </button>
          {exportDropdownOpen && (
            <div className="export-dropdown">
              <div className="export-dropdown-item" onClick={() => handleExportOption(onExportClick)}>
                Download Code (Ctrl+E)
              </div>
              <div className="export-dropdown-item" onClick={() => handleExportOption(onExportPNG)}>
                Export as PNG (Ctrl+Shift+E)
              </div>
              <div className="export-dropdown-item" onClick={() => handleExportOption(onExportSVG)}>
                Export as SVG
              </div>
            </div>
          )}
        </div>

        <button
          className="header-action-btn theme-toggle-btn"
          onClick={toggleTheme}
          title="Toggle Theme (Ctrl+T)"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        <button
          className="header-action-btn"
          onClick={onHelpClick}
          title="Help (Ctrl+H)"
          aria-label="Help"
        >
          ❓
        </button>
      </div>
    </header>
  )
}

export default Header
