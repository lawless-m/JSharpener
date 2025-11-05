import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';
import { FileAnalysis, ImportInfo, ExportInfo, FunctionInfo, SymbolInfo } from '../types';

export class FileParser {
  private program: ts.Program;
  private checker: ts.TypeChecker;

  constructor(files: string[], compilerOptions?: ts.CompilerOptions) {
    const options: ts.CompilerOptions = {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      allowJs: true,
      checkJs: false,
      ...compilerOptions,
    };

    this.program = ts.createProgram(files, options);
    this.checker = this.program.getTypeChecker();
  }

  parseFile(filePath: string): FileAnalysis {
    const sourceFile = this.program.getSourceFile(filePath);
    if (!sourceFile) {
      throw new Error(`Could not find source file: ${filePath}`);
    }

    const imports: ImportInfo[] = [];
    const exports: ExportInfo[] = [];
    const functions: FunctionInfo[] = [];
    const classes: SymbolInfo[] = [];
    const variables: SymbolInfo[] = [];
    const dependencies = new Set<string>();

    const visit = (node: ts.Node) => {
      // Handle imports
      if (ts.isImportDeclaration(node)) {
        this.handleImportDeclaration(node, sourceFile, imports, dependencies);
      }

      // Handle exports
      if (ts.isExportDeclaration(node) || ts.isExportAssignment(node)) {
        this.handleExport(node, sourceFile, exports);
      }

      // Handle function declarations
      if (ts.isFunctionDeclaration(node) && node.name) {
        const funcInfo = this.extractFunctionInfo(node, sourceFile);
        functions.push(funcInfo);

        // Check if exported
        if (this.isExported(node)) {
          exports.push({
            exportedSymbol: node.name.text,
            filePath,
            line: sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1,
            isDefault: this.isDefaultExport(node),
          });
        }
      }

      // Handle class declarations
      if (ts.isClassDeclaration(node) && node.name) {
        const classInfo = this.extractSymbolInfo(node, node.name.text, sourceFile);
        classes.push(classInfo);

        if (this.isExported(node)) {
          exports.push({
            exportedSymbol: node.name.text,
            filePath,
            line: sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1,
            isDefault: this.isDefaultExport(node),
          });
        }

        // Parse class methods
        node.members.forEach(member => {
          if (ts.isMethodDeclaration(member) && member.name) {
            const methodName = member.name.getText(sourceFile);
            const funcInfo = this.extractFunctionInfo(member, sourceFile, `${node.name!.text}.${methodName}`);
            functions.push(funcInfo);
          }
        });
      }

      // Handle variable declarations
      if (ts.isVariableStatement(node)) {
        node.declarationList.declarations.forEach(decl => {
          if (ts.isIdentifier(decl.name)) {
            const varInfo = this.extractSymbolInfo(decl, decl.name.text, sourceFile);
            variables.push(varInfo);

            if (this.isExported(node)) {
              exports.push({
                exportedSymbol: decl.name.text,
                filePath,
                line: sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1,
                isDefault: false,
              });
            }
          }
        });
      }

      ts.forEachChild(node, visit);
    };

    visit(sourceFile);

    return {
      filePath,
      imports,
      exports,
      functions,
      classes,
      variables,
      dependencies: Array.from(dependencies),
    };
  }

  private handleImportDeclaration(
    node: ts.ImportDeclaration,
    sourceFile: ts.SourceFile,
    imports: ImportInfo[],
    dependencies: Set<string>
  ) {
    const moduleSpecifier = (node.moduleSpecifier as ts.StringLiteral).text;
    const line = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;

    // Add to dependencies
    if (moduleSpecifier.startsWith('.') || moduleSpecifier.startsWith('/')) {
      const resolvedPath = this.resolveModulePath(moduleSpecifier, path.dirname(sourceFile.fileName));
      if (resolvedPath) {
        dependencies.add(resolvedPath);
      }
    }

    if (node.importClause) {
      // Default import
      if (node.importClause.name) {
        imports.push({
          importedSymbol: node.importClause.name.text,
          fromModule: moduleSpecifier,
          filePath: sourceFile.fileName,
          line,
          isDefault: true,
          isNamespace: false,
        });
      }

      // Named imports
      if (node.importClause.namedBindings) {
        if (ts.isNamedImports(node.importClause.namedBindings)) {
          node.importClause.namedBindings.elements.forEach(element => {
            imports.push({
              importedSymbol: element.name.text,
              fromModule: moduleSpecifier,
              filePath: sourceFile.fileName,
              line,
              isDefault: false,
              isNamespace: false,
            });
          });
        } else if (ts.isNamespaceImport(node.importClause.namedBindings)) {
          imports.push({
            importedSymbol: node.importClause.namedBindings.name.text,
            fromModule: moduleSpecifier,
            filePath: sourceFile.fileName,
            line,
            isDefault: false,
            isNamespace: true,
          });
        }
      }
    }
  }

