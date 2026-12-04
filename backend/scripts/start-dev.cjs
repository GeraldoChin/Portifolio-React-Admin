const { spawn } = require('node:child_process');

const cliPath = require.resolve('@nestjs/cli/bin/nest.js');
const nodeOptions = (process.env.NODE_OPTIONS || '').split(/\s+/).filter(Boolean);
if (
  process.allowedNodeEnvironmentFlags.has('--use-system-ca') &&
  !nodeOptions.includes('--use-system-ca')
) {
  nodeOptions.push('--use-system-ca');
}

const child = spawn(process.execPath, [cliPath, 'start', '--watch'], {
  stdio: 'inherit',
  env: { ...process.env, NODE_OPTIONS: nodeOptions.join(' ') },
});

child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
