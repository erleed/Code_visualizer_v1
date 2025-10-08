/**
 * Transforms analyzer output data into React Flow compatible format.
 *
 * @module reactFlowTransformer
 */

import { MarkerType } from 'reactflow'

/**
 * Maps analyzer node types to React Flow custom node types.
 *
 * @param {string} analyzerType - The node type from analyzer ('function', 'eventHandler', 'onSubmit')
 * @returns {string} The React Flow node type
 */
function getNodeType(analyzerType) {
  switch (analyzerType) {
    case 'function':
      return 'regularFunction';
    case 'eventHandler':
      return 'eventHandler';
    case 'onSubmit':
      return 'onSubmit';
    default:
      return 'default';
  }
}

/**
 * Creates a formatted label for a node based on its type and properties.
 *
 * @param {Object} node - The analyzer node object
 * @param {string} node.type - The type of node ('function', 'eventHandler', 'onSubmit')
 * @param {string} node.name - The name of the function or field
 * @param {Array<string>} [node.params] - Function parameters (for function nodes)
 * @param {string} [node.objectName] - Object name (for eventHandler and onSubmit nodes)
 * @param {string} [node.eventType] - Event type (for eventHandler and onSubmit nodes)
 * @returns {string} Formatted label for the node
 */
function createNodeLabel(node) {
  const { type, name, params, objectName, eventType } = node;

  switch (type) {
    case 'function':
      // Format: "myFunction(a, b)" or "myFunction()"
      const paramsList = params && params.length > 0 ? params.join(', ') : '';
      return `${name}(${paramsList})`;

    case 'eventHandler':
      // Format: "objectName\neventType" (e.g., "myField\nonChange")
      return `${objectName || 'Unknown'}\n${eventType || 'onChange'}`;

    case 'onSubmit':
      // Format: "objectName\nonSubmit" (e.g., "intForm\nonSubmit")
      return `${objectName || 'Unknown'}\nonSubmit`;

    default:
      // Fallback to just the name
      return name || 'Unknown';
  }
}

/**
 * Transforms analyzer output into React Flow format.
 * Converts nodes and edges from the analyzer into the structure expected by React Flow,
 * including proper positioning placeholders and styling configurations.
 * 
 * @param {Object} analyzerData - The output from analyzer.js
 * @param {Array<Object>} analyzerData.nodes - Array of analyzer node objects
 * @param {Array<Object>} analyzerData.edges - Array of analyzer edge objects
 * @returns {Object} Object containing nodes and edges in React Flow format
 * @returns {Array<Object>} return.nodes - React Flow nodes with id, type, position, and data
 * @returns {Array<Object>} return.edges - React Flow edges with id, source, target, and styling
 */
export function transformToReactFlow(analyzerData) {
  // Handle null or undefined input
  if (!analyzerData) {
    return { nodes: [], edges: [] };
  }

  const { nodes = [], edges = [] } = analyzerData;

  // Transform nodes to React Flow format
  const reactFlowNodes = nodes.map((node) => ({
    id: node.id,
    type: getNodeType(node.type), // Map analyzer type to custom React Flow node type
    position: { x: 0, y: 0 }, // Will be set by layout algorithm
    data: {
      label: createNodeLabel(node),
      nodeType: node.type, // 'function', 'eventHandler', 'onSubmit'
      originalData: node // Store original analyzer data for reference
    }
  }));

  // Build set of valid node IDs for edge filtering
  const nodeIds = new Set(reactFlowNodes.map(n => n.id));

  // Transform edges to React Flow format, filtering out edges with missing endpoints
  const reactFlowEdges = (edges || [])
    .filter(e => nodeIds.has(e.source) && nodeIds.has(e.target))
    .map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: 'smoothstep',
      animated: edge.type === 'call',
      style: { stroke: '#888', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#888' },
    }));

  return {
    nodes: reactFlowNodes,
    edges: reactFlowEdges
  };
}