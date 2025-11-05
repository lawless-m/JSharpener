# JSharpener

A comprehensive CLI tool for analyzing JavaScript and TypeScript codebases. Inspired by CSharpener, JSharpener provides deep code analysis capabilities including call graph generation, dead code detection, dependency analysis, and more.

## Features

- 🔍 **Code Analysis**: Parse and analyze JavaScript and TypeScript files using the TypeScript Compiler API
- 📊 **Call Graph Generation**: Generate Graphviz DOT format call graphs showing function dependencies
- 🌳 **Tree Shaking**: Detect unused exports, functions, variables, and imports
- 🔗 **Dependency Analysis**: Find circular dependencies and analyze external package usage
- 📈 **Project Metrics**: Get comprehensive statistics about your codebase

## Installation

```bash
npm install
npm run build
```

## Usage

### Analyze a project

```bash
node dist/cli/index.js analyze [path]
```

Options:
- `-o, --output <file>`: Output file (JSON)
- `--include <pattern...>`: File patterns to include
- `--exclude <pattern...>`: File patterns to exclude
- `--config <file>`: Config file path

Example:
```bash
node dist/cli/index.js analyze ./src
```

### Generate call graph

```bash
node dist/cli/index.js callgraph [path] -o output.dot
```

Options:
- `-o, --output <file>`: Output DOT file
- `--function <name>`: Focus on specific function
- `--reverse`: Show reverse call graph (what calls this function)
- `--depth <n>`: Maximum depth to traverse (default: 10)
- `--module-level`: Show module dependencies only
- `--config <file>`: Config file path

Example:
```bash
node dist/cli/index.js callgraph ./src --function myFunction -o callgraph.dot
dot -Tsvg callgraph.dot -o callgraph.svg
```

### Find unused code

```bash
node dist/cli/index.js treeshake [path]
```

Options:
- `-o, --output <file>`: Output report file
- `--entry <file...>`: Entry point(s) for reachability analysis
- `--format <type>`: Format: json or text (default: text)
- `--config <file>`: Config file path

Example:
```bash
node dist/cli/index.js treeshake ./src --entry index.ts
```

### Analyze dependencies

```bash
node dist/cli/index.js deps [path]
```

Options:
- `-o, --output <file>`: Output file
- `--circular`: Only show circular dependencies
- `--external`: Analyze external package usage
- `--config <file>`: Config file path

Example:
```bash
node dist/cli/index.js deps ./src
```

## Configuration

Create a `jsharpener.json` file in your project root:

```json
{
  "include": ["src/**/*.ts", "src/**/*.js"],
  "exclude": ["**/*.test.ts", "**/*.spec.js", "node_modules/**"],
  "entryPoints": ["src/index.ts"],
  "followDynamicImports": true,
  "includeExternalDeps": false,
  "detectCircular": true
}
```

## Example Output

### Analysis Summary
```
JSharpener Analysis Summary
════════════════════════════════════════════════════════════

Files analyzed: 3
Functions: 9
Classes: 1
Imports: 5
Exports: 6
```

### Tree Shaking Report
```
JSharpener Tree Shaking Report
════════════════════════════════════════════════════════════

Unused Exports (1):
  • src/utils/helper.ts:14: unusedFunction

Unused Functions (2):
  • src/utils/helper.ts:18: helperFunction
  • src/index.ts:7: unusedLocalFunction

Potential Savings:
  • 20 lines of code could be removed
  • Estimated size reduction: 0.39 KB
```

### Dependency Analysis
```
JSharpener Dependency Analysis
════════════════════════════════════════════════════════════

Circular Dependencies (1):
  1. src/circular-a.ts → src/circular-b.ts → src/circular-a.ts

External Dependencies (3):
  • typescript: 15 imports
  • commander: 8 imports
  • fast-glob: 2 imports
```

## Architecture

- **src/analyzer**: TypeScript Compiler API integration, file scanning, parsing
- **src/treeshaker**: Unused code detection and reachability analysis
- **src/dependencies**: Dependency mapping and circular dependency detection
- **src/graph**: Graphviz DOT format generation for call graphs
- **src/cli**: Command-line interface and command implementations
- **src/utils**: Configuration handling and output formatting

## Limitations

This is a first version with some known limitations:

- Method calls through object instances may not be fully tracked in the call graph
- Dynamic imports and requires are not fully supported
- Some edge cases in module resolution may not be handled
- Variable usage tracking is simplified

## Future Enhancements

- HTML code browser (LXR-style)
- Documentation generator (JSDoc/TypeScript)
- Improved method call tracking
- Support for JSX/TSX
- Watch mode
- VS Code extension

## License

MIT
