# JSharpener - JavaScript/TypeScript Code Analyzer

A comprehensive CLI tool for analyzing JavaScript and TypeScript codebases, designed as a Claude Code skill.

## Overview

JSharpener provides deep code analysis capabilities for JavaScript and TypeScript projects, including call graph generation, dead code detection, dependency analysis, documentation generation, and interactive code browsing.

## Core Features

### 1. Code Analysis Engine
- **AST Parsing**: Parse JavaScript and TypeScript files using TypeScript Compiler API
- **Symbol Resolution**: Resolve all symbols, imports, exports, and references
- **Type Information**: Extract type information (for TypeScript and JSDoc-annotated JavaScript)
- **Cross-file Analysis**: Follow imports/exports across the entire codebase
- **Module Resolution**: Support for CommonJS, ES Modules, and mixed scenarios

### 2. Call Graph Generation
- **Function Call Tracking**: Map all function calls to their definitions
- **Method Invocation**: Track class method calls and property access
- **Dynamic Calls**: Identify and flag dynamic calls (eval, Function constructor, etc.)
- **External Dependencies**: Track calls into external libraries
- **Graphviz Output**: Generate DOT format diagrams for visualization
- **Multiple Graph Types**:
  - Full call graph (entire codebase)
  - Function-specific call graphs (what calls this function)
  - Reverse call graphs (what does this function call)
  - Module-level dependency graphs

### 3. Tree Shaking / Dead Code Detection
- **Unused Exports**: Find exports that are never imported
- **Unused Functions**: Identify functions that are never called
- **Unused Variables**: Detect variables that are declared but never used
- **Unused Imports**: Find imports that aren't referenced
- **Entry Point Analysis**: Trace from specified entry points to find reachable code
- **Unreachable Code**: Identify code that can never be executed
- **Side Effect Analysis**: Flag potential side effects that prevent removal

### 4. Dependency Analysis
- **Import Mapping**: Complete map of all imports/requires
- **Dependency Tree**: Show dependency hierarchy
- **Circular Dependencies**: Detect and report circular imports
- **External Dependencies**: List all npm package dependencies with usage counts
- **Dependency Footprint**: Identify which parts of large libraries are actually used
- **Suggestion Engine**: Recommend replacing large library imports with specific functions

### 5. Documentation Generator
- **JSDoc Extraction**: Parse and extract JSDoc comments
- **TypeScript Type Documentation**: Generate docs from TypeScript types/interfaces
- **API Documentation**: Create comprehensive API docs
- **Markdown Output**: Generate markdown documentation files
- **HTML Output**: Generate static HTML documentation site
- **Cross-references**: Link between related code elements
- **Examples Extraction**: Extract code examples from comments
- **Search Index**: Generate searchable documentation

### 6. LXR-Style HTML Code Browser
- **Syntax Highlighting**: Color-coded source code display
- **Cross-referencing**: Click on any symbol to jump to definition
- **Reference Lists**: Show all references for each symbol
- **File Browser**: Navigate directory structure
- **Search Functionality**: Full-text search across codebase
- **Call Graph Integration**: Inline call graph visualization
- **Type Information**: Hover to see type info (TypeScript)
- **Source Maps**: Support for generated code with source maps
- **Static Site**: Generate complete static HTML site for offline browsing

## Technical Architecture

### Technology Stack
- **Runtime**: Node.js 18+
- **Language**: TypeScript 5+
- **Parser**: TypeScript Compiler API (`typescript` package)
- **CLI Framework**: Commander.js
- **Graph Generation**: Graphviz DOT format
- **HTML Generation**: Template engine (Handlebars or similar)
- **Syntax Highlighting**: Prism.js or Highlight.js
- **File System**: Fast-glob for file discovery

