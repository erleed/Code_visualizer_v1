import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import Header from './components/Header'
import EditorPanel from './components/EditorPanel'
import CanvasPanel from './components/CanvasPanel'
import ResizableSplitPane from './components/ResizableSplitPane'
import SearchPanel from './components/SearchPanel'
import HelpModal from './components/HelpModal'
import Toast from './components/Toast'
import { parseCode } from './utils/parser'
import { analyzeCode } from './utils/analyzer'
import { reorderCodeByNodePositions } from './utils/codeReorderer'
import { generateCode } from './utils/codeGenerator'
import { saveCode, loadCode, saveLayout, loadLayout } from './utils/storage'
import { downloadCode, exportAsPNG, exportAsSVG } from './utils/exportUtils'
import { useNotification } from './contexts/NotificationContext'
import { useTheme } from './contexts/ThemeContext'
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts'

function App() {
  // Mode state: "visualization" or "rearrangement"
  // This will be used to control behavior in future phases
  const [mode, setMode] = useState('visualization')

  // Code state management
  const [code, setCode] = useState('')

  // Visualization data from analyzer: { nodes: [], edges: [] }
  const [visualizationData, setVisualizationData] = useState({ nodes: [], edges: [] })

  // Parse error state
  const [parseError, setParseError] = useState(null)

  // Parsing/loading state
  const [isParsing, setIsParsing] = useState(false)

  // Rearrangement state
  const [rearrangedNodes, setRearrangedNodes] = useState(null)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [originalAST, setOriginalAST] = useState(null)

  // Saved layout for persistence
  const [savedLayout, setSavedLayout] = useState(null)

  // Debounce timer ref for parsing/analyzing
  const debounceRef = useRef(null)

  // Editor ref for calling highlightLines method
  const editorRef = useRef(null)

  // Ref to track if we're awaiting regeneration after applying rearrangement
  const awaitingRegenRef = useRef(false)

  // Ref to track if we've already notified about a parse error
  const parseErrorNotifiedRef = useRef(false)

  // React Flow instance ref for export functionality
  const reactFlowInstanceRef = useRef(null)

  // React Flow wrapper element ref for export functionality
  const rfWrapperRef = useRef(null)

  // Selected node state for tracking highlighted lines
  const [selectedNodeLines, setSelectedNodeLines] = useState(null)

  // UI state for panels and modals
  const [searchPanelOpen, setSearchPanelOpen] = useState(false)
  const [helpModalOpen, setHelpModalOpen] = useState(false)

  // Get notification and theme hooks
  const { addNotification } = useNotification()
  const { toggleTheme } = useTheme()

  const handleModeToggle = () => {
    setMode(prevMode => {
      const newMode = prevMode === 'visualization' ? 'rearrangement' : 'visualization'

      // Reset rearrangement state when switching from rearrangement to visualization
      if (prevMode === 'rearrangement') {
        setRearrangedNodes(null)
        setHasUnsavedChanges(false)
      }

      return newMode
    })
  }

  // Handle node clicks from canvas to highlight code
  const handleNodeClick = useCallback((event, node) => {
    const nodeData = node.data?.originalData
    if (nodeData && nodeData.startLine && nodeData.endLine) {
      setSelectedNodeLines({ startLine: nodeData.startLine, endLine: nodeData.endLine })
      if (editorRef.current?.highlightLines) {
        editorRef.current.highlightLines(nodeData.startLine, nodeData.endLine)
      }
    }
  }, [])

  // Handle node position changes during rearrangement
  const handleNodesChange = useCallback((updatedNodes) => {
    if (mode === 'rearrangement') {
      setRearrangedNodes(updatedNodes)
      setHasUnsavedChanges(true)
    }
  }, [mode])

  // Apply rearrangement and regenerate code
  const handleApplyRearrangement = useCallback(() => {
    if (!rearrangedNodes || !originalAST) {
      console.error('Cannot apply rearrangement: missing nodes or AST')
      return
    }

    try {
      // Reorder AST based on node positions
      const reorderedAST = reorderCodeByNodePositions(originalAST, rearrangedNodes)

      // Generate code from reordered AST
      const { code: regeneratedCode } = generateCode(reorderedAST)

      // Set flag to indicate we're awaiting successful regeneration
      awaitingRegenRef.current = true

      // Update code state (this will trigger re-parsing and re-visualization)
      setCode(regeneratedCode)

      console.log('Rearrangement applied, awaiting parse confirmation')
      addNotification('Rearrangement applied', 'success')
    } catch (error) {
      console.error('Error applying rearrangement:', error)
      const errorMsg = error.message || 'Failed to apply rearrangement'
      setParseError({
        message: errorMsg,
        line: 1,
        column: 1,
        errors: []
      })
      addNotification(errorMsg, 'error')
    }
  }, [rearrangedNodes, originalAST, addNotification])

  // Handle node selection from search
  const handleNodeSelect = useCallback((node) => {
    handleNodeClick(null, node)
    setSearchPanelOpen(false)
  }, [handleNodeClick])

  // Handle React Flow initialization
  const handleReactFlowInit = useCallback((instance) => {
    reactFlowInstanceRef.current = instance
  }, [])

  // Handle React Flow wrapper mount
  const handleWrapperMount = useCallback((wrapper) => {
    rfWrapperRef.current = wrapper
  }, [])

  // Handle node position persistence
  const handleNodesPersist = useCallback((nodes) => {
    // Save node positions to localStorage
    saveLayout(nodes)
  }, [])

  // Keyboard shortcuts
  const shortcuts = useMemo(() => ({
    'ctrl+s': () => {
      saveCode(code)
      addNotification('Code saved', 'success')
    },
    'ctrl+f': () => {
      setSearchPanelOpen(prev => !prev)
    },
    'ctrl+e': () => {
      downloadCode(code)
      addNotification('Code exported', 'success')
    },
    'ctrl+shift+e': () => {
      if (reactFlowInstanceRef.current && rfWrapperRef.current) {
        exportAsPNG(reactFlowInstanceRef.current, rfWrapperRef.current)
          .then(() => addNotification('Visualization exported', 'success'))
          .catch(() => addNotification('Export failed', 'error'))
      } else {
        addNotification('Visualization not ready for export', 'warning')
      }
    },
    'ctrl+h': () => {
      setHelpModalOpen(prev => !prev)
    },
    'ctrl+t': () => {
      toggleTheme()
    },
    'escape': () => {
      setSearchPanelOpen(false)
      setHelpModalOpen(false)
    }
  }), [code, addNotification, toggleTheme])

  useKeyboardShortcuts(shortcuts)

  // Handle code changes: parse and analyze
  const handleCodeChange = (newCode = '') => {
    setCode(newCode ?? '')
    setSelectedNodeLines(null)

    // Clear any existing debounce timer
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    // Set parsing state to true immediately
    setIsParsing(true)

    // Debounce the parsing/analyzing logic
    debounceRef.current = setTimeout(() => {
      // Clear previous error
      setParseError(null)

      // If code is empty, reset visualization data
      if (!newCode || newCode.trim() === '') {
        setVisualizationData({ nodes: [], edges: [] })
        editorRef.current?.clearHighlight?.()
        setIsParsing(false)
        return
      }

      try {
        // Parse the code to get AST
        const ast = parseCode(newCode)

        // Store original AST for rearrangement
        setOriginalAST(ast)

        // Analyze the AST to get nodes and edges
        const analysisResult = analyzeCode(ast)

        // Update visualization data
        setVisualizationData(analysisResult)

        // If we were awaiting regeneration, clear rearrangement state on successful parse
        if (awaitingRegenRef.current) {
          setHasUnsavedChanges(false)
          setRearrangedNodes(null)
          awaitingRegenRef.current = false
          console.log('Rearrangement confirmed successfully')
        }

        // Reset parse error notification flag on success
        parseErrorNotifiedRef.current = false

        // Parsing complete
        setIsParsing(false)
      } catch (error) {
        // Handle parsing or analysis errors
        console.error('Error parsing/analyzing code:', error)
        const errorMsg = error.message || 'Failed to parse code'
        setParseError({
          message: errorMsg,
          line: error.line ?? 1,
          column: error.column ?? 1,
          errors: error.errors ?? []
        })

        // Only notify if we haven't already notified about a parse error
        if (!parseErrorNotifiedRef.current) {
          addNotification(errorMsg, 'error')
          parseErrorNotifiedRef.current = true
        }

        // Clear visualization on error
        setVisualizationData({ nodes: [], edges: [] })
        editorRef.current?.clearHighlight?.()

        // Reset awaiting regen flag on parse failure (preserve rearrangement state)
        awaitingRegenRef.current = false

        // Parsing complete (even with error)
        setIsParsing(false)
      }
    }, 250)
  }

  // Load saved code and layout on mount
  useEffect(() => {
    const savedCode = loadCode()
    if (savedCode) {
      setCode(savedCode)
      handleCodeChange(savedCode)
    }

    const layout = loadLayout()
    if (layout) {
      setSavedLayout(layout)
    }
  }, []) // Empty dependency array - only run on mount

  // Auto-save code when it changes (debounced)
  useEffect(() => {
    if (!code) return

    const saveTimer = setTimeout(() => {
      saveCode(code)
    }, 1000)

    return () => clearTimeout(saveTimer)
  }, [code])

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [])

  return (
    <div className="app-container">
      <Header
        mode={mode}
        onModeToggle={handleModeToggle}
        hasChanges={hasUnsavedChanges}
        onApplyChanges={handleApplyRearrangement}
        onSearchClick={() => setSearchPanelOpen(true)}
        onExportClick={() => downloadCode(code)}
        onExportPNG={() => {
          if (reactFlowInstanceRef.current && rfWrapperRef.current) {
            exportAsPNG(reactFlowInstanceRef.current, rfWrapperRef.current)
              .then(() => addNotification('Visualization exported as PNG', 'success'))
              .catch(() => addNotification('PNG export failed', 'error'))
          }
        }}
        onExportSVG={() => {
          if (reactFlowInstanceRef.current && rfWrapperRef.current) {
            exportAsSVG(reactFlowInstanceRef.current, rfWrapperRef.current)
              .then(() => addNotification('Visualization exported as SVG', 'success'))
              .catch(() => addNotification('SVG export failed', 'error'))
          }
        }}
        onHelpClick={() => setHelpModalOpen(true)}
      />
      <ResizableSplitPane
        leftPanel={
          <EditorPanel
            ref={editorRef}
            mode={mode}
            code={code}
            onCodeChange={handleCodeChange}
            parseError={parseError}
          />
        }
        rightPanel={
          <CanvasPanel
            mode={mode}
            visualizationData={visualizationData}
            onNodeClick={handleNodeClick}
            onNodesChange={handleNodesChange}
            onNodesPersist={handleNodesPersist}
            onReactFlowInit={handleReactFlowInit}
            onWrapperMount={handleWrapperMount}
            savedLayout={savedLayout}
            isParsing={isParsing}
          />
        }
        defaultLeftWidth={50}
      />
      <SearchPanel
        visualizationData={visualizationData}
        onNodeSelect={handleNodeSelect}
        isOpen={searchPanelOpen}
        onClose={() => setSearchPanelOpen(false)}
      />
      <HelpModal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
      />
      <Toast />
    </div>
  )
}

export default App
