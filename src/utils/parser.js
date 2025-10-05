import { parse } from '@babel/parser'

/**
 * Parse JavaScript code string into an Abstract Syntax Tree (AST)
 * @param {string} codeString - The JavaScript code to parse
 * @returns {Object} Result object with success flag and either ast or error.
 *   On success: { success: true, ast }
 *   On failure: { success: false, error: { message, line, column, errors } }
 *   where errors is an array of all recoverable errors from Babel.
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
      return {
        success: false,
        error: {
          message: firstError.message || 'Parse error',
          line: firstError.loc?.line || 0,
          column: firstError.loc?.column || 0,
          errors: errors
        }
      }
    }

    return {
      success: true,
      ast
    }
  } catch (error) {
    // Extract useful error information from Babel's SyntaxError (hard failures)
    return {
      success: false,
      error: {
        message: error.message || 'Unknown parse error',
        line: error.loc?.line || 0,
        column: error.loc?.column || 0,
        errors: [error]
      }
    }
  }
}
