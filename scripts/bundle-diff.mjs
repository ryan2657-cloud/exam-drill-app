import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUTPUT_FILE = 'repomix-output-diff.md';
const MAX_UNTRACKED_BYTES = 512 * 1024;

const BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.bmp', '.tiff', '.psd',
  '.mp4', '.mov', '.webm', '.mp3', '.wav',
  '.pdf', '.zip', '.tar', '.gz', '.7z',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.exe', '.dll', '.bin', '.db', '.sqlite', '.sqlite3',
]);

function runGit(args) {
  try {
    const stdout = execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 20 * 1024 * 1024,
    });
    return { ok: true, stdout, stderr: '' };
  } catch (error) {
    return {
      ok: false,
      stdout: typeof error.stdout === 'string' ? error.stdout : '',
      stderr: typeof error.stderr === 'string' ? error.stderr : String(error.message ?? error),
    };
  }
}

function normalizeRelPath(filePath) {
  return filePath.replace(/\\/g, '/').replace(/^\.\//, '');
}

function shouldExclude(relPath) {
  const normalized = normalizeRelPath(relPath);
  const segments = normalized.split('/');
  const baseName = segments[segments.length - 1] ?? '';

  if (segments.some((seg) => seg === '.git' || seg === 'node_modules' || seg === 'dist' || seg === 'build' || seg === 'out' || seg === 'coverage')) {
    return true;
  }
  if (baseName.startsWith('.env') || baseName.startsWith('repomix-output') || baseName === '.DS_Store') {
    return true;
  }
  const ext = path.extname(baseName).toLowerCase();
  if (BINARY_EXTENSIONS.has(ext)) {
    return true;
  }
  return false;
}

function parsePorcelainZ(output) {
  const entries = [];
  if (!output) return entries;

  const tokens = output.split('\0');
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (!token || token.length < 4) continue;

    const status = token.slice(0, 2);
    const filePath = normalizeRelPath(token.slice(3));

    // Rename or copy entries include an extra NUL-terminated original path right after.
    if (status[0] === 'R' || status[0] === 'C' || status[1] === 'R' || status[1] === 'C') {
      i += 1;
    }

    entries.push({ status, path: filePath });
  }
  return entries;
}

function isLikelyBinary(buffer) {
  const sampleLength = Math.min(buffer.length, 4096);
  for (let i = 0; i < sampleLength; i += 1) {
    if (buffer[i] === 0) return true;
  }
  return false;
}

function formatUntrackedSection(filePaths) {
  const blocks = [];
  for (const relPath of filePaths) {
    const absPath = path.resolve(relPath);
    if (!fs.existsSync(absPath)) continue;

    const stat = fs.statSync(absPath);
    if (!stat.isFile()) continue;

    if (stat.size > MAX_UNTRACKED_BYTES) {
      blocks.push(`### ${relPath}\n\n_(Skipped: ${stat.size} bytes exceeds ${MAX_UNTRACKED_BYTES} byte limit)_\n`);
      continue;
    }

    const buffer = fs.readFileSync(absPath);
    if (isLikelyBinary(buffer)) {
      blocks.push(`### ${relPath}\n\n_(Skipped: binary content detected)_\n`);
      continue;
    }

    const content = buffer.toString('utf8');
    blocks.push(`### ${relPath}\n\n\`\`\`\`text\n${content}${content.endsWith('\n') ? '' : '\n'}\`\`\`\`\n`);
  }
  return blocks.join('\n');
}

function main() {
  const repoCheck = runGit(['rev-parse', '--is-inside-work-tree']);
  if (!repoCheck.ok || repoCheck.stdout.trim() !== 'true') {
    console.log('[bundle:diff] Git 저장소가 아니므로 diff 번들 생성을 건너뜁니다.');
    return;
  }

  const statusRes = runGit(['status', '--porcelain=v1', '-uall', '-z']);
  if (!statusRes.ok) {
    console.log(`[bundle:diff] git status 확인에 실패해 번들 생성을 건너뜁니다: ${statusRes.stderr.trim()}`);
    return;
  }

  const workingEntries = parsePorcelainZ(statusRes.stdout).filter((entry) => !shouldExclude(entry.path));

  let mode = '';
  let changedFiles = [];
  let diffText = '';
  let untrackedSection = '';

  if (workingEntries.length > 0) {
    mode = 'working-tree';
    changedFiles = workingEntries.map((entry) => `${entry.status} ${entry.path}`);

    const trackedPaths = workingEntries
      .filter((entry) => entry.status !== '??')
      .map((entry) => entry.path);
    const untrackedPaths = workingEntries
      .filter((entry) => entry.status === '??')
      .map((entry) => entry.path);

    if (trackedPaths.length > 0) {
      const hasHead = runGit(['rev-parse', '--verify', 'HEAD']).ok;
      const diffArgs = hasHead
        ? ['diff', 'HEAD', '--', ...trackedPaths]
        : ['diff', '--cached', '--', ...trackedPaths];
      const diffRes = runGit(diffArgs);
      if (diffRes.ok) {
        diffText = diffRes.stdout.trim();
      }
    }

    if (untrackedPaths.length > 0) {
      untrackedSection = formatUntrackedSection(untrackedPaths);
    }
  } else {
    const hasPrevCommit = runGit(['rev-parse', '--verify', 'HEAD~1']).ok;
    if (!hasPrevCommit) {
      console.log('[bundle:diff] 변경된 파일 및 비교할 이전 커밋(HEAD~1)이 없어 diff 번들 생성을 건너뜁니다.');
      return;
    }

    const nameRes = runGit(['diff', '--name-only', '-z', 'HEAD~1', 'HEAD']);
    if (!nameRes.ok) {
      console.log('[bundle:diff] HEAD~1..HEAD diff 추출에 실패해 건너뜁니다.');
      return;
    }

    const commitFiles = nameRes.stdout
      .split('\0')
      .filter(Boolean)
      .map(normalizeRelPath)
      .filter((filePath) => !shouldExclude(filePath));

    if (commitFiles.length === 0) {
      console.log('[bundle:diff] HEAD~1..HEAD 사이에 번들 대상 변경 파일이 없어 건너뜁니다.');
      return;
    }

    mode = 'HEAD~1..HEAD';
    changedFiles = commitFiles;
    const diffRes = runGit(['diff', 'HEAD~1', 'HEAD', '--', ...commitFiles]);
    if (diffRes.ok) {
      diffText = diffRes.stdout.trim();
    }
  }

  const sections = [
    '# Repomix Diff Bundle',
    '',
    `- Generated: ${new Date().toISOString()}`,
    `- Source: ${mode}`,
    `- File count: ${changedFiles.length}`,
    '',
    '## Changed Files',
    ...changedFiles.map((item) => `- ${item}`),
    '',
  ];

  if (diffText) {
    sections.push('## Git Diff', '', '````diff', diffText, '````', '');
  }

  if (untrackedSection) {
    sections.push('## Untracked Files', '', untrackedSection);
  }

  fs.writeFileSync(path.resolve(OUTPUT_FILE), `${sections.join('\n').trimEnd()}\n`, 'utf8');
  console.log(`[bundle:diff] ${changedFiles.length}개 변경 파일 번들을 생성했습니다: ${OUTPUT_FILE} (${mode})`);
}

main();
