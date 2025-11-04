import { ProjectAnalysis } from '../types';
import * as path from 'path';

export interface GraphOptions {
  focus?: string; // Focus on a specific function
  reverse?: boolean; // Show reverse call graph
  depth?: number; // Maximum depth to traverse
  moduleLevel?: boolean; // Show module dependencies only
  includeExternal?: boolean; // Include external dependencies
}

export class GraphGenerator {
  constructor(private analysis: ProjectAnalysis) {}

  generateDOT(options: GraphOptions = {}): string {
    if (options.moduleLevel) {
      return this.generateModuleDependencyGraph();
    } else {
      return this.generateCallGraph(options);
    }
  }

  private generateCallGraph(options: GraphOptions): string {
    const lines: string[] = [];
    lines.push('digraph callgraph {');
    lines.push('  node [shape=box, style=filled, fillcolor=lightblue];');
    lines.push('  rankdir=LR;');

    const graph = options.reverse ? this.analysis.reverseCallGraph : this.analysis.callGraph;
    const visited = new Set<string>();

    if (options.focus) {
      // Find the focused function
      const focusKey = this.findFunctionKey(options.focus);
      if (focusKey) {
        this.addCallGraphNode(focusKey, graph, lines, visited, 0, options.depth || 3);
      }
    } else {
      // Add all nodes
      for (const [funcKey, calls] of graph) {
        this.addCallGraphEdges(funcKey, calls, lines);
      }
    }

    lines.push('}');
    return lines.join('\n');
  }

  private addCallGraphNode(
    funcKey: string,
    graph: Map<string, Set<string>>,
    lines: string[],
    visited: Set<string>,
    depth: number,
    maxDepth: number
  ) {
    if (visited.has(funcKey) || depth > maxDepth) {
      return;
    }

    visited.add(funcKey);
    const calls = graph.get(funcKey);

    if (calls) {
      this.addCallGraphEdges(funcKey, calls, lines);

      calls.forEach(calledFunc => {
        this.addCallGraphNode(calledFunc, graph, lines, visited, depth + 1, maxDepth);
      });
    }
  }

  private addCallGraphEdges(funcKey: string, calls: Set<string>, lines: string[]) {
    const fromNode = this.formatNodeName(funcKey);

    if (calls.size === 0) {
      lines.push(`  "${fromNode}";`);
    } else {
      calls.forEach(calledFunc => {
        const toNode = this.formatNodeName(calledFunc);
        lines.push(`  "${fromNode}" -> "${toNode}";`);
      });
    }
  }

  private generateModuleDependencyGraph(): string {
    const lines: string[] = [];
    lines.push('digraph dependencies {');
    lines.push('  node [shape=folder, style=filled, fillcolor=lightgreen];');
    lines.push('  rankdir=LR;');

    const moduleDeps = new Map<string, Set<string>>();

    // Build module-level dependencies
    for (const [filePath, fileAnalysis] of this.analysis.files) {
      if (!moduleDeps.has(filePath)) {
        moduleDeps.set(filePath, new Set());
      }

      fileAnalysis.dependencies.forEach(dep => {
        moduleDeps.get(filePath)!.add(dep);
      });
    }

    // Generate edges
    for (const [file, deps] of moduleDeps) {
      const fromNode = this.formatFileName(file);

      if (deps.size === 0) {
        lines.push(`  "${fromNode}";`);
      } else {
        deps.forEach(dep => {
          const toNode = this.formatFileName(dep);
          lines.push(`  "${fromNode}" -> "${toNode}";`);
        });
      }
    }

    lines.push('}');
    return lines.join('\n');
  }

  private formatNodeName(funcKey: string): string {
    const [filePath, funcName] = funcKey.split(':');
    const fileName = path.basename(filePath, path.extname(filePath));
    return `${fileName}.${funcName}`;
  }

  private formatFileName(filePath: string): string {
    return path.relative(this.analysis.rootDir, filePath);
  }

  private findFunctionKey(funcName: string): string | null {
    for (const [key] of this.analysis.callGraph) {
      if (key.endsWith(`:${funcName}`)) {
        return key;
      }
    }
    return null;
  }
}
