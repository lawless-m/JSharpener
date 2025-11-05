import { ProjectAnalysis, UnusedCodeReport, ExportInfo, ImportInfo, FunctionInfo, SymbolInfo } from '../types';

export class TreeShaker {
  constructor(private analysis: ProjectAnalysis) {}

  findUnusedCode(entryPoints?: string[]): UnusedCodeReport {
    const unusedExports = this.findUnusedExports();
    const unusedFunctions = this.findUnusedFunctions(entryPoints);
    const unusedVariables = this.findUnusedVariables();
    const unusedImports = this.findUnusedImports();

    const potentialSavings = this.calculateSavings(
      unusedExports,
      unusedFunctions,
      unusedVariables,
      unusedImports
    );

    return {
      unusedExports,
      unusedFunctions,
      unusedVariables,
      unusedImports,
      potentialSavings,
    };
  }

  private findUnusedExports(): ExportInfo[] {
    const unused: ExportInfo[] = [];
    const allImports = new Set<string>();

    // Collect all imported symbols
    for (const [_, fileAnalysis] of this.analysis.files) {
      fileAnalysis.imports.forEach(imp => {
        allImports.add(imp.importedSymbol);
      });
    }

    // Find exports that are never imported
    for (const [_, fileAnalysis] of this.analysis.files) {
      fileAnalysis.exports.forEach(exp => {
        if (!exp.isDefault && !allImports.has(exp.exportedSymbol)) {
          unused.push(exp);
        }
      });
    }

    return unused;
  }

  private findUnusedFunctions(entryPoints?: string[]): FunctionInfo[] {
    const unused: FunctionInfo[] = [];
    const reachable = new Set<string>();

    if (entryPoints && entryPoints.length > 0) {
      // If entry points provided, do reachability analysis
      for (const entry of entryPoints) {
        this.markReachable(entry, reachable);
      }

      // Find functions that are not reachable
      for (const [_, fileAnalysis] of this.analysis.files) {
        fileAnalysis.functions.forEach(func => {
          const key = `${fileAnalysis.filePath}:${func.name}`;
          if (!reachable.has(key) && !func.exported) {
            unused.push(func);
          }
        });
      }
    } else {
      // If no entry points, find functions that are never called
      for (const [_, fileAnalysis] of this.analysis.files) {
        fileAnalysis.functions.forEach(func => {
          const key = `${fileAnalysis.filePath}:${func.name}`;
          const callers = this.analysis.reverseCallGraph.get(key);

          // Function is unused if it's not called and not exported
          if ((!callers || callers.size === 0) && !func.exported) {
            unused.push(func);
          }
        });
      }
    }

    return unused;
  }

  private markReachable(funcKey: string, reachable: Set<string>) {
    if (reachable.has(funcKey)) {
      return;
    }

    reachable.add(funcKey);

    const called = this.analysis.callGraph.get(funcKey);
    if (called) {
      for (const calledFunc of called) {
        this.markReachable(calledFunc, reachable);
      }
    }
  }

  private findUnusedVariables(): SymbolInfo[] {
    // This is simplified - in a real implementation, we'd need to track variable usage
    // For now, we'll just return an empty array as this requires more complex analysis
    return [];
  }

  private findUnusedImports(): ImportInfo[] {
    const unused: ImportInfo[] = [];

    for (const [filePath, fileAnalysis] of this.analysis.files) {
      const usedSymbols = new Set<string>();

      // Collect all symbol references in the file
      // This is simplified - would need full AST traversal for accuracy
      fileAnalysis.functions.forEach(func => {
        func.calls.forEach(call => {
          usedSymbols.add(call.split('.')[0]); // Get the first part of the call
        });
      });

      // Check which imports are not used
      fileAnalysis.imports.forEach(imp => {
        if (!usedSymbols.has(imp.importedSymbol)) {
          unused.push(imp);
        }
      });
    }

    return unused;
  }

  private calculateSavings(
    unusedExports: ExportInfo[],
    unusedFunctions: FunctionInfo[],
    unusedVariables: SymbolInfo[],
    unusedImports: ImportInfo[]
  ): { lines: number; estimatedBytes: number } {
    // Rough estimation: assume average function is 10 lines, 20 chars per line
    const lines = unusedFunctions.length * 10 + unusedExports.length + unusedImports.length;
    const estimatedBytes = lines * 20;

    return { lines, estimatedBytes };
  }
}
