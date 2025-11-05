import * as fs from 'fs';
import { ProjectAnalyzer } from '../../analyzer';
import { loadConfig } from '../../utils/config';
import { OutputFormatter } from '../../utils/output';

export async function analyzeCommand(
  path: string,
  options: {
    output?: string;
    include?: string[];
    exclude?: string[];
    config?: string;
  }
) {
  try {
    console.log('Analyzing project...');

    const config = loadConfig(options.config, path);

    if (options.include) {
      config.include = options.include;
    }
    if (options.exclude) {
      config.exclude = options.exclude;
    }

    const analyzer = new ProjectAnalyzer(config);
    const analysis = await analyzer.analyze();

    if (options.output) {
      // Save as JSON
      const output = {
        summary: {
          files: analysis.files.size,
          functions: Array.from(analysis.files.values()).reduce(
            (sum, file) => sum + file.functions.length,
            0
          ),
          classes: Array.from(analysis.files.values()).reduce(
            (sum, file) => sum + file.classes.length,
            0
          ),
          imports: Array.from(analysis.files.values()).reduce(
            (sum, file) => sum + file.imports.length,
            0
          ),
          exports: Array.from(analysis.files.values()).reduce(
            (sum, file) => sum + file.exports.length,
            0
          ),
        },
        files: Array.from(analysis.files.entries()).map(([path, file]) => ({
          path,
          ...file,
        })),
      };

      fs.writeFileSync(options.output, JSON.stringify(output, null, 2));
      console.log(`Analysis saved to ${options.output}`);
    } else {
      // Print summary to console
      console.log(OutputFormatter.formatProjectSummary(analysis));
    }
  } catch (error) {
    console.error('Error during analysis:', error);
    process.exit(1);
  }
}
