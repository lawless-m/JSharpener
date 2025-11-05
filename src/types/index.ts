import * as ts from 'typescript';

export interface AnalysisConfig {
  include: string[];
  exclude: string[];
  entryPoints: string[];
  followDynamicImports: boolean;
  includeExternalDeps: boolean;
  detectCircular: boolean;
  rootDir: string;
}

export interface SymbolInfo {
  name: string;
  kind: ts.SyntaxKind;
  filePath: string;
  line: number;
  column: number;
  exported: boolean;
  type?: string;
}

export interface FunctionInfo extends SymbolInfo {
  parameters: Array<{ name: string; type?: string }>;
  returnType?: string;
  calls: string[]; // Function names called by this function
  calledBy: string[]; // Functions that call this
}

export interface ImportInfo {
  importedSymbol: string;
  fromModule: string;
  filePath: string;
  line: number;
  isDefault: boolean;
  isNamespace: boolean;
}

export interface ExportInfo {
  exportedSymbol: string;
  filePath: string;
  line: number;
  isDefault: boolean;
}

export interface FileAnalysis {
  filePath: string;
  imports: ImportInfo[];
  exports: ExportInfo[];
  functions: FunctionInfo[];
  classes: SymbolInfo[];
  variables: SymbolInfo[];
  dependencies: string[]; // File paths this file depends on
}

export interface ProjectAnalysis {
  rootDir: string;
  files: Map<string, FileAnalysis>;
  symbols: Map<string, SymbolInfo>;
  callGraph: Map<string, Set<string>>; // function -> functions it calls
  reverseCallGraph: Map<string, Set<string>>; // function -> functions that call it
}

export interface UnusedCodeReport {
  unusedExports: ExportInfo[];
  unusedFunctions: FunctionInfo[];
  unusedVariables: SymbolInfo[];
  unusedImports: ImportInfo[];
  potentialSavings: {
    lines: number;
    estimatedBytes: number;
  };
}

export interface CircularDependency {
  cycle: string[]; // File paths forming a cycle
}

export interface DependencyAnalysis {
  dependencyTree: Map<string, Set<string>>;
  circularDependencies: CircularDependency[];
  externalDependencies: Map<string, number>; // package name -> usage count
}
