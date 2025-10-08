import { getRectOfNodes, getTransformForBounds } from 'reactflow';
import { toPng, toSvg } from 'html-to-image';

/**
 * Helper function to trigger download of a blob
 * @param {Blob} blob - Blob to download
 * @param {string} filename - Name of the file to download
 */
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Helper function to trigger download from data URL
 * @param {string} dataUrl - Data URL to download
 * @param {string} filename - Name of the file to download
 */
function triggerDownloadFromDataUrl(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Download code as a JavaScript file
 * @param {string} code - Code to download
 * @param {string} filename - Filename (default: 'workflow-code.js')
 */
export function downloadCode(code, filename = 'workflow-code.js') {
  try {
    const blob = new Blob([code], { type: 'text/javascript' });
    triggerDownload(blob, filename);
  } catch (error) {
    console.error('Failed to download code:', error);
    throw new Error('Failed to download code');
  }
}

/**
 * Export React Flow canvas as PNG
 * @param {Object} reactFlowInstance - React Flow instance from onInit
 * @param {HTMLElement} wrapperEl - The DOM element wrapping the ReactFlow component
 * @returns {Promise<void>}
 */
export async function exportAsPNG(reactFlowInstance, wrapperEl) {
  if (!reactFlowInstance) {
    throw new Error('React Flow instance not available');
  }

  if (!wrapperEl) {
    throw new Error('Wrapper element not available');
  }

  try {
    const nodes = reactFlowInstance.getNodes();

    // Calculate bounds of all nodes
    const nodesBounds = getRectOfNodes(nodes);

    // Add padding to the bounds
    const padding = 20;
    const imageWidth = nodesBounds.width + padding * 2;
    const imageHeight = nodesBounds.height + padding * 2;

    // Get transform to align nodes' bounds to (0,0) plus padding
    const transform = getTransformForBounds(
      nodesBounds,
      imageWidth,
      imageHeight,
      0.5, // min zoom
      2    // max zoom
    );

    const dataUrl = await toPng(wrapperEl, {
      backgroundColor: '#ffffff',
      width: imageWidth,
      height: imageHeight,
      style: {
        width: `${imageWidth}px`,
        height: `${imageHeight}px`,
        transform: `translate(${transform[0]}px, ${transform[1]}px) scale(${transform[2]})`,
      },
    });

    triggerDownloadFromDataUrl(dataUrl, 'workflow-visualization.png');
  } catch (error) {
    console.error('Failed to export as PNG:', error);
    throw new Error('Failed to export as PNG');
  }
}

/**
 * Export React Flow canvas as SVG
 * @param {Object} reactFlowInstance - React Flow instance from onInit
 * @param {HTMLElement} wrapperEl - The DOM element wrapping the ReactFlow component
 * @returns {Promise<void>}
 */
export async function exportAsSVG(reactFlowInstance, wrapperEl) {
  if (!reactFlowInstance) {
    throw new Error('React Flow instance not available');
  }

  if (!wrapperEl) {
    throw new Error('Wrapper element not available');
  }

  try {
    const nodes = reactFlowInstance.getNodes();

    // Calculate bounds of all nodes
    const nodesBounds = getRectOfNodes(nodes);

    // Add padding to the bounds
    const padding = 20;
    const imageWidth = nodesBounds.width + padding * 2;
    const imageHeight = nodesBounds.height + padding * 2;

    // Get transform to align nodes' bounds to (0,0) plus padding
    const transform = getTransformForBounds(
      nodesBounds,
      imageWidth,
      imageHeight,
      0.5, // min zoom
      2    // max zoom
    );

    const dataUrl = await toSvg(wrapperEl, {
      backgroundColor: '#ffffff',
      width: imageWidth,
      height: imageHeight,
      style: {
        width: `${imageWidth}px`,
        height: `${imageHeight}px`,
        transform: `translate(${transform[0]}px, ${transform[1]}px) scale(${transform[2]})`,
      },
    });

    triggerDownloadFromDataUrl(dataUrl, 'workflow-visualization.svg');
  } catch (error) {
    console.error('Failed to export as SVG:', error);
    throw new Error('Failed to export as SVG');
  }
}
