import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'out', 'coverage']);
const JS_EXTENSIONS = new Set(['.js', '.mjs', '.cjs']);

function collectFiles(dirPath, result = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('repomix-output')) continue;

    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      collectFiles(fullPath, result);
    } else if (entry.isFile()) {
      result.push(fullPath);
    }
  }
  return result;
}

function checkJsSyntax(files) {
  let checked = 0;
  for (const filePath of files) {
    const ext = path.extname(filePath).toLowerCase();
    if (!JS_EXTENSIONS.has(ext)) continue;

    execFileSync(process.execPath, ['--check', filePath], { stdio: 'inherit' });
    checked += 1;
  }
  return checked;
}

function checkJsonSyntax(files) {
  let checked = 0;
  for (const filePath of files) {
    if (path.extname(filePath).toLowerCase() !== '.json') continue;

    const raw = fs.readFileSync(filePath, 'utf8');
    try {
      JSON.parse(raw);
    } catch (error) {
      const rel = path.relative(ROOT_DIR, filePath);
      throw new Error(`Invalid JSON in ${rel}: ${error.message}`);
    }
    checked += 1;
  }
  return checked;
}

function main() {
  const allFiles = collectFiles(ROOT_DIR);

  const jsCount = checkJsSyntax(allFiles);
  console.log(`[check] JS syntax OK (${jsCount} files)`);

  const jsonCount = checkJsonSyntax(allFiles);
  console.log(`[check] JSON syntax OK (${jsonCount} files)`);

  const legacyTestPath = path.join(ROOT_DIR, 'tests', 'check-legacy.mjs');
  execFileSync(process.execPath, [legacyTestPath], { stdio: 'inherit' });

  console.log('[check] All read-only checks passed.');
}

main();
