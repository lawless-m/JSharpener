import * as fs from 'fs';
import { ProjectAnalyzer } from '../../analyzer';
import { DependencyAnalyzer } from '../../dependencies';
import { loadConfig } from '../../utils/config';
import { OutputFormatter } from '../../utils/output';

export async function depsCommand(
  path: string,
  options: {
    output?: string;
    circular?: boolean;
    external?: boolean;
    config?: string;
  }
) {
  try {
    console.log('Analyzing dependencies...');

    const config = loadConfig(options.config, path);
    const analyzer = new ProjectAnalyzer(config);
    const analysis = await analyzer.analyze();

    const depAnalyzer = new DependencyAnalyzer(analysis);
    const depAnalysis = depAnalyzer.analyze();

    if (options.output) {
      fs.writeFileSync(options.output, JSON.stringify(depAnalysis, null, 2));
      console.log(`Dependency analysis saved to ${options.output}`);
    } else {
      console.log(OutputFormatter.formatDependencyAnalysis(depAnalysis));
    }
  } catch (error) {
    console.error('Error analyzing dependencies:', error);
    process.exit(1);
  }
}
