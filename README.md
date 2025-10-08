# Code Visualizer - Workflow JavaScript Analyzer

A powerful tool for visualizing and rearranging workflow JavaScript code. This application provides an interactive interface for analyzing JavaScript code structure, detecting event handlers and function calls, and enabling visual code reorganization.

## Features

### Core Features
- **Code Visualization**: Interactive visual representation of JavaScript code structure using React Flow
- **Event Handler Detection**: Automatically identifies and highlights event handlers (including custom workflow patterns like `*.events.*`)
- **Function Call Flow**: Visualizes function call relationships and dependencies
- **Rearrangement Mode**: Drag-and-drop interface for reorganizing code structure and regenerating code
- **Custom Workflow Support**: Built-in support for workflow-specific patterns:
  - Event handler patterns (`*.events.*`)
  - Form submission handlers (`intForm.onSubmit`)
  - Custom function call chains
- **Monaco Editor Integration**: Professional code editing experience with syntax highlighting and IntelliSense
- **AST-based Analysis**: Powered by Babel Parser for accurate JavaScript parsing and analysis

### UX Enhancements
- **Dark/Light Theme**: Toggle between dark and light themes with persistent preference storage
- **Toast Notifications**: Real-time feedback for user actions (save, export, errors)
- **Search & Filter**: Quick search panel to find functions and event handlers
- **Export Options**:
  - Download code as `.js` file
  - Export visualization as PNG
  - Export visualization as SVG
- **Keyboard Shortcuts**: Comprehensive keyboard shortcuts for all major actions
- **Auto-save**: Automatic code persistence with debounced localStorage saves
- **Error Boundaries**: Graceful error handling with recovery options
- **Help Documentation**: Built-in help modal with usage instructions and shortcuts
- **Code Highlighting**: Click nodes to highlight corresponding code in editor
- **Layout Persistence**: Automatic saving and restoration of node positions

## Tech Stack

- **React 18**: Modern React with hooks and concurrent features
- **Vite**: Fast build tool and development server
- **Monaco Editor**: VS Code's editor for code editing
- **React Flow**: Node-based visualization library for the interactive canvas
- **Babel Parser**: JavaScript parser for generating and traversing AST (Abstract Syntax Tree)

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm, yarn, or pnpm package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Code_Visualizer
```

2. Install dependencies:
```bash
npm install
```

### Development

Start the development server:
```bash
npm run dev
```

The application will open automatically at `http://localhost:3000` with hot module replacement enabled.

## Usage Guide

### Visualization Mode

1. **Enter/Paste Code**: Type or paste JavaScript code into the left editor panel
2. **Auto-visualization**: The visualization canvas on the right will automatically update as you type (debounced by 250ms)
3. **View Functions**: Functions are displayed as nodes with different colors based on type:
   - **Blue**: Regular functions
   - **Purple**: Event handlers
   - **Orange**: Form submission handlers (e.g., `onSubmit`)
4. **Click Nodes**: Click any node in the visualization to highlight the corresponding code in the editor
5. **Search**: Use the search panel (🔍 or Ctrl+F) to quickly find specific functions or handlers
6. **Zoom & Pan**: Use mouse wheel to zoom, click and drag background to pan
7. **MiniMap**: Use the minimap in the bottom-right corner for navigation

### Rearrangement Mode

1. **Toggle Mode**: Click the mode toggle button in the header to switch to Rearrangement Mode (🔧)
2. **Drag Nodes**: Click and drag nodes to rearrange their positions
3. **Visual Feedback**: Nodes will show an "Unsaved Changes" indicator when positions are modified
4. **Apply Changes**: Click "Apply Rearrangement" to regenerate code based on the new node positions
5. **Code Regeneration**: The code in the editor will be automatically reordered to match the visual layout
6. **Return to Visualization**: Switch back to Visualization Mode to continue editing

### Theme Switching

- Click the theme toggle button (🌙/☀️) in the header or press Ctrl+T
- Theme preference is automatically saved and persists across sessions

### Export Options

- **Download Code**: Click the export button (💾) or press Ctrl+E to download current code as a `.js` file
- **Export as PNG**: Press Ctrl+Shift+E to export the visualization as a PNG image
- **Export as SVG**: Use the export dropdown menu to export as SVG

### Production Build

Create an optimized production build:
```bash
npm run build
```

The build output will be in the `dist/` directory.

#### Source Maps

By default, production builds do not include source maps. To enable source maps for debugging production builds, set the `VITE_SOURCEMAP` environment variable:

```bash
# Enable source maps in production build
VITE_SOURCEMAP=true npm run build

# On Windows (PowerShell)
$env:VITE_SOURCEMAP="true"; npm run build

# On Windows (CMD)
set VITE_SOURCEMAP=true && npm run build
```

