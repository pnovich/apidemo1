import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const backend = fileURLToPath(new URL('../../backend/', import.meta.url));
const command = process.platform === 'win32' ? process.env.ComSpec || 'cmd.exe' : './mvnw';
const args = process.platform === 'win32'
  ? ['/d', '/s', '/c', 'mvnw.cmd -q -DskipTests package']
  : ['-q', '-DskipTests', 'package'];

const result = spawnSync(command, args, { cwd: backend, stdio: 'inherit' });
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
