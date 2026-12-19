import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run this script through npm run dev.');
const children = ['apps/api', 'apps/web'].map(prefix =>
  spawn(process.execPath, [npm, 'run', 'dev'], {
    cwd: fileURLToPath(new URL(`../${prefix}/`, import.meta.url)), stdio: 'inherit',
    env: Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.toLowerCase().startsWith('npm_config_')))
  })
);
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  children.forEach(child => child.kill());
}
children.forEach(child => {
  child.on('error', error => { console.error(error); stop(1); });
  child.on('exit', code => stop(code ?? 1));
});
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
