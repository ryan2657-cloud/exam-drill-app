import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function printUsage() {
  console.error('사용법: node scripts/bundle-copy.mjs <full|diff> [--no-copy] [--no-pause]');
}

function parseArgs(argv) {
  let mode = '';
  let noCopy = false;

  for (const arg of argv) {
    if (arg === '--no-copy') {
      noCopy = true;
    } else if (arg === '--no-pause') {
      // .bat 래퍼에서 pause 생략용으로 소비하는 플래그
    } else if (!arg.startsWith('-') && !mode) {
      mode = arg;
    }
  }

  return { mode, noCopy };
}

function runFullBundle(outputPath) {
  fs.rmSync(outputPath, { force: true });
  if (process.platform === 'win32') {
    execFileSync('cmd.exe', ['/d', '/c', 'npx -y repomix'], {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    });
  } else {
    execFileSync('npx', ['-y', 'repomix'], {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    });
  }
}

function runDiffBundle(outputPath) {
  fs.rmSync(outputPath, { force: true });
  const diffScript = path.join(__dirname, 'bundle-diff.mjs');
  execFileSync(process.execPath, [diffScript], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });
}

function copyFileToClipboard(filePath) {
  if (process.platform === 'win32') {
    execFileSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        'Set-Clipboard -Value ([System.IO.File]::ReadAllText($env:BUNDLE_COPY_PATH, [System.Text.Encoding]::UTF8))',
      ],
      {
        cwd: ROOT_DIR,
        env: { ...process.env, BUNDLE_COPY_PATH: filePath },
        stdio: 'inherit',
      }
    );
    return;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  if (process.platform === 'darwin') {
    execFileSync('pbcopy', [], { input: content, encoding: 'utf8', stdio: ['pipe', 'inherit', 'inherit'] });
    return;
  }

  try {
    execFileSync('xclip', ['-selection', 'clipboard'], {
      input: content,
      encoding: 'utf8',
      stdio: ['pipe', 'inherit', 'inherit'],
    });
  } catch {
    execFileSync('xsel', ['--clipboard', '--input'], {
      input: content,
      encoding: 'utf8',
      stdio: ['pipe', 'inherit', 'inherit'],
    });
  }
}

function main() {
  const { mode, noCopy } = parseArgs(process.argv.slice(2));
  if (mode !== 'full' && mode !== 'diff') {
    printUsage();
    process.exit(1);
  }

  const isFull = mode === 'full';
  const outputName = isFull ? 'repomix-output.xml' : 'repomix-output-diff.md';
  const outputPath = path.resolve(ROOT_DIR, outputName);
  const label = isFull ? '전체 번들' : '최근 변경분(Diff) 번들';

  try {
    if (isFull) {
      runFullBundle(outputPath);
    } else {
      runDiffBundle(outputPath);
    }
  } catch (error) {
    console.error(`[bundle-copy] ${label} 생성에 실패했습니다: ${error.message}`);
    process.exit(1);
  }

  if (!fs.existsSync(outputPath)) {
    if (!isFull) {
      console.log('[bundle-copy] 복사할 최근 변경분이 없어 클립보드 복사를 건너뛰었습니다.');
      return;
    }
    console.error(`[bundle-copy] 오류: ${outputName} 파일이 생성되지 않았습니다.`);
    process.exit(1);
  }

  const content = fs.readFileSync(outputPath, 'utf8');
  const bytes = Buffer.byteLength(content, 'utf8');
  if (bytes === 0) {
    console.error(`[bundle-copy] 오류: ${outputName} 파일이 비어 있습니다.`);
    process.exit(1);
  }

  if (!noCopy) {
    try {
      copyFileToClipboard(outputPath);
    } catch (error) {
      console.error(`[bundle-copy] 클립보드 복사에 실패했습니다: ${error.message}`);
      process.exit(1);
    }
  }

  const kb = (bytes / 1024).toFixed(1);
  const lineCount = content.split(/\r?\n/).length;
  const charCount = content.length.toLocaleString('en-US');

  console.log('====================================================');
  console.log(`  Repomix ${label} 준비 완료`);
  console.log(`  파일: ${outputName}`);
  console.log(`  크기: ${kb} KB / ${lineCount.toLocaleString('en-US')}줄 / ${charCount}자`);
  if (noCopy) {
    console.log('  [--no-copy] 클립보드 복사를 건너뛰었습니다.');
  } else {
    console.log('  클립보드에 자동 복사되었습니다. AI 채팅창에 Ctrl+V로 바로 붙여넣으세요.');
  }
  console.log('====================================================');
}

main();
