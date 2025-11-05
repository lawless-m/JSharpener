import * as fs from 'fs';
import * as path from 'path';
import { AnalysisConfig } from '../types';

export function loadConfig(configPath?: string, rootDir?: string): AnalysisConfig {
  const defaultConfig: AnalysisConfig = {
    include: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/*.test.*', '**/*.spec.*'],
    entryPoints: [],
    followDynamicImports: true,
    includeExternalDeps: false,
    detectCircular: true,
    rootDir: rootDir || process.cwd(),
  };

  if (configPath && fs.existsSync(configPath)) {
    const userConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    return { ...defaultConfig, ...userConfig, rootDir: rootDir || defaultConfig.rootDir };
  }

  // Try to find jsharpener.json in current directory
  const defaultConfigPath = path.join(process.cwd(), 'jsharpener.json');
  if (fs.existsSync(defaultConfigPath)) {
    const userConfig = JSON.parse(fs.readFileSync(defaultConfigPath, 'utf-8'));
    return { ...defaultConfig, ...userConfig, rootDir: rootDir || defaultConfig.rootDir };
  }

  return defaultConfig;
}

export function saveConfig(config: AnalysisConfig, outputPath: string) {
  fs.writeFileSync(outputPath, JSON.stringify(config, null, 2));
}
