import * as fs from 'fs';
import { ProjectAnalyzer } from '../../analyzer';
import { GraphGenerator } from '../../graph';
import { loadConfig } from '../../utils/config';

export async function callgraphCommand(
  path: string,
  options: {
    output?: string;
    function?: string;
    reverse?: boolean;
    depth?: string;
    moduleLevel?: boolean;
    config?: string;
  }
) {
  try {
    console.log('Generating call graph...');

    const config = loadConfig(options.config, path);
    const analyzer = new ProjectAnalyzer(config);
    const analysis = await analyzer.analyze();

    const generator = new GraphGenerator(analysis);
    const dot = generator.generateDOT({
      focus: options.function,
      reverse: options.reverse,
      depth: parseInt(options.depth || '10'),
      moduleLevel: options.moduleLevel,
    });

    if (options.output) {
      fs.writeFileSync(options.output, dot);
      console.log(`Call graph saved to ${options.output}`);
      console.log('To visualize: dot -Tsvg', options.output, '-o output.svg');
    } else {
      console.log(dot);
    }
  } catch (error) {
    console.error('Error generating call graph:', error);
    process.exit(1);
  }
}
