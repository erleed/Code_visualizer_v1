import dagre from 'dagre';

// Default node dimensions for layout calculation
const DEFAULT_WIDTH = 260;
const DEFAULT_HEIGHT = 90;

/**
 * Calculates optimal positions for nodes in a graph using the dagre layout algorithm.
 * This function takes React Flow nodes and edges and returns them with calculated positions
 * arranged in a hierarchical layout.
 *
 * @param {Array} nodes - Array of React Flow node objects
 * @param {Array} edges - Array of React Flow edge objects
 * @param {string} direction - Layout direction: 'TB' (top-bottom), 'LR' (left-right), 'BT' (bottom-top), 'RL' (right-left)
 * @returns {Object} Object containing layouted nodes and edges: { nodes: [], edges: [] }
 */
export const getLayoutedElements = (nodes, edges, direction = 'TB') => {
  // Create a new directed graph
  const dagreGraph = new dagre.graphlib.Graph();

  // Set default edge label to empty function (required by dagre)
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  // Configure graph layout settings
  dagreGraph.setGraph({
    rankdir: direction,  // Direction of layout (TB, LR, BT, RL)
    nodesep: 80,         // Horizontal separation between nodes
    ranksep: 100         // Vertical separation between ranks/levels
  });

  // Add all nodes to the dagre graph with their dimensions
  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, {
      width: DEFAULT_WIDTH,   // Node width in pixels
      height: DEFAULT_HEIGHT  // Node height in pixels
    });
  });

  // Add all edges to the dagre graph
  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  // Run the dagre layout algorithm to calculate positions
  dagre.layout(dagreGraph);

  // Map over nodes and update each with calculated position
  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);

    // Calculate position (dagre returns center point, we need top-left)
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - DEFAULT_WIDTH / 2,   // Subtract half of width
        y: nodeWithPosition.y - DEFAULT_HEIGHT / 2   // Subtract half of height
      }
    };
  });

  return {
    nodes: layoutedNodes,
    edges
  };
};