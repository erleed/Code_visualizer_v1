# Code Visualizer - Workflow JavaScript Analyzer

A powerful tool for visualizing and rearranging workflow JavaScript code. This application provides an interactive interface for analyzing JavaScript code structure, detecting event handlers and function calls, and enabling visual code reorganization.

## Features

- **Code Visualization**: Interactive visual representation of JavaScript code structure using React Flow
- **Event Handler Detection**: Automatically identifies and highlights event handlers (including custom workflow patterns like `*.events.*`)
- **Function Call Flow**: Visualizes function call relationships and dependencies
- **Rearrangement Mode**: Drag-and-drop interface for reorganizing code structure
- **Custom Workflow Support**: Built-in support for workflow-specific patterns:
  - Event handler patterns (`*.events.*`)
  - Form submission handlers (`intForm.onSubmit`)
  - Custom function call chains
- **Monaco Editor Integration**: Professional code editing experience with syntax highlighting and IntelliSense
- **AST-based Analysis**: Powered by Babel Parser for accurate JavaScript parsing and analysis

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
│   ├── components/     # React components (EditorPanel, CanvasPanel, custom nodes)
│   ├── utils/          # Utility functions (parser, analyzer, code generation)
│   ├── hooks/          # Custom React hooks (state management, parsing hooks)
│   ├── styles/         # CSS files and styling modules
│   ├── App.jsx         # Root application component
│   └── main.jsx        # Application entry point
├── public/             # Static assets
├── index.html          # HTML entry point
├── vite.config.js      # Vite configuration
├── package.json        # Project dependencies and scripts
└── README.md           # Project documentation
```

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

- [x] Project setup and initialization
- [ ] Split-view layout (Editor + Canvas)
- [ ] Monaco Editor integration
- [ ] Babel AST parser utilities
- [ ] React Flow visualization
- [ ] Event handler detection
- [ ] Function call flow analysis
- [ ] Drag-and-drop rearrangement
- [ ] Code regeneration from visual layout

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
