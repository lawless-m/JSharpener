import * as fs from 'fs';
import { ProjectAnalyzer } from '../../analyzer';
import { TreeShaker } from '../../treeshaker';
import { loadConfig } from '../../utils/config';
import { OutputFormatter } from '../../utils/output';

export async function treeshakeCommand(
  path: string,
  options: {
    output?: string;
    entry?: string[];
    format?: string;
    config?: string;
  }
) {
  try {
    console.log('Finding unused code...');

    const config = loadConfig(options.config, path);

    if (options.entry) {
      config.entryPoints = options.entry;
    }

    const analyzer = new ProjectAnalyzer(config);
    const analysis = await analyzer.analyze();

    const shaker = new TreeShaker(analysis);
    const report = shaker.findUnusedCode(config.entryPoints.length > 0 ? config.entryPoints : undefined);

    if (options.output) {
      if (options.format === 'json') {
        fs.writeFileSync(options.output, JSON.stringify(report, null, 2));
      } else {
        fs.writeFileSync(options.output, OutputFormatter.formatUnusedCodeReport(report));
      }
      console.log(`Report saved to ${options.output}`);
    } else {
      console.log(OutputFormatter.formatUnusedCodeReport(report));
    }
  } catch (error) {
    console.error('Error during tree shaking:', error);
    process.exit(1);
  }
}