### Preview Production Build

Preview the production build locally:
```bash
npm run preview
```

## Project Structure

```
Code_Visualizer/
├── src/
│   ├── components/     # React components
│   │   ├── CanvasPanel.jsx          # React Flow visualization canvas
│   │   ├── EditorPanel.jsx          # Monaco editor panel
│   │   ├── ErrorBoundary.jsx        # Error boundary component
│   │   ├── Header.jsx               # Application header with controls
│   │   ├── HelpModal.jsx            # Help documentation modal
│   │   ├── ResizableSplitPane.jsx   # Split pane layout
│   │   ├── SearchPanel.jsx          # Search and filter panel
│   │   ├── Toast.jsx                # Toast notification component
│   │   └── nodes/                   # Custom React Flow node types
│   ├── contexts/       # React Context providers
│   │   ├── NotificationContext.jsx  # Toast notification state
│   │   └── ThemeContext.jsx         # Theme state management
│   ├── hooks/          # Custom React hooks
│   │   └── useKeyboardShortcuts.js  # Keyboard shortcut handling
│   ├── utils/          # Utility functions
│   │   ├── analyzer.js              # AST analysis and graph generation
│   │   ├── codeGenerator.js         # Code generation from AST
│   │   ├── codeReorderer.js         # Code reordering by node positions
│   │   ├── exportUtils.js           # Export functionality
│   │   ├── parser.js                # Babel parser utilities
│   │   └── storage.js               # localStorage utilities
│   ├── styles/         # CSS files
│   │   └── index.css                # Global styles and themes
│   ├── App.jsx         # Root application component
│   └── main.jsx        # Application entry point
├── public/             # Static assets
├── index.html          # HTML entry point
├── vite.config.js      # Vite configuration
├── package.json        # Project dependencies and scripts
└── README.md           # Project documentation
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| **Ctrl+S** | Save code to localStorage |
| **Ctrl+F** | Toggle search panel |
| **Ctrl+E** | Download code as .js file |
| **Ctrl+Shift+E** | Export visualization as PNG |
| **Ctrl+T** | Toggle dark/light theme |
| **Ctrl+H** | Toggle help modal |
| **Escape** | Close open panels/modals |

*Note: On macOS, use Cmd instead of Ctrl*

## Event Handler Syntax

The Code Visualizer has built-in support for detecting custom workflow-specific event handler patterns:

### Standard Event Handlers
```javascript
// DOM event handlers
element.addEventListener('click', handleClick)
button.onclick = handleSubmit

// React-style event handlers
<button onClick={handleClick}>Click Me</button>
```

### Workflow-Specific Patterns

**Event Handler Pattern (`*.events.*`)**
```javascript
// Detects patterns like: object.events.eventName
myWorkflow.events.onComplete = function() { ... }
app.events.onLoad = () => { ... }
```

**Form Submission Handlers**
```javascript
// Detects onSubmit patterns
intForm.onSubmit = function() { ... }
myForm.onSubmit = async () => { ... }
```

**Custom Function Chains**
```javascript
// Visualizes function call relationships
function processData() {
  validateInput()
  transformData()
  saveResults()
}
```

These patterns are automatically detected during AST analysis and rendered with distinct visual styling (purple nodes for event handlers, orange for form submissions).

## Development

### Code Quality

Run ESLint to check code quality:
```bash
npm run lint
```

### Code Formatting

This project uses ESLint for code quality. Key rules:
- React components don't require `React` import (React 18)
- PropTypes validation is set to warning level
- Unused variables trigger warnings

## Features Roadmap

### Phase 1: Project Setup ✅
- [x] Project initialization with Vite
- [x] React 18 setup with modern tooling
- [x] ESLint configuration

### Phase 2: Core Visualization ✅
- [x] Split-view layout (Editor + Canvas)
- [x] Monaco Editor integration
- [x] Babel AST parser utilities
- [x] React Flow visualization
- [x] Event handler detection
- [x] Function call flow analysis
- [x] Custom node types for different function types
- [x] Drag-and-drop rearrangement
- [x] Code regeneration from visual layout
- [x] AST-based code reordering

### Phase 3: UX Enhancements ✅
- [x] Dark/light theme toggle
- [x] Toast notification system
- [x] Search and filter functionality
- [x] Export features (code, PNG, SVG)
- [x] Keyboard shortcuts
- [x] Auto-save with localStorage
- [x] Error boundaries
- [x] Help documentation modal
- [x] Code-to-node highlighting
- [x] Layout persistence

## License

MIT License

Copyright (c) 2025

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
