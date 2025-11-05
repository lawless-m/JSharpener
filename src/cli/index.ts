#!/usr/bin/env node

import { Command } from 'commander';
import { analyzeCommand } from './commands/analyze';
import { callgraphCommand } from './commands/callgraph';
import { treeshakeCommand } from './commands/treeshake';
import { depsCommand } from './commands/deps';

const program = new Command();

program
  .name('jsharpener')
  .description('JavaScript/TypeScript code analyzer for call graphs, dead code detection, and more')
  .version('0.1.0');

program
  .command('analyze')
  .description('Analyze entire project')
  .argument('[path]', 'Path to analyze', process.cwd())
  .option('-o, --output <file>', 'Output file (JSON)')
  .option('--include <pattern...>', 'File patterns to include')
  .option('--exclude <pattern...>', 'File patterns to exclude')
  .option('--config <file>', 'Config file path')
  .action(analyzeCommand);

program
  .command('callgraph')
  .description('Generate call graph')
  .argument('[path]', 'Path to analyze', process.cwd())
  .option('-o, --output <file>', 'Output DOT file')
  .option('--function <name>', 'Focus on specific function')
  .option('--reverse', 'Show reverse call graph')
  .option('--depth <n>', 'Maximum depth to traverse', '10')
  .option('--module-level', 'Show module dependencies only')
  .option('--config <file>', 'Config file path')
  .action(callgraphCommand);

program
  .command('treeshake')
  .description('Find unused code')
  .argument('[path]', 'Path to analyze', process.cwd())
  .option('-o, --output <file>', 'Output report file')
  .option('--entry <file...>', 'Entry point(s) for reachability')
  .option('--format <type>', 'Format: json or text', 'text')
  .option('--config <file>', 'Config file path')
  .action(treeshakeCommand);

program
  .command('deps')
  .description('Analyze dependencies')
  .argument('[path]', 'Path to analyze', process.cwd())
  .option('-o, --output <file>', 'Output file')
  .option('--circular', 'Only show circular dependencies')
  .option('--external', 'Analyze external package usage')
  .option('--config <file>', 'Config file path')
  .action(depsCommand);

program.parse();