  private handleExport(
    node: ts.ExportDeclaration | ts.ExportAssignment,
    sourceFile: ts.SourceFile,
    exports: ExportInfo[]
  ) {
    const line = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;

    if (ts.isExportDeclaration(node)) {
      if (node.exportClause && ts.isNamedExports(node.exportClause)) {
        node.exportClause.elements.forEach(element => {
          exports.push({
            exportedSymbol: element.name.text,
            filePath: sourceFile.fileName,
            line,
            isDefault: false,
          });
        });
      }
    } else if (ts.isExportAssignment(node)) {
      exports.push({
        exportedSymbol: 'default',
        filePath: sourceFile.fileName,
        line,
        isDefault: true,
      });
    }
  }

  private extractFunctionInfo(
    node: ts.FunctionDeclaration | ts.MethodDeclaration | ts.ArrowFunction | ts.FunctionExpression,
    sourceFile: ts.SourceFile,
    name?: string
  ): FunctionInfo {
    const funcName = name || (node as any).name?.text || '<anonymous>';
    const pos = sourceFile.getLineAndCharacterOfPosition(node.getStart());

    const parameters = node.parameters.map(param => ({
      name: param.name.getText(sourceFile),
      type: param.type ? param.type.getText(sourceFile) : undefined,
    }));

    const returnType = node.type ? node.type.getText(sourceFile) : undefined;

    // Extract function calls
    const calls: string[] = [];
    const visit = (n: ts.Node) => {
      if (ts.isCallExpression(n)) {
        const callName = this.getCallExpressionName(n, sourceFile);
        if (callName) {
          calls.push(callName);
        }
      }
      ts.forEachChild(n, visit);
    };

    if (node.body) {
      visit(node.body);
    }

    return {
      name: funcName,
      kind: node.kind,
      filePath: sourceFile.fileName,
      line: pos.line + 1,
      column: pos.character,
      exported: this.isExported(node),
      parameters,
      returnType,
      calls,
      calledBy: [],
    };
  }

  private extractSymbolInfo(node: ts.Node, name: string, sourceFile: ts.SourceFile): SymbolInfo {
    const pos = sourceFile.getLineAndCharacterOfPosition(node.getStart());

    return {
      name,
      kind: node.kind,
      filePath: sourceFile.fileName,
      line: pos.line + 1,
      column: pos.character,
      exported: this.isExported(node),
    };
  }

  private getCallExpressionName(node: ts.CallExpression, sourceFile: ts.SourceFile): string | null {
    if (ts.isIdentifier(node.expression)) {
      return node.expression.text;
    } else if (ts.isPropertyAccessExpression(node.expression)) {
      return node.expression.getText(sourceFile);
    }
    return null;
  }

  private isExported(node: ts.Node): boolean {
    if (ts.canHaveModifiers(node)) {
      const modifiers = ts.getModifiers(node);
      return modifiers?.some((mod: ts.Modifier) => mod.kind === ts.SyntaxKind.ExportKeyword) ?? false;
    }
    return false;
  }

  private isDefaultExport(node: ts.Node): boolean {
    if (ts.canHaveModifiers(node)) {
      const modifiers = ts.getModifiers(node);
      return modifiers?.some((mod: ts.Modifier) => mod.kind === ts.SyntaxKind.DefaultKeyword) ?? false;
    }
    return false;
  }

  private resolveModulePath(moduleSpecifier: string, containingDir: string): string | null {
    // Simple resolution - try common extensions
    const extensions = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'];
    const basePath = path.resolve(containingDir, moduleSpecifier);

    // Try exact path
    if (fs.existsSync(basePath)) {
      return basePath;
    }

    // Try with extensions
    for (const ext of extensions) {
      const withExt = basePath + ext;
      if (fs.existsSync(withExt)) {
        return withExt;
      }
    }

    // Try index files
    for (const ext of extensions) {
      const indexPath = path.join(basePath, `index${ext}`);
      if (fs.existsSync(indexPath)) {
        return indexPath;
      }
    }

    return null;
  }
}
