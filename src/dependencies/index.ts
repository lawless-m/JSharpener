import { ProjectAnalysis, DependencyAnalysis, CircularDependency } from '../types';

export class DependencyAnalyzer {
  constructor(private analysis: ProjectAnalysis) {}

  analyze(): DependencyAnalysis {
    const dependencyTree = this.buildDependencyTree();
    const circularDependencies = this.findCircularDependencies(dependencyTree);
    const externalDependencies = this.analyzeExternalDependencies();

    return {
      dependencyTree,
      circularDependencies,
      externalDependencies,
    };
  }

  private buildDependencyTree(): Map<string, Set<string>> {
    const tree = new Map<string, Set<string>>();

    for (const [filePath, fileAnalysis] of this.analysis.files) {
      if (!tree.has(filePath)) {
        tree.set(filePath, new Set());
      }

      fileAnalysis.dependencies.forEach(dep => {
        tree.get(filePath)!.add(dep);
      });
    }

    return tree;
  }

  private findCircularDependencies(tree: Map<string, Set<string>>): CircularDependency[] {
    const cycles: CircularDependency[] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    const pathStack: string[] = [];

    const dfs = (node: string): boolean => {
      visited.add(node);
      recursionStack.add(node);
      pathStack.push(node);

      const deps = tree.get(node);
      if (deps) {
        for (const dep of deps) {
          if (!visited.has(dep)) {
            if (dfs(dep)) {
              return true;
            }
          } else if (recursionStack.has(dep)) {
            // Found a cycle
            const cycleStart = pathStack.indexOf(dep);
            const cycle = pathStack.slice(cycleStart);
            cycle.push(dep); // Close the cycle

            cycles.push({ cycle });
            return true;
          }
        }
      }

      pathStack.pop();
      recursionStack.delete(node);
      return false;
    };

    for (const node of tree.keys()) {
      if (!visited.has(node)) {
        dfs(node);
      }
    }

    return cycles;
  }

  private analyzeExternalDependencies(): Map<string, number> {
    const externalDeps = new Map<string, number>();

    for (const [_, fileAnalysis] of this.analysis.files) {
      fileAnalysis.imports.forEach(imp => {
        // External modules don't start with '.' or '/'
        if (!imp.fromModule.startsWith('.') && !imp.fromModule.startsWith('/')) {
          // Extract package name (handle scoped packages)
          const packageName = imp.fromModule.startsWith('@')
            ? imp.fromModule.split('/').slice(0, 2).join('/')
            : imp.fromModule.split('/')[0];

          externalDeps.set(packageName, (externalDeps.get(packageName) || 0) + 1);
        }
      });
    }

    return externalDeps;
  }
}
