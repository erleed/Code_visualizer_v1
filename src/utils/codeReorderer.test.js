import { describe, it, expect } from 'vitest';
import { parseCode } from './parser';
import { generateCode } from './codeGenerator';
import {
  reorderCodeByNodePositions,
  sortNodesByPosition,
  mapNodesToStatements,
  buildReorderedAST
} from './codeReorderer';

describe('codeReorderer', () => {
  describe('sortNodesByPosition', () => {
    it('should sort nodes by Y-position (top to bottom)', () => {
      const nodes = [
        { id: '1', position: { y: 300 } },
        { id: '2', position: { y: 100 } },
        { id: '3', position: { y: 200 } }
      ];

      const sorted = sortNodesByPosition(nodes);

      expect(sorted.map(n => n.id)).toEqual(['2', '3', '1']);
    });

    it('should handle nodes with missing position', () => {
      const nodes = [
        { id: '1', position: { y: 300 } },
        { id: '2' }, // missing position
        { id: '3', position: { y: 100 } }
      ];

      const sorted = sortNodesByPosition(nodes);

      expect(sorted.map(n => n.id)).toEqual(['2', '3', '1']);
    });
  });

  describe('reorderCodeByNodePositions - basic function reordering', () => {
    it('should reorder two functions', () => {
      const code = `function foo() {
  return 'foo';
}

function bar() {
  return 'bar';
}`;

      const ast = parseCode(code);

      // Create mock nodes representing bar before foo
      const nodes = [
        {
          id: 'bar',
          position: { y: 100 },
          data: {
            originalData: {
              startLine: 5,
              endLine: 7
            }
          }
        },
        {
          id: 'foo',
          position: { y: 200 },
          data: {
            originalData: {
              startLine: 1,
              endLine: 3
            }
          }
        }
      ];

      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      // bar should come before foo
      expect(result.indexOf('function bar')).toBeLessThan(result.indexOf('function foo'));
    });

    it('should preserve unmapped functions in original order', () => {
      const code = `function foo() {}
function bar() {}
function baz() {}`;

      const ast = parseCode(code);

      // Only reorder foo and baz, bar is unmapped
      const nodes = [
        {
          id: 'baz',
          position: { y: 100 },
          data: {
            originalData: {
              startLine: 3,
              endLine: 3
            }
          }
        },
        {
          id: 'foo',
          position: { y: 200 },
          data: {
            originalData: {
              startLine: 1,
              endLine: 1
            }
          }
        }
      ];

      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      // Order should be: baz, foo, bar (unmapped stays at end)
      const bazIndex = result.indexOf('function baz');
      const fooIndex = result.indexOf('function foo');
      const barIndex = result.indexOf('function bar');

      expect(bazIndex).toBeLessThan(fooIndex);
      expect(fooIndex).toBeLessThan(barIndex);
    });
  });

  describe('reorderCodeByNodePositions - preserving imports', () => {
    it('should preserve import statements at the top', () => {
      const code = `import React from 'react';
import { foo } from './foo';

function bar() {
  return 'bar';
}

function baz() {
  return 'baz';
}`;

      const ast = parseCode(code);

      // Reorder baz before bar
      const nodes = [
        {
          id: 'baz',
          position: { y: 100 },
          data: {
            originalData: {
              startLine: 8,
              endLine: 10
            }
          }
        },
        {
          id: 'bar',
          position: { y: 200 },
          data: {
            originalData: {
              startLine: 4,
              endLine: 6
            }
          }
        }
      ];

      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      // Imports should still be at the top
      const importReactIndex = result.indexOf("import React");
      const importFooIndex = result.indexOf("import { foo }");
      const barIndex = result.indexOf('function bar');
      const bazIndex = result.indexOf('function baz');

      expect(importReactIndex).toBeLessThan(importFooIndex);
      expect(importFooIndex).toBeLessThan(bazIndex);
      expect(bazIndex).toBeLessThan(barIndex);
    });
  });

  describe('reorderCodeByNodePositions - preserving exports', () => {
    it('should preserve export statements in their original positions', () => {
      const code = `function foo() {
  return 'foo';
}

export default foo;

function bar() {
  return 'bar';
}

export { bar };`;

      const ast = parseCode(code);

      // Reorder bar before foo
      const nodes = [
        {
          id: 'bar',
          position: { y: 100 },
          data: {
            originalData: {
              startLine: 7,
              endLine: 9
            }
          }
        },
        {
          id: 'foo',
          position: { y: 200 },
          data: {
            originalData: {
              startLine: 1,
              endLine: 3
            }
          }
        }
      ];

      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      // Functions should be reordered, but exports stay in place
      const barIndex = result.indexOf('function bar');
      const fooIndex = result.indexOf('function foo');
      const exportDefaultIndex = result.indexOf('export default');
      const exportBarIndex = result.indexOf('export { bar }');

      expect(barIndex).toBeLessThan(fooIndex);
      expect(fooIndex).toBeLessThan(exportDefaultIndex);
      expect(exportDefaultIndex).toBeLessThan(exportBarIndex);
    });
  });

  describe('reorderCodeByNodePositions - preserving directives', () => {
    it('should preserve "use strict" directive', () => {
      const code = `"use strict";

function foo() {}
function bar() {}`;

      const ast = parseCode(code);

      // Reorder bar before foo
      const nodes = [
        {
          id: 'bar',
          position: { y: 100 },
          data: {
            originalData: {
              startLine: 4,
              endLine: 4
            }
          }
        },
        {
          id: 'foo',
          position: { y: 200 },
          data: {
            originalData: {
              startLine: 3,
              endLine: 3
            }
          }
        }
      ];

      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      // "use strict" should still be at the top
      expect(result.indexOf('"use strict"')).toBe(0);
    });
  });

  describe('reorderCodeByNodePositions - complete file with imports, exports, directives', () => {
    it('should handle a complete realistic file', () => {
      const code = `"use strict";

import React from 'react';
import { useState } from 'react';

const config = { debug: true };

function foo() {
  return 'foo';
}

function bar() {
  return 'bar';
}

function baz() {
  return 'baz';
}

export default foo;
export { bar, baz };`;

      const ast = parseCode(code);

      // Reorder: baz, foo, bar
      const nodes = [
        {
          id: 'baz',
          position: { y: 100 },
          data: {
            originalData: {
              startLine: 16,
              endLine: 18
            }
          }
        },
        {
          id: 'foo',
          position: { y: 200 },
          data: {
            originalData: {
              startLine: 8,
              endLine: 10
            }
          }
        },
        {
          id: 'bar',
          position: { y: 300 },
          data: {
            originalData: {
              startLine: 12,
              endLine: 14
            }
          }
        }
      ];

      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      // Check order of various elements
      const directiveIndex = result.indexOf('"use strict"');
      const importReactIndex = result.indexOf('import React');
      const importUseStateIndex = result.indexOf('import { useState }');
      const configIndex = result.indexOf('const config');
      const bazIndex = result.indexOf('function baz');
      const fooIndex = result.indexOf('function foo');
      const barIndex = result.indexOf('function bar');
      const exportDefaultIndex = result.indexOf('export default');
      const exportNamedIndex = result.indexOf('export { bar');

      // Directives first
      expect(directiveIndex).toBe(0);

      // Imports after directives
      expect(importReactIndex).toBeGreaterThan(directiveIndex);
      expect(importUseStateIndex).toBeGreaterThan(importReactIndex);

      // Non-function statements (config) stay in place
      expect(configIndex).toBeGreaterThan(importUseStateIndex);

      // Functions are reordered: baz, foo, bar
      expect(bazIndex).toBeGreaterThan(configIndex);
      expect(fooIndex).toBeGreaterThan(bazIndex);
      expect(barIndex).toBeGreaterThan(fooIndex);

      // Exports stay at the end
      expect(exportDefaultIndex).toBeGreaterThan(barIndex);
      expect(exportNamedIndex).toBeGreaterThan(exportDefaultIndex);
    });
  });

  describe('reorderCodeByNodePositions - edge cases', () => {
    it('should handle empty nodes array', () => {
      const code = `function foo() {}
function bar() {}`;

      const ast = parseCode(code);
      const nodes = [];

      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      // Should keep original order
      expect(result.indexOf('function foo')).toBeLessThan(result.indexOf('function bar'));
    });

    it('should handle single function', () => {
      const code = `function foo() {}`;

      const ast = parseCode(code);
      const nodes = [
        {
          id: 'foo',
          position: { y: 100 },
          data: {
            originalData: {
              startLine: 1,
              endLine: 1
            }
          }
        }
      ];
      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      expect(result).toContain('function foo');
    });

    it('should throw error for missing parameters', () => {
      expect(() => reorderCodeByNodePositions(null, [])).toThrow(
        'Missing required parameters for code reordering'
      );
      expect(() => reorderCodeByNodePositions({}, null)).toThrow(
        'Missing required parameters for code reordering'
      );
    });
  });

  describe('findStatementByLineRange - overlap detection', () => {
    it('should match statements using range overlap instead of strict equality', () => {
      const code = `function foo() {
  console.log('line 2');
  console.log('line 3');
}

function bar() {
  return 'bar';
}`;

      const ast = parseCode(code);

      // Node with partial line range (lines 1-3, but function is 1-4)
      const nodes = [
        {
          id: 'foo',
          position: { y: 100 },
          data: {
            originalData: {
              startLine: 1,
              endLine: 3  // Partial range, function actually ends at line 4
            }
          }
        },
        {
          id: 'bar',
          position: { y: 200 },
          data: {
            originalData: {
              startLine: 6,
              endLine: 8
            }
          }
        }
      ];

      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      // Should successfully map foo despite partial line range
      expect(result.indexOf('function foo')).toBeLessThan(result.indexOf('function bar'));
    });

    it('should select statement with maximum overlap when multiple candidates exist', () => {
      const code = `function outer() {
  function inner() {
    return 'inner';
  }
  return inner;
}`;

      const ast = parseCode(code);

      // Node with line range that overlaps with outer function
      const nodes = [
        {
          id: 'outer',
          position: { y: 100 },
          data: {
            originalData: {
              startLine: 1,
              endLine: 6  // Matches outer function exactly
            }
          }
        }
      ];

      const reorderedAST = reorderCodeByNodePositions(ast, nodes);
      const { code: result } = generateCode(reorderedAST);

      // Should map to outer function (has maximum overlap)
      expect(result).toContain('function outer');
    });
  });
});
