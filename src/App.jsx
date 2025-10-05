import { useState } from 'react'
import Header from './components/Header'
import EditorPanel from './components/EditorPanel'
import CanvasPanel from './components/CanvasPanel'
import ResizableSplitPane from './components/ResizableSplitPane'

function App() {
  // Mode state: "visualization" or "rearrangement"
  // This will be used to control behavior in future phases
  const [mode, setMode] = useState('visualization')

  const handleModeToggle = () => {
    setMode(prevMode => prevMode === 'visualization' ? 'rearrangement' : 'visualization')
  }

  return (
    <div className="app-container">
      <Header mode={mode} onModeToggle={handleModeToggle} />
      <ResizableSplitPane
        leftPanel={<EditorPanel mode={mode} />}
        rightPanel={<CanvasPanel mode={mode} />}
        defaultLeftWidth={50}
      />
    </div>
  )
}

export default App
