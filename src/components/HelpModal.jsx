import { useEffect } from 'react';

function HelpModal({ isOpen, onClose }) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Help & Documentation</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="modal-body">
          <section className="modal-section">
            <h3>Getting Started</h3>
            <p>
              Paste or type JavaScript code in the left editor panel. The visualization will automatically
              update to show the function call flow and event handler relationships.
            </p>
          </section>

          <section className="modal-section">
            <h3>Visualization Mode</h3>
            <p>View and understand your code structure with color-coded nodes:</p>
            <ul>
              <li><strong style={{color: 'var(--color-primary)'}}>Regular Function</strong> - Standard function declarations and calls</li>
              <li><strong style={{color: 'var(--color-success)'}}>Event Handler</strong> - Functions assigned to *.events.* patterns</li>
              <li><strong style={{color: 'var(--color-danger)'}}>onSubmit</strong> - Special handlers for form submission</li>
            </ul>
          </section>

          <section className="modal-section">
            <h3>Rearrangement Mode</h3>
            <p>
              Switch to Rearrangement Mode to reorganize your code visually. Drag functions to reorder them,
              then click "Apply Rearrangement" to regenerate the code with the new order.
            </p>
          </section>

          <section className="modal-section">
            <h3>Keyboard Shortcuts</h3>
            <table className="shortcuts-table">
              <tbody>
                <tr>
                  <td><kbd>Ctrl+S</kbd></td>
                  <td>Save code to localStorage</td>
                </tr>
                <tr>
                  <td><kbd>Ctrl+F</kbd></td>
                  <td>Open search panel</td>
                </tr>
                <tr>
                  <td><kbd>Ctrl+E</kbd></td>
                  <td>Export code as .js file</td>
                </tr>
                <tr>
                  <td><kbd>Ctrl+Shift+E</kbd></td>
                  <td>Export visualization as PNG</td>
                </tr>
                <tr>
                  <td><kbd>Ctrl+H</kbd></td>
                  <td>Toggle help modal</td>
                </tr>
                <tr>
                  <td><kbd>Ctrl+T</kbd></td>
                  <td>Toggle dark/light theme</td>
                </tr>
                <tr>
                  <td><kbd>Escape</kbd></td>
                  <td>Close modals and panels</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="modal-section">
            <h3>Event Handler Syntax</h3>
            <p>The visualizer recognizes workflow-specific event handler patterns:</p>
            <ul>
              <li><code>object.events.onChange = function() {'{...}'}</code></li>
              <li><code>intForm.onSubmit = function() {'{...}'}</code></li>
            </ul>
            <p>These patterns are highlighted with special colors and badges in the visualization.</p>
          </section>
        </div>
      </div>
    </div>
  );
}

export default HelpModal;
