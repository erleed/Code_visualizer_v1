import { useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import Editor from '@monaco-editor/react'
import { useTheme } from '../contexts/ThemeContext'

const EditorPanel = forwardRef(({ mode, code, onCodeChange, parseError }, ref) => {
  const editorRef = useRef(null)
  const monacoRef = useRef(null)
  const decorationsRef = useRef([])
  const clearTimerRef = useRef(null)
  const { theme } = useTheme()

  // Select Monaco theme based on app theme
  const monacoTheme = theme === 'dark' ? 'vs-dark' : 'vs-light'

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor
    monacoRef.current = monaco

    // Configure Monaco JavaScript language defaults
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false
    })
    monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.ES2020,
      allowNonTsExtensions: true
    })
  }

  // Update Monaco theme when app theme changes
  useEffect(() => {
    if (monacoRef.current && editorRef.current) {
      monacoRef.current.editor.setTheme(monacoTheme)
    }
  }, [monacoTheme])

  const handleEditorChange = (value) => {
    onCodeChange?.(value ?? '')
  }

  // Error markers implementation
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return

    const model = editorRef.current.getModel()
    if (!model) return

    if (parseError) {
      // Build array of errors from parseError.errors if present, otherwise use [parseError]
      const errorArray = parseError.errors && parseError.errors.length > 0
        ? parseError.errors
        : [parseError]

      // Map each error to a Monaco marker
      const markers = errorArray.map(err => {
        const line = err.loc?.line ?? err.line ?? 1
        const column = err.loc?.column ?? err.column ?? 1

        return {
          severity: monacoRef.current.MarkerSeverity.Error,
          message: err.message || 'Parse error',
          startLineNumber: line,
          startColumn: column,
          endLineNumber: line,
          endColumn: column + 1
        }
      })

      // Set all error markers
      monacoRef.current.editor.setModelMarkers(model, 'javascript', markers)
    } else {
      // Clear markers
      monacoRef.current.editor.setModelMarkers(model, 'javascript', [])
    }
  }, [parseError])

  // Expose highlightLines method to parent
  useImperativeHandle(ref, () => ({
    highlightLines: (startLine, endLine) => {
      if (!editorRef.current || !monacoRef.current) return

      // Scroll to the line
      editorRef.current.revealLineInCenter(startLine)

      // Set cursor position
      editorRef.current.setPosition({ lineNumber: startLine, column: 1 })

      // Add decorations for visual highlighting
      const newDecorations = editorRef.current.deltaDecorations(
        decorationsRef.current,
        [
          {
            range: new monacoRef.current.Range(startLine, 1, endLine, 1),
            options: {
              isWholeLine: true,
              className: 'highlighted-code-line'
            }
          }
        ]
      )
      decorationsRef.current = newDecorations

      // Clear any existing timeout
      if (clearTimerRef.current) {
        clearTimeout(clearTimerRef.current)
      }

      // Auto-clear decorations after 3 seconds
      clearTimerRef.current = setTimeout(() => {
        if (editorRef.current) {
          const cleared = editorRef.current.deltaDecorations(decorationsRef.current, [])
          decorationsRef.current = cleared
        }
      }, 3000)
    },
    clearHighlight: () => {
      if (!editorRef.current) return

      // Clear any existing timeout
      if (clearTimerRef.current) {
        clearTimeout(clearTimerRef.current)
        clearTimerRef.current = null
      }

      // Remove decorations
      const cleared = editorRef.current.deltaDecorations(decorationsRef.current, [])
      decorationsRef.current = cleared
    }
  }))

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (clearTimerRef.current) {
        clearTimeout(clearTimerRef.current)
      }
    }
  }, [])

  return (
    <div className="editor-panel">
      <Editor
        height="100%"
        defaultLanguage="javascript"
        theme={monacoTheme}
        value={code}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        options={{
          fontSize: 14,
          lineNumbers: 'on',
          minimap: { enabled: true },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          formatOnPaste: true,
          formatOnType: true
        }}
        loading={
          <div className="monaco-loading">
            Loading Monaco Editor...
          </div>
        }
      />
    </div>
  )
})

EditorPanel.displayName = 'EditorPanel'

export default EditorPanel
