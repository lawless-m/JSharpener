import { AnalysisConfig, ProjectAnalysis, FileAnalysis, SymbolInfo, FunctionInfo } from '../types';
import { FileScanner } from './scanner';
import { FileParser } from './parser';

export class ProjectAnalyzer {
  constructor(private config: AnalysisConfig) {}

  async analyze(): Promise<ProjectAnalysis> {
    // Scan for files
    const scanner = new FileScanner(this.config);
    const files = await scanner.scanFiles();

    // Parse all files
    const parser = new FileParser(files);
    const fileAnalyses = new Map<string, FileAnalysis>();

    for (const file of files) {
      try {
        const analysis = parser.parseFile(file);
        fileAnalyses.set(file, analysis);
      } catch (error) {
        console.error(`Error parsing ${file}:`, error);
      }
    }

    // Build symbol map and call graphs
    const symbols = new Map<string, SymbolInfo>();
    const callGraph = new Map<string, Set<string>>();
    const reverseCallGraph = new Map<string, Set<string>>();

    for (const [filePath, analysis] of fileAnalyses) {
      // Add all symbols
      [...analysis.functions, ...analysis.classes, ...analysis.variables].forEach(symbol => {
        const key = `${filePath}:${symbol.name}`;
        symbols.set(key, symbol);
      });

      // Build call graph from functions
      analysis.functions.forEach(func => {
        const funcKey = `${filePath}:${func.name}`;

        if (!callGraph.has(funcKey)) {
          callGraph.set(funcKey, new Set());
        }

        func.calls.forEach(calledFunc => {
          // Try to resolve the called function
          const resolvedKey = this.resolveFunction(calledFunc, filePath, fileAnalyses);
          if (resolvedKey) {
            callGraph.get(funcKey)!.add(resolvedKey);

            // Build reverse call graph
            if (!reverseCallGraph.has(resolvedKey)) {
              reverseCallGraph.set(resolvedKey, new Set());
            }
            reverseCallGraph.get(resolvedKey)!.add(funcKey);
          }
        });
      });
    }

    // Update calledBy references
    for (const [filePath, analysis] of fileAnalyses) {
      analysis.functions.forEach(func => {
        const funcKey = `${filePath}:${func.name}`;
        const callers = reverseCallGraph.get(funcKey);
        if (callers) {
          func.calledBy = Array.from(callers);
        }
      });
    }

    return {
      rootDir: this.config.rootDir,
      files: fileAnalyses,
      symbols,
      callGraph,
      reverseCallGraph,
    };
  }

  private resolveFunction(
    funcName: string,
    currentFile: string,
    fileAnalyses: Map<string, FileAnalysis>
  ): string | null {
    // First, check in the current file
    const currentAnalysis = fileAnalyses.get(currentFile);
    if (currentAnalysis) {
      const localFunc = currentAnalysis.functions.find(f => f.name === funcName);
      if (localFunc) {
        return `${currentFile}:${funcName}`;
      }

      // Check imports
      const imported = currentAnalysis.imports.find(i => i.importedSymbol === funcName);
      if (imported && imported.fromModule.startsWith('.')) {
        // Try to find in dependencies
        for (const depFile of currentAnalysis.dependencies) {
          const depAnalysis = fileAnalyses.get(depFile);
          if (depAnalysis) {
            const exportedFunc = depAnalysis.functions.find(
              f => f.name === funcName && f.exported
            );
            if (exportedFunc) {
              return `${depFile}:${funcName}`;
            }
          }
        }
      }
    }

    return null;
  }
}

export * from './scanner';
export * from './parser';
