import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  normalizeSubjectData,
  normalizeSubjectsIndex,
} from '../public/js/dataLoader.js';
import {
  buildExamPaper,
  filterQuestionsByChapters,
  gradeExamPaper,
  gradeQuestion,
  shuffleArray,
} from '../public/js/quizEngine.js';
import {
  CURRENT_SCHEMA_VERSION,
  DEFAULT_LEGACY_SUBJECT_ID,
  normalizeStorageState,
} from '../public/js/storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SAMPLE_PATH = path.join(__dirname, 'legacy_sample.json');

function createDeterministicRng(seed = 42) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function testLegacyStorageMigration() {
  const rawText = fs.readFileSync(SAMPLE_PATH, 'utf8');
  const parsed = JSON.parse(rawText);
  const migrated = normalizeStorageState(parsed);

  assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.equal(migrated.selectedSubjectId, 'satellite-nav-2026');

  const progress = migrated.subjects['satellite-nav-2026'];
  assert.ok(progress, 'Legacy flat payload must migrate under subject map');
  assert.deepEqual(progress.selectedChapterIds, ['ch09', 'ch10']);
  assert.deepEqual(progress.wrongIds, ['e-09-01', 'e-11-01']);
  assert.deepEqual(progress.bookmarkIds, ['c-10-01', 'e-13-01']);
  assert.deepEqual(progress.completedConceptIds, ['c-09-01']);

  // 초기 템플릿 형태({ items: [{ id, text }] }) 호환 방어
  const templateLegacy = normalizeStorageState({
    title: 'Legacy Sample Data',
    items: [{ id: 'legacy-1', text: 'Sample item saved before schemaVersion existed' }],
  });
  assert.equal(templateLegacy.schemaVersion, 1);
  assert.deepEqual(
    templateLegacy.subjects[DEFAULT_LEGACY_SUBJECT_ID].bookmarkIds,
    ['legacy-1']
  );

  // 손상된 JSON 문자열 및 null 폴백 방어
  for (const invalid of [null, undefined, '{broken json', 123, []]) {
    const fallback = normalizeStorageState(invalid);
    assert.equal(fallback.schemaVersion, 1);
    assert.equal(fallback.selectedSubjectId, null);
    assert.deepEqual(fallback.subjects, {});
  }
}

function testDataLoadersAndQuizEngine() {
  const subjectsRaw = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'subjects.json'), 'utf8')
  );
  const subjectsIndex = normalizeSubjectsIndex(subjectsRaw);
  assert.equal(subjectsIndex.subjects.length >= 1, true);
  assert.equal(subjectsIndex.subjects[0].id, 'satellite-nav-2026');
  assert.equal(subjectsIndex.subjects[0].examConfig.totalQuestions, 20);

  const subjectRaw = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'public', 'data', 'satellite-nav.json'), 'utf8')
  );
  const subjectData = normalizeSubjectData(subjectRaw);
  assert.equal(subjectData.chapters.length, 6);
  assert.equal(subjectData.diagrams.length, 4);

  // 단원 필터링 검증
  const ch09And10 = filterQuestionsByChapters(subjectData.examQuestions, ['ch09', 'ch10']);
  assert.equal(ch09And10.length, 2);

  // 셔플 불변성 검증
  const originalIds = subjectData.chapters.map((c) => c.id);
  const shuffledIds = shuffleArray(originalIds, createDeterministicRng(7));
  assert.deepEqual(originalIds, ['ch09', 'ch10', 'ch11', 'ch12', 'ch13', 'ch15']);
  assert.deepEqual([...shuffledIds].sort(), [...originalIds].sort());

  // 60/40 비율 출제 검증 (20문항 미만 풀 → 가능한 최대치 근사 추출)
  const smallPaper = buildExamPaper(
    subjectData.examQuestions,
    subjectsIndex.subjects[0].examConfig,
    createDeterministicRng(11)
  );
  assert.equal(smallPaper.length, subjectData.examQuestions.length);

  // 20문항 이상 풀에서 정확히 12 multi_correct + 8 single_negative 추출 검증
  const largePool = [];
  for (let i = 0; i < 15; i += 1) {
    largePool.push({ ...subjectData.examQuestions[0], id: `mc-${i}`, type: 'multi_correct' });
    largePool.push({ ...subjectData.examQuestions[2], id: `sn-${i}`, type: 'single_negative' });
  }
  const fullPaper = buildExamPaper(
    largePool,
    subjectsIndex.subjects[0].examConfig,
    createDeterministicRng(99)
  );
  assert.equal(fullPaper.length, 20);
  assert.equal(fullPaper.filter((q) => q.type === 'multi_correct').length, 12);
  assert.equal(fullPaper.filter((q) => q.type === 'single_negative').length, 8);

  // 채점 규칙 검증: multi_correct 부분 점수 없음
  const multiQ = subjectData.examQuestions.find((q) => q.type === 'multi_correct');
  assert.equal(gradeQuestion(multiQ, ['a', 'b']).isCorrect, true);
  assert.equal(gradeQuestion(multiQ, ['a']).isCorrect, false);
  assert.equal(gradeQuestion(multiQ, ['a', 'b', 'c']).isCorrect, false);

  // 채점 규칙 검증: single_negative 단일 정답
  const singleQ = subjectData.examQuestions.find((q) => q.type === 'single_negative');
  assert.equal(gradeQuestion(singleQ, ['a']).isCorrect, true);
  assert.equal(gradeQuestion(singleQ, ['b']).isCorrect, false);
  assert.equal(gradeQuestion(singleQ, ['a', 'b']).isCorrect, false);

  // 채점 규칙 검증: ox
  const oxQ = subjectData.conceptQuestions.find((q) => q.type === 'ox');
  assert.equal(gradeQuestion(oxQ, 'O').isCorrect, true);
  assert.equal(gradeQuestion(oxQ, 'X').isCorrect, false);

  // 전체 시험지 채점 검증
  const graded = gradeExamPaper([multiQ, singleQ], {
    [multiQ.id]: ['a', 'b'],
    [singleQ.id]: ['b'],
  });
  assert.equal(graded.total, 2);
  assert.equal(graded.correctCount, 1);
  assert.equal(graded.wrongCount, 1);
  assert.equal(graded.scorePercent, 50);
  assert.deepEqual(graded.wrongIds, [singleQ.id]);
  assert.equal(graded.results[0].choiceReviews.length, 4);
}

function main() {
  testLegacyStorageMigration();
  testDataLoadersAndQuizEngine();
  console.log('[check-legacy] Legacy storage & M1 engine checks passed.');
}

main();
