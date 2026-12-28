// MIT License - ClawHunt #11000 E2E runner invoking Python Playwright headless script
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const r = spawnSync('python', ['-X', 'utf8', 'tests/_dash_pw.py'], {
  encoding: 'utf-8',
  env: { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' },
  creationflags: 0x08000000
});
if (r.stdout) process.stdout.write(r.stdout);
if (r.stderr) process.stderr.write(r.stderr);
if (r.error) { console.error(r.error); process.exit(1); }
if (r.status !== 0) process.exit(r.status || 1);
