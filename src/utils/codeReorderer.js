import * as t from '@babel/types';
import { cloneNode } from '@babel/types';

/**
 * Checks if a statement is fixed (should not be reordered)
 * Fixed statements: imports, exports, directives, TypeScript nodes
 */
function isFixedStatement(statement) {
  return (
    t.isImportDeclaration(statement) ||
    t.isExportNamedDeclaration(statement) ||
    t.isExportDefaultDeclaration(statement) ||
    t.isExportAllDeclaration(statement) ||
    t.isDirective(statement) ||
    t.isTSModuleDeclaration(statement) ||
    t.isTSInterfaceDeclaration(statement) ||
    t.isTSTypeAliasDeclaration(statement) ||
    t.isTSEnumDeclaration(statement)
  );
}

/**
 * Checks if a statement is reorderable
 * Currently only FunctionDeclaration is reorderable
 */
function isReorderableStatement(statement) {
  return t.isFunctionDeclaration(statement);
}

/**
 * Extracts reorderable statements from AST body
 */
function extractReorderableStatements(body) {
  return body.filter(statement => isReorderableStatement(statement));
}

/**
 * Reorders AST statements based on visual node positions
 * @param {Object} ast - The original AST
 * @param {Array} nodes - React Flow nodes with updated positions
 * @returns {Object} New AST with reordered statements
 */
export function reorderCodeByNodePositions(ast, nodes) {
  if (!ast || !nodes) {
    throw new Error('Missing required parameters for code reordering');
  }

  // Sort nodes by Y-position (top to bottom)
  const sortedNodes = sortNodesByPosition(nodes);

  // Extract only reorderable statements
  const reorderableStatements = extractReorderableStatements(ast.program.body);

  // Map nodes to their corresponding reorderable statements
  const nodeToStatementMap = mapNodesToStatements(sortedNodes, reorderableStatements);

  // Build reordered list of reorderable statements
  const reorderedStatements = buildReorderedStatements(
    reorderableStatements,
    sortedNodes,
    nodeToStatementMap
  );

  // Build new AST with reordered statements
  return buildReorderedAST(ast, reorderedStatements);
}

/**
 * Sorts nodes by Y-coordinate (ascending - top to bottom)
 * @param {Array} nodes - React Flow nodes
 * @returns {Array} Sorted nodes
 */
export function sortNodesByPosition(nodes) {
  return [...nodes].sort((a, b) => {
    const posA = a.position?.y ?? 0;
    const posB = b.position?.y ?? 0;
    return posA - posB;
  });
}

/**
 * Maps nodes to their corresponding AST statements using line numbers
 * @param {Array} nodes - React Flow nodes
 * @param {Array} statements - AST statements to map to
 * @returns {Map} Map of node IDs to AST statements
 */
export function mapNodesToStatements(nodes, statements) {
  const nodeToStatementMap = new Map();

  nodes.forEach(node => {
    const originalData = node.data?.originalData;
    if (!originalData) return;

    const { startLine, endLine } = originalData;
    if (startLine === undefined || endLine === undefined) return;

    // Find the statement(s) that correspond to this line range
    const matchingStatement = findStatementByLineRange(statements, startLine, endLine);

    if (matchingStatement) {
      nodeToStatementMap.set(node.id, matchingStatement);
    }
  });

  return nodeToStatementMap;
}

/**
 * Builds reordered list of reorderable statements
 * @param {Array} reorderableStatements - Original reorderable statements
 * @param {Array} sortedNodes - Nodes sorted by position
 * @param {Map} nodeToStatementMap - Map of node IDs to statements
 * @returns {Array} Reordered statements
 */
function buildReorderedStatements(reorderableStatements, sortedNodes, nodeToStatementMap) {
  // Create a set of statements that are mapped from nodes
  const mappedStatements = new Set();
  const nodeToStatementArray = [];

  sortedNodes.forEach(node => {
    const statement = nodeToStatementMap.get(node.id);
    if (statement) {
      mappedStatements.add(statement);
      nodeToStatementArray.push(statement);
    }
  });

  // Get unmapped statements (those not in the visualization or not dragged)
  const unmappedStatements = reorderableStatements.filter(
    statement => !mappedStatements.has(statement)
  );

  // Combine: mapped statements in new order, then unmapped in original order
  return [...nodeToStatementArray, ...unmappedStatements];
}

/**
 * Finds an AST statement by its line range using overlap detection
 * Selects the statement with maximum overlapping lines when multiple candidates exist
 * @param {Array} statements - Array of AST statements
 * @param {number} startLine - Start line number
 * @param {number} endLine - End line number
 * @returns {Object|null} Matching AST statement or null
 */
function findStatementByLineRange(statements, startLine, endLine) {
  let bestMatch = null;
  let maxOverlap = 0;

  for (const statement of statements) {
    if (!statement.loc) continue;

    const stmtStart = statement.loc.start.line;
    const stmtEnd = statement.loc.end.line;

    // Check if ranges overlap
    if (stmtStart <= endLine && stmtEnd >= startLine) {
      // Calculate overlap
      const overlapStart = Math.max(stmtStart, startLine);
      const overlapEnd = Math.min(stmtEnd, endLine);
      const overlap = overlapEnd - overlapStart + 1;

      // Update best match if this has more overlap
      if (overlap > maxOverlap) {
        maxOverlap = overlap;
        bestMatch = statement;
      }
    }
  }

  return bestMatch;
}

/**
 * Builds a new AST with reordered statements
 * Preserves fixed statements (imports, exports, directives) in their original positions
 * Uses Babel's cloneNode to preserve metadata and comments
 * @param {Object} originalAST - Original AST
 * @param {Array} reorderedStatements - Reorderable statements in new order
 * @returns {Object} New AST
 */
export function buildReorderedAST(originalAST, reorderedStatements) {
  // Clone reordered statements using Babel's cloneNode (deep clone)
  const clonedReordered = reorderedStatements.map(s => cloneNode(s, /* deep */ true));

  const newBody = [];
  let reorderableInserted = false;

  // Iterate through original body
  for (const statement of originalAST.program.body) {
    if (isFixedStatement(statement)) {
      // Keep fixed statements in their original positions
      newBody.push(cloneNode(statement, /* deep */ true));
    } else if (isReorderableStatement(statement)) {
      // Insert all reordered statements at the position of the first reorderable statement
      if (!reorderableInserted) {
        newBody.push(...clonedReordered);
        reorderableInserted = true;
      }
      // Skip subsequent reorderable statements (they're already in reorderedStatements)
    } else {
      // Keep other statements (non-fixed, non-reorderable) in their original positions
      newBody.push(cloneNode(statement, /* deep */ true));
    }
  }

  // Construct new AST with structural copies (preserves metadata)
  const newAST = {
    ...originalAST,
    program: {
      ...originalAST.program,
      body: newBody
    }
  };

  return newAST;
}
