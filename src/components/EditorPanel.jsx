function EditorPanel({ mode }) {
  return (
    <div className="editor-panel">
      <div className="panel-placeholder">
        <div className="placeholder-icon">📝</div>
        <h2>Monaco Editor</h2>
        <p>Monaco Editor will be integrated here</p>
        <p className="placeholder-hint">
          Professional code editing with syntax highlighting and IntelliSense
        </p>
      </div>
    </div>
  )
}

export default EditorPanel
