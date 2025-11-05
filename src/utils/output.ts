import { UnusedCodeReport, DependencyAnalysis, ProjectAnalysis } from '../types';

export class OutputFormatter {
  static formatUnusedCodeReport(report: UnusedCodeReport): string {
    const lines: string[] = [];

    lines.push('JSharpener Tree Shaking Report');
    lines.push('═'.repeat(60));
    lines.push('');

    if (report.unusedExports.length > 0) {
      lines.push(`Unused Exports (${report.unusedExports.length}):`);
      report.unusedExports.forEach(exp => {
        lines.push(`  • ${exp.filePath}:${exp.line}: ${exp.exportedSymbol}`);
      });
      lines.push('');
    }

    if (report.unusedFunctions.length > 0) {
      lines.push(`Unused Functions (${report.unusedFunctions.length}):`);
      report.unusedFunctions.forEach(func => {
        lines.push(`  • ${func.filePath}:${func.line}: ${func.name}`);
      });
      lines.push('');
    }

    if (report.unusedImports.length > 0) {
      lines.push(`Unused Imports (${report.unusedImports.length}):`);
      report.unusedImports.forEach(imp => {
        lines.push(`  • ${imp.filePath}:${imp.line}: ${imp.importedSymbol} from "${imp.fromModule}"`);
      });
      lines.push('');
    }

    lines.push('Potential Savings:');
    lines.push(`  • ${report.potentialSavings.lines} lines of code could be removed`);
    lines.push(`  • Estimated size reduction: ${(report.potentialSavings.estimatedBytes / 1024).toFixed(2)} KB`);

    return lines.join('\n');
  }

  static formatDependencyAnalysis(analysis: DependencyAnalysis): string {
    const lines: string[] = [];

    lines.push('JSharpener Dependency Analysis');
    lines.push('═'.repeat(60));
    lines.push('');

    if (analysis.circularDependencies.length > 0) {
      lines.push(`Circular Dependencies (${analysis.circularDependencies.length}):`);
      analysis.circularDependencies.forEach((cycle, idx) => {
        lines.push(`  ${idx + 1}. ${cycle.cycle.join(' → ')}`);
      });
      lines.push('');
    } else {
      lines.push('✓ No circular dependencies found');
      lines.push('');
    }

    if (analysis.externalDependencies.size > 0) {
      lines.push(`External Dependencies (${analysis.externalDependencies.size}):`);
      const sorted = Array.from(analysis.externalDependencies.entries())
        .sort((a, b) => b[1] - a[1]);

      sorted.forEach(([pkg, count]) => {
        lines.push(`  • ${pkg}: ${count} imports`);
      });
    }

    return lines.join('\n');
  }

  static formatProjectSummary(analysis: ProjectAnalysis): string {
    const lines: string[] = [];

    lines.push('JSharpener Analysis Summary');
    lines.push('═'.repeat(60));
    lines.push('');

    const totalFunctions = Array.from(analysis.files.values())
      .reduce((sum, file) => sum + file.functions.length, 0);

    const totalClasses = Array.from(analysis.files.values())
      .reduce((sum, file) => sum + file.classes.length, 0);

    const totalImports = Array.from(analysis.files.values())
      .reduce((sum, file) => sum + file.imports.length, 0);

    const totalExports = Array.from(analysis.files.values())
      .reduce((sum, file) => sum + file.exports.length, 0);

    lines.push(`Files analyzed: ${analysis.files.size}`);
    lines.push(`Functions: ${totalFunctions}`);
    lines.push(`Classes: ${totalClasses}`);
    lines.push(`Imports: ${totalImports}`);
    lines.push(`Exports: ${totalExports}`);

    return lines.join('\n');
  }
}
