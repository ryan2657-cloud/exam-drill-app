import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_PATH = path.join(__dirname, 'legacy_sample.json');

/**
 * 구버전 로컬 저장 데이터를 현재 스키마 형태로 안전하게 정규화(폴백/마이그레이션)합니다.
 * 신규 앱 제작 시 도메인 데이터 구조에 맞춰 이 함수를 확장하세요.
 */
function normalizeLegacyData(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const rawItems = Array.isArray(source.items) ? source.items : [];

  return {
    schemaVersion: typeof source.schemaVersion === 'number' ? source.schemaVersion : 1,
    title: typeof source.title === 'string' && source.title.trim() ? source.title : 'Untitled',
    items: rawItems
      .filter((item) => item && typeof item === 'object')
      .map((item, index) => ({
        id: typeof item.id === 'string' && item.id ? item.id : `migrated-${index + 1}`,
        text: typeof item.text === 'string' ? item.text : String(item.label ?? ''),
      })),
    updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : null,
  };
}

function main() {
  const rawText = fs.readFileSync(SAMPLE_PATH, 'utf8');
  const parsed = JSON.parse(rawText);
  const migrated = normalizeLegacyData(parsed);

  assert.equal(migrated.schemaVersion, 1, 'Missing schemaVersion must fall back to 1');
  assert.equal(migrated.title, 'Legacy Sample Data');
  assert.equal(migrated.items.length, 1);
  assert.deepEqual(migrated.items[0], {
    id: 'legacy-1',
    text: 'Sample item saved before schemaVersion existed',
  });

  // 폴백 방어: 손상되거나 빈 페이로드도 예외 없이 기본 구조로 복구되어야 함
  const fallback = normalizeLegacyData(null);
  assert.equal(fallback.schemaVersion, 1);
  assert.equal(fallback.title, 'Untitled');
  assert.deepEqual(fallback.items, []);

  console.log('[check-legacy] Legacy data compatibility test passed.');
}

main();
