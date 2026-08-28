import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);

export function isBrowserInstalled(): boolean {
  try {
    return existsSync(chromium.executablePath());
  } catch {
    return false;
  }
}

export function installBrowser(onLog: (line: string) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const cliPath = path.join(path.dirname(require.resolve('playwright/package.json')), 'cli.js');

    const child = spawn(process.execPath, [cliPath, 'install', 'chromium'], {
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    });

    child.stdout?.on('data', (chunk: Buffer) => onLog(chunk.toString().trim()));
    child.stderr?.on('data', (chunk: Buffer) => onLog(chunk.toString().trim()));
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Chromium 브라우저 설치에 실패했습니다 (종료 코드 ${code}).`));
      }
    });
  });
}

export async function ensureBrowserInstalled(onLog: (line: string) => void): Promise<void> {
  if (isBrowserInstalled()) {
    return;
  }

  onLog('번역에 필요한 브라우저를 준비하는 중입니다 (최초 1회, 인터넷 연결 필요)...');
  await installBrowser(onLog);
  onLog('브라우저 준비가 완료되었습니다.');
}
