import { parse } from '@babel/parser'

/**
 * Parse JavaScript code string into an Abstract Syntax Tree (AST)
 * @param {string} codeString - The JavaScript code to parse
 * @returns {Object} The Babel AST object
 * @throws {Error} Throws error with line, column, and errors properties on parse failure
 */
export function parseCode(codeString) {
  try {
    const ast = parse(codeString, {
      sourceType: 'module',
      plugins: [
        'jsx',
        'optionalChaining',
        'nullishCoalescingOperator',
        'classProperties',
        'classPrivateProperties',
        'classPrivateMethods',
        'dynamicImport',
        'objectRestSpread',
        'topLevelAwait',
        'importMeta',
        'numericSeparator'
      ],
      allowReturnOutsideFunction: true,
      errorRecovery: true
    })

    // Check for recoverable errors when errorRecovery is enabled
    const errors = ast.errors || []
    if (errors.length > 0) {
      const firstError = errors[0]
      const error = new Error(firstError.message || 'Parse error')
      error.line = firstError.loc?.line || 0
      error.column = firstError.loc?.column || 0
      error.errors = errors
      throw error
    }

    return ast
  } catch (error) {
    // Extract useful error information from Babel's SyntaxError (hard failures)
    // If error already has our custom properties, rethrow it
    if (error.line !== undefined && error.column !== undefined && error.errors !== undefined) {
      throw error
    }

    // Otherwise, create a new error with the expected structure
    const parseError = new Error(error.message || 'Unknown parse error')
    parseError.line = error.loc?.line || 0
    parseError.column = error.loc?.column || 0
    parseError.errors = [error]
    throw parseError
  }
}
