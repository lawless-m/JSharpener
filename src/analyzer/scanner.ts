import fg from 'fast-glob';
import * as path from 'path';
import { AnalysisConfig } from '../types';

export class FileScanner {
  constructor(private config: AnalysisConfig) {}

  async scanFiles(): Promise<string[]> {
    const files = await fg(this.config.include, {
      cwd: this.config.rootDir,
      ignore: this.config.exclude,
      absolute: true,
      onlyFiles: true,
    });

    return files;
  }

  isTypeScriptFile(filePath: string): boolean {
    const ext = path.extname(filePath);
    return ['.ts', '.tsx'].includes(ext);
  }

  isJavaScriptFile(filePath: string): boolean {
    const ext = path.extname(filePath);
    return ['.js', '.jsx', '.mjs', '.cjs'].includes(ext);
  }
}
