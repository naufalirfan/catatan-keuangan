import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const rootDir = process.cwd();
const apiDir = path.join(rootDir, 'src', 'app', 'api');
const backupDir = path.join(rootDir, '.api-static-export-backup');
const nextDir = path.join(rootDir, '.next');
const outIndexFile = path.join(rootDir, 'out', 'index.html');

let movedApi = false;

function restoreApiDir() {
  if (!movedApi && !fs.existsSync(backupDir)) return;
  if (fs.existsSync(backupDir) && !fs.existsSync(apiDir)) {
    fs.renameSync(backupDir, apiDir);
    movedApi = false;
    console.log('[build-static] Restored src/app/api');
  }
}

process.on('SIGINT', () => {
  restoreApiDir();
  process.exit(130);
});

process.on('SIGTERM', () => {
  restoreApiDir();
  process.exit(143);
});

try {
  if (fs.existsSync(backupDir) && !fs.existsSync(apiDir)) {
    // Recover from an interrupted previous run before starting
    fs.renameSync(backupDir, apiDir);
  }

  if (fs.existsSync(apiDir)) {
    if (fs.existsSync(backupDir)) {
      throw new Error(`Backup directory already exists: ${backupDir}`);
    }
    fs.renameSync(apiDir, backupDir);
    movedApi = true;
    console.log('[build-static] Temporarily moved src/app/api for static export');
  }

  if (fs.existsSync(nextDir)) {
    fs.rmSync(nextDir, { recursive: true, force: true });
  }

  const nextBin = path.join(
    rootDir,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'next.cmd' : 'next'
  );

  const result = spawnSync(nextBin, ['build'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      STATIC_EXPORT: 'true',
    },
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
  } else if (!fs.existsSync(outIndexFile)) {
    console.error('[build-static] Static export finished, but out/index.html was not generated.');
    process.exitCode = 1;
  } else {
    console.log('[build-static] Offline static bundle ready in out/');
  }
} finally {
  restoreApiDir();
}