### Project Structure
```
jsharpener/
├── src/
│   ├── cli/
│   │   ├── index.ts              # CLI entry point
│   │   ├── commands/             # Command implementations
│   │   │   ├── analyze.ts
│   │   │   ├── callgraph.ts
│   │   │   ├── treeshake.ts
│   │   │   ├── deps.ts
│   │   │   ├── docs.ts
│   │   │   └── browse.ts
│   │   └── output.ts             # Output formatting
│   ├── analyzer/
│   │   ├── parser.ts             # TypeScript/JavaScript parsing
│   │   ├── resolver.ts           # Symbol resolution
│   │   ├── graph.ts              # Call graph builder
│   │   ├── scanner.ts            # File scanner
│   │   └── cache.ts              # Analysis cache
│   ├── treeshaker/
│   │   ├── reachability.ts       # Reachability analysis
│   │   ├── unused.ts             # Unused code detection
│   │   └── sideeffects.ts        # Side effect analysis
│   ├── dependencies/
│   │   ├── mapper.ts             # Dependency mapping
│   │   ├── circular.ts           # Circular dependency detection
│   │   └── footprint.ts          # Library usage analysis
│   ├── graph/
│   │   ├── graphviz.ts           # DOT format generation
│   │   ├── layouts.ts            # Graph layout options
│   │   └── filters.ts            # Graph filtering
│   ├── docs/
│   │   ├── extractor.ts          # JSDoc/TypeScript doc extraction
│   │   ├── generator.ts          # Documentation generation
│   │   ├── markdown.ts           # Markdown output
│   │   └── html.ts               # HTML output
│   ├── browser/
│   │   ├── generator.ts          # HTML browser generation
│   │   ├── indexer.ts            # Search index generation
│   │   ├── highlighter.ts        # Syntax highlighting
│   │   ├── xref.ts               # Cross-reference builder
│   │   └── templates/            # HTML templates
│   ├── utils/
│   │   ├── config.ts             # Configuration handling
│   │   ├── logger.ts             # Logging
│   │   └── paths.ts              # Path utilities
│   └── types/
│       └── index.ts              # Type definitions
├── templates/                     # HTML templates for browser
├── tests/
├── examples/                      # Example projects to analyze
├── docs/                          # JSharpener documentation
├── package.json
├── tsconfig.json
├── .gitignore
└── README.md
```

## CLI Commands

### Analysis
```bash
# Analyze entire project
jsharpener analyze [path] [options]

# Options:
#   --output, -o <file>          Output file (JSON)
#   --include <pattern>          File patterns to include
#   --exclude <pattern>          File patterns to exclude
#   --config <file>              Config file path
#   --cache                      Enable analysis cache
```

### Call Graph
```bash
# Generate call graph
jsharpener callgraph [path] [options]

# Options:
#   --output, -o <file>          Output DOT file
#   --format <type>              Output format: dot, svg, png, pdf
#   --function <name>            Focus on specific function
#   --reverse                    Show reverse call graph
#   --depth <n>                  Maximum depth to traverse
#   --module-level               Show module dependencies only
#   --external                   Include external dependencies
#   --filter <pattern>           Filter by file/function pattern
```

### Tree Shaking
```bash
# Find unused code
jsharpener treeshake [path] [options]

# Options:
#   --entry <file>               Entry point(s) for reachability
#   --output, -o <file>          Output report file
#   --format <type>              Format: json, text, html
#   --exports                    Only check unused exports
#   --functions                  Only check unused functions
#   --variables                  Only check unused variables
#   --imports                    Only check unused imports
#   --aggressive                 More aggressive detection
```

### Dependencies
```bash
# Analyze dependencies
jsharpener deps [path] [options]

# Options:
#   --output, -o <file>          Output file
#   --circular                   Only show circular dependencies
#   --external                   Analyze external package usage
#   --tree                       Show dependency tree
#   --graph                      Generate dependency graph
#   --footprint                  Show library usage footprint
```

### Documentation
```bash
# Generate documentation
jsharpener docs [path] [options]

# Options:
#   --output, -o <dir>           Output directory
#   --format <type>              Format: markdown, html
#   --private                    Include private members
#   --title <string>             Documentation title
#   --theme <name>               HTML theme name
```

### Code Browser
```bash
# Generate HTML code browser
jsharpener browse [path] [options]

# Options:
#   --output, -o <dir>           Output directory
#   --title <string>             Site title
#   --theme <name>               UI theme
#   --no-index                   Skip search index generation
```

## Configuration File

