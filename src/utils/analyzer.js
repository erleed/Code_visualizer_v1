import traverse from '@babel/traverse'
import { extractFieldPrefix } from './fieldTypeMapping'

/**
 * Analyze an AST to extract workflow-specific patterns
 * @param {Object} ast - The AST from @babel/parser
 * @returns {Object} Object with nodes and edges arrays
 */
export function analyzeCode(ast) {
  const functionMap = new Map() // Map function names to node objects
  const nodesList = []
  const edgesList = []
  const functionRefs = [] // Store unresolved function references

  try {
    // First pass: Extract all functions and handlers
    traverse(ast, {
      // Extract function declarations
      FunctionDeclaration(path) {
        const node = path.node
        if (node.id && node.id.name) {
          const startLine = node.loc?.start?.line ?? 0
          const endLine = node.loc?.end?.line ?? 0
          const functionNode = {
            id: `func_${node.id.name}_${startLine}`,
            type: 'function',
            name: node.id.name,
            startLine,
            endLine,
            params: node.params.map(p => p.name || p.type)
          }
          functionMap.set(node.id.name, functionNode)
          nodesList.push(functionNode)
        }
      },

      // Extract variable declarations with function expressions
      VariableDeclarator(path) {
        const node = path.node
        if (node.id && node.id.name &&
            (node.init?.type === 'FunctionExpression' ||
             node.init?.type === 'ArrowFunctionExpression')) {
          const startLine = node.loc?.start?.line ?? 0
          const endLine = node.loc?.end?.line ?? 0
          const functionNode = {
            id: `func_${node.id.name}_${startLine}`,
            type: 'function',
            name: node.id.name,
            startLine,
            endLine,
            params: node.init.params.map(p => p.name || p.type)
          }
          functionMap.set(node.id.name, functionNode)
          nodesList.push(functionNode)
        }
      },

      // Extract event handlers and onSubmit patterns
      AssignmentExpression(path) {
        const node = path.node

        // Check for assignment-based function definitions (x = () => {} or x = function(){})
        if (node.left.type === 'Identifier' &&
            (node.right.type === 'FunctionExpression' || node.right.type === 'ArrowFunctionExpression')) {
          const funcName = node.left.name
          const startLine = node.loc?.start?.line ?? 0
          const endLine = node.loc?.end?.line ?? 0
          const functionNode = {
            id: `func_${funcName}_${startLine}`,
            type: 'function',
            name: funcName,
            startLine,
            endLine,
            params: node.right.params.map(p => p.name || p.type)
          }
          functionMap.set(funcName, functionNode)
          nodesList.push(functionNode)
        }

        if (node.left.type === 'MemberExpression') {
          const left = node.left

          // Check for *.events.* pattern
          if (left.object?.type === 'MemberExpression' &&
              left.object.property?.name === 'events') {
            const objectName = getRightmostPropertyName(left.object.object)
            const eventType = left.property?.name

            if (objectName && eventType) {
              const startLine = node.loc?.start?.line ?? 0
              const endLine = node.loc?.end?.line ?? 0
              const fieldTypePrefix = extractFieldPrefix(objectName)
              const eventNode = {
                id: `event_${objectName}_${eventType}_${startLine}`,
                type: 'eventHandler',
                name: `${objectName}.events.${eventType}`,
                objectName,
                eventType,
                fieldTypePrefix,
                startLine,
                endLine
              }

              // Check if RHS is a function reference (Identifier or MemberExpression)
              if (node.right.type === 'Identifier') {
                eventNode.functionRef = node.right.name
                functionRefs.push(eventNode)
              } else if (node.right.type === 'MemberExpression' && node.right.property?.name) {
                eventNode.functionRef = node.right.property.name
                functionRefs.push(eventNode)
              }

              nodesList.push(eventNode)
            }
          }

          // Check for intForm.onSubmit pattern (only for intForm or objects ending with Form)
          if (left.object?.name && left.property?.name === 'onSubmit') {
            const objectName = left.object.name
            // Only match intForm or objects ending with Form
            if (objectName === 'intForm' || /Form$/.test(objectName)) {
              const startLine = node.loc?.start?.line ?? 0
              const endLine = node.loc?.end?.line ?? 0
              const submitNode = {
                id: `submit_${objectName}_${startLine}`,
                type: 'onSubmit',
                name: `${objectName}.onSubmit`,
                objectName,
                startLine,
                endLine
              }

              // Check if RHS is a function reference (Identifier or MemberExpression)
              if (node.right.type === 'Identifier') {
                submitNode.functionRef = node.right.name
                functionRefs.push(submitNode)
              } else if (node.right.type === 'MemberExpression' && node.right.property?.name) {
                submitNode.functionRef = node.right.property.name
                functionRefs.push(submitNode)
              }

              nodesList.push(submitNode)
            }
          }
        }
      }
    })

    // Second pass: Extract call relationships
    traverse(ast, {
      CallExpression(path) {
        const node = path.node
        const calleeName = getCalleeName(node.callee)

        if (calleeName) {
          // Find the parent function that contains this call
          let parentFunction = null
          let currentPath = path

          while (currentPath && !parentFunction) {
            currentPath = currentPath.parentPath

            if (currentPath?.isFunctionDeclaration() ||
                currentPath?.isFunctionExpression() ||
                currentPath?.isArrowFunctionExpression()) {

              // Get the function name
              const funcNode = currentPath.node
              let funcName = null

              if (funcNode.id?.name) {
                funcName = funcNode.id.name
              } else if (currentPath.parent?.type === 'VariableDeclarator') {
                funcName = currentPath.parent.id?.name
              }

              if (funcName) {
                parentFunction = functionMap.get(funcName)
                // Only break if we found a parent function
                if (parentFunction) {
                  break
                }
              }
              // Don't break for unnamed functions - continue to check for event handlers
            }

            // Check if inside event handler or onSubmit
            if (currentPath?.isAssignmentExpression()) {
              const assignNode = currentPath.node
              if (assignNode.left.type === 'MemberExpression') {
                const left = assignNode.left

                // Check for *.events.* pattern
                if (left.object?.type === 'MemberExpression' &&
                    left.object.property?.name === 'events') {
                  const objectName = getRightmostPropertyName(left.object.object)
                  const eventType = left.property?.name
                  parentFunction = nodesList.find(n =>
                    n.type === 'eventHandler' &&
                    n.objectName === objectName &&
                    n.eventType === eventType
                  )
                  break
                }

                // Check for onSubmit
                if (left.object?.name && left.property?.name === 'onSubmit') {
                  const objectName = left.object.name
                  parentFunction = nodesList.find(n =>
                    n.type === 'onSubmit' &&
                    n.objectName === objectName
                  )
                  break
                }
              }
            }
          }

          // If we found a parent function and the callee exists in our function map
          if (parentFunction && functionMap.has(calleeName)) {
            const targetFunction = functionMap.get(calleeName)
            const edgeId = `edge_${parentFunction.id}_${targetFunction.id}`

            // Avoid duplicate edges
            if (!edgesList.find(e => e.id === edgeId)) {
              edgesList.push({
                id: edgeId,
                source: parentFunction.id,
                target: targetFunction.id,
                type: 'call'
              })
            }
          }
        }
      }
    })

    // Third pass: Resolve function references
    functionRefs.forEach(node => {
      if (node.functionRef && functionMap.has(node.functionRef)) {
        const targetFunction = functionMap.get(node.functionRef)
        const edgeId = `edge_${node.id}_${targetFunction.id}`

        if (!edgesList.find(e => e.id === edgeId)) {
          edgesList.push({
            id: edgeId,
            source: node.id,
            target: targetFunction.id,
            type: 'reference'
          })
        }
      }
    })

    return {
      nodes: nodesList,
      edges: edgesList
    }
  } catch (error) {
    console.error('Error analyzing code:', error)
    return {
      nodes: nodesList,
      edges: edgesList
    }
  }
}

