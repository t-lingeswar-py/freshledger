import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const commands = {
  setup: [['api', 'ci'], ['web', 'ci']],
  build: [['web', 'run', 'build']],
  start: [['api', 'run', 'start']],
  seed: [['api', 'run', 'seed']],
  test: [['api', 'test'], ['web', 'test']],
  browser: [['web', 'run', 'build'], ['api', 'run', 'test:browser']],
  screenshots: [['web', 'run', 'build'], ['api', 'run', 'screenshots']]
};
const steps = commands[process.argv[2]];
if (!steps || !process.env.npm_execpath) throw new Error('Run a supported command through npm.');
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.toLowerCase().startsWith('npm_config_')));

for (const [app, ...args] of steps) {
  const cwd = fileURLToPath(new URL(`../apps/${app}/`, import.meta.url));
  const code = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [process.env.npm_execpath, ...args], { cwd, env, stdio: 'inherit' });
    child.once('error', reject);
    child.once('exit', result => resolve(result ?? 1));
  });
  if (code !== 0) {
    process.exitCode = code;
    break;
  }
}