`jsharpener.json`:
```json
{
  "include": ["src/**/*.ts", "src/**/*.js"],
  "exclude": ["**/*.test.ts", "**/*.spec.js", "node_modules/**"],
  "entryPoints": ["src/index.ts"],
  "compilerOptions": {
    "allowJs": true,
    "checkJs": false,
    "target": "ES2020",
    "module": "commonjs"
  },
  "analysis": {
    "followDynamicImports": true,
    "includeExternalDeps": false,
    "detectCircular": true
  },
  "callGraph": {
    "maxDepth": 10,
    "includeExternal": false,
    "layout": "dot"
  },
  "treeShaking": {
    "aggressive": false,
    "ignoreSideEffects": false
  },
  "docs": {
    "format": "html",
    "includePrivate": false,
    "theme": "default"
  },
  "browser": {
    "theme": "dark",
    "enableSearch": true,
    "showTypes": true
  }
}
```

## Output Formats

### Analysis Output (JSON)
```json
{
  "summary": {
    "files": 245,
    "functions": 1823,
    "classes": 156,
    "imports": 892,
    "exports": 445
  },
  "files": [...],
  "symbols": [...],
  "dependencies": [...]
}
```

### Tree Shaking Report
```
JSharpener Tree Shaking Report
═══════════════════════════════

Unused Exports (23):
  • src/utils/helper.ts: formatDate (exported but never imported)
  • src/services/api.ts: legacyFetch (exported but never imported)
  ...

Unused Functions (15):
  • src/utils/math.ts: calculateComplexMetric (never called)
  ...

Unused Imports (8):
  • src/components/App.ts: React.Fragment (imported but never used)
  ...

Potential Savings:
  • 3,245 lines of code could be removed
  • Estimated bundle size reduction: 45KB (12%)
```

### Call Graph (DOT)
```dot
digraph callgraph {
  node [shape=box];
  "main" -> "processData";
  "main" -> "validateInput";
  "processData" -> "transform";
  "processData" -> "save";
  ...
}
```

## Integration with Claude Code

JSharpener is designed to work seamlessly as a Claude Code skill:

1. **Structured Output**: All commands support JSON output for easy parsing
2. **Exit Codes**: Proper exit codes for success/failure/warnings
3. **Verbose Mode**: Detailed logging for debugging
4. **Config Files**: Support for project-specific configuration
5. **Fast Execution**: Caching and incremental analysis for performance
6. **Clear Errors**: Helpful error messages with suggestions

## Development Phases

### Phase 1: Core Analysis Engine (Week 1-2)
- TypeScript Compiler API integration
- File scanning and parsing
- Symbol resolution and type extraction
- Basic AST traversal
- Configuration system

### Phase 2: Call Graph Generation (Week 2-3)
- Call graph builder
- Graphviz DOT output
- Multiple graph types
- Filtering and formatting
- CLI command implementation

### Phase 3: Tree Shaking (Week 3-4)
- Reachability analysis from entry points
- Unused code detection (exports, functions, variables)
- Side effect detection
- Report generation
- CLI command implementation

### Phase 4: Dependency Analysis (Week 4)
- Import/export mapping
- Circular dependency detection
- External dependency footprint analysis
- Dependency tree visualization
- CLI command implementation

### Phase 5: Documentation Generator (Week 5)
- JSDoc/TypeScript doc extraction
- Markdown generation
- HTML generation with templates
- Cross-reference linking
- Search index generation

### Phase 6: Code Browser (Week 6)
- HTML site generator
- Syntax highlighting
- Cross-reference navigation
- Search functionality
- Inline call graphs
- Theme support

### Phase 7: Polish & Testing (Week 7)
- Comprehensive test suite
- Performance optimization
- Documentation
- Example projects
- Claude Code skill integration

## Success Metrics

- Parse and analyze 1000+ file codebases in under 30 seconds
- Generate accurate call graphs for complex projects
- Detect 95%+ of truly unused code
- Generate browsable documentation for any JavaScript/TypeScript project
- Work seamlessly as Claude Code skill
- Zero false positives in unused code detection with conservative mode

## Future Enhancements

- VS Code extension
- Watch mode for continuous analysis
- Git integration (analyze changes)
- Metrics and complexity analysis
- Refactoring suggestions
- Plugin system for custom analyzers
- Web UI for interactive analysis
- Integration with bundlers (webpack, rollup, esbuild)
- Support for JSX/TSX React components
- Framework-specific analyzers (React, Vue, Angular)
