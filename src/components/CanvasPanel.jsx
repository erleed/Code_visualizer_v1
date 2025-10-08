import { useMemo, useCallback, useEffect, useRef } from 'react'
import ReactFlow, { Background, Controls, MiniMap, useNodesState, useEdgesState, applyNodeChanges } from 'reactflow'
import 'reactflow/dist/style.css'
import { transformToReactFlow } from '../utils/reactFlowTransformer'
import { getLayoutedElements } from '../utils/layoutUtils'
import { RegularFunctionNode, EventHandlerNode, OnSubmitNode } from './nodes'

function CanvasPanel({ mode, visualizationData, onNodeClick, onNodesChange, onNodesPersist, onReactFlowInit, onWrapperMount, savedLayout, isParsing }) {
  // Ref for the wrapper div
  const wrapperRef = useRef(null)
  // Register custom node types
  const nodeTypes = useMemo(() => ({
    regularFunction: RegularFunctionNode,
    eventHandler: EventHandlerNode,
    onSubmit: OnSubmitNode
  }), []);

  // Handle node clicks to highlight code
  const handleNodeClick = useCallback((event, node) => {
    if (onNodeClick) {
      onNodeClick(event, node)
    }
  }, [onNodeClick])

  // Use state hooks for nodes and edges
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState([])
  const [edges, setEdges] = useEdgesState([])

  // Transform analyzer data to React Flow format and apply layout
  useEffect(() => {
    // Check if we have valid visualization data
    if (!visualizationData || !visualizationData.nodes || visualizationData.nodes.length === 0) {
      setNodes([])
      setEdges([])
      return
    }

    // Transform analyzer output to React Flow format
    const reactFlowData = transformToReactFlow(visualizationData)

    // Apply dagre layout algorithm for hierarchical positioning
    const layoutedData = getLayoutedElements(reactFlowData.nodes, reactFlowData.edges, 'TB')

    // Merge saved positions if available
    let finalNodes = layoutedData.nodes
    if (savedLayout && Array.isArray(savedLayout)) {
      const layoutMap = new Map(savedLayout.map(n => [n.id, n.position]))
      finalNodes = layoutedData.nodes.map(node => {
        const savedPosition = layoutMap.get(node.id)
        return savedPosition ? { ...node, position: savedPosition } : node
      })
    }

    setNodes(finalNodes)
    setEdges(layoutedData.edges)
  }, [visualizationData, savedLayout, setNodes, setEdges])

  // Handle node changes and propagate position changes to parent
  const handleNodesChange = useCallback((changes) => {
    setNodes(prev => {
      const next = applyNodeChanges(changes, prev)
      if (onNodesChange && mode === 'rearrangement') {
        const ended = changes.some(c => c.type === 'position' && c.dragging === false)
        if (ended) onNodesChange(next)
      }
      if (onNodesPersist) {
        const ended = changes.some(c => c.type === 'position' && c.dragging === false)
        if (ended) onNodesPersist(next)
      }
      return next
    })
  }, [onNodesChange, onNodesPersist, mode, setNodes])

  // Call onWrapperMount when wrapper ref is set
  useEffect(() => {
    if (wrapperRef.current && onWrapperMount) {
      onWrapperMount(wrapperRef.current)
    }
  }, [onWrapperMount])

  // Show loading state if parsing
  if (isParsing && nodes.length === 0) {
    return (
      <div className="canvas-panel">
        <div className="canvas-empty-state">
          <div className="canvas-loading-spinner">⏳</div>
          <h3>Analyzing Code...</h3>
          <p>Parsing and generating visualization</p>
        </div>
      </div>
    )
  }

  // Show empty state if no nodes
  if (nodes.length === 0) {
    return (
      <div className="canvas-panel">
        <div className="canvas-empty-state">
          <div className="canvas-empty-state-icon">📊</div>
          <h3>No Visualization Yet</h3>
          <p>Paste code in the editor to visualize function calls and event handlers</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`canvas-panel ${mode === 'rearrangement' ? 'rearrangement-mode' : ''}`} ref={wrapperRef}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={handleNodeClick}
        onNodesChange={handleNodesChange}
        onInit={onReactFlowInit}
        fitView={true}
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        nodesDraggable={mode === 'rearrangement'}
        nodesConnectable={false}
        elementsSelectable={true}
      >
        <Background variant="dots" gap={12} size={1} />
        <Controls />
        <MiniMap nodeStrokeWidth={3} zoomable pannable />
      </ReactFlow>
    </div>
  )
}

export default CanvasPanel