/**
 * Helper function to extract object name from MemberExpression
 * @param {Object} node - AST node
 * @returns {string|null} Object name or null
 */
function getObjectName(node) {
  if (!node) return null

  if (node.type === 'Identifier') {
    return node.name
  }

  if (node.type === 'ThisExpression') {
    return 'this'
  }

  if (node.type === 'MemberExpression') {
    return getObjectName(node.object)
  }

  return null
}

/**
 * Helper function to extract the rightmost property name from MemberExpression
 * Used for namespaced event handlers (e.g., ns.stxtFirstName.events.onChange)
 * @param {Object} node - AST node
 * @returns {string|null} Rightmost property name or null
 */
function getRightmostPropertyName(node) {
  if (!node) return null

  if (node.type === 'Identifier') {
    return node.name
  }

  if (node.type === 'MemberExpression' && !node.computed && node.property?.type === 'Identifier') {
    return node.property.name
  }

  if (node.type === 'MemberExpression') {
    return getRightmostPropertyName(node.object)
  }

  return null
}

/**
 * Helper function to extract callee name from CallExpression
 * @param {Object} callee - Callee node from CallExpression
 * @returns {string|null} Callee name or null
 */
function getCalleeName(callee) {
  if (!callee) return null

  if (callee.type === 'Identifier') {
    return callee.name
  }

  // Handle simple member calls like obj.save() or this.render()
  if (callee.type === 'MemberExpression' && !callee.computed && callee.property?.type === 'Identifier') {
    return callee.property.name
  }

  // Return null for computed members like obj[expr]()
  if (callee.type === 'MemberExpression') {
    return null
  }

  return null
}
