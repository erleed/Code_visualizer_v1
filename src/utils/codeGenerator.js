import generate from '@babel/generator';

/**
 * Generates JavaScript code from an AST
 * @param {Object} ast - The AST to generate code from
 * @param {Object} options - Optional generation options
 * @returns {Object} Object with { code, map } properties
 */
export function generateCode(ast, options = {}) {
  try {
    const defaultOptions = {
      retainLines: false,     // Allow reformatting
      compact: false,         // Use whitespace for readability
      concise: false,         // Prefer readable over compact
      comments: true,         // Preserve comments
      minified: false,        // No minification
      ...options
    };

    const result = generate(ast, defaultOptions);
    return result;
  } catch (error) {
    throw new Error(`Code generation failed: ${error.message}`);
  }
}

/**
 * Generates formatted JavaScript code from an AST
 * @param {Object} ast - The AST to generate code from
 * @returns {string} Formatted code string
 */
export function generateCodeWithFormatting(ast) {
  try {
    const result = generateCode(ast, {
      retainLines: false,
      compact: false,
      concise: false,
      comments: true,
      minified: false
    });

    // Return the code string with consistent formatting
    return result.code;
  } catch (error) {
    throw new Error(`Code generation with formatting failed: ${error.message}`);
  }
}
