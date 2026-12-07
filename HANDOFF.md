<!-- 규칙: 누적 금지. 매번 50줄 이내로 전체 덮어쓰기 갱신한다. -->
# HANDOFF

## 1. 목표 및 현재 상태
- `feat/lecture-audio-revamp`에 AI 음성 인강 개편본(234건) 및 v3.5 규칙 개편본 안전 커밋·푸시 완료
- 다음 세션에서 3~5번 정비 작업(규칙·스킬 커밋, 핫리로드, Repomix 원클릭) 진행 준비 완료

## 2. 핵심 결정 사항
- 외부 배포 앱(`pages.yml`) 보호를 위해 `main`에 직접 커밋·푸시하지 않고 `feat/lecture-audio-revamp` 브랜치 사용
- `HANDOFF.md` 규칙을 50줄 이내 · 5개 섹션으로 통일(`GEMINI.md` + `.agents/skills/handoff/SKILL.md`)

## 3. 변경된 파일
- `.agents/rules/core-workflow.md`, `.agents/skills/handoff/SKILL.md`
- `public/lecture.html`, `public/data/lecture-scripts.json`, `public/audio/lecture/*`, `scripts/generate-lecture-audio.py`
- `BACKLOG.md`, `HANDOFF.md`

## 4. 막힌 문제 / 주의사항
- 외부 배포 앱 보호 원칙에 따라 `main` 브랜치에는 미반영 상태 (사용자 화면 확인 및 병합 승인 대기)

## 5. 다음 할 일 (우선순위 순)
1. [3~5번] `golden-app-template` 및 `exam-drill-app`(`feat/lecture-audio-revamp`)에 핫리로드(`serve.mjs`) + Repomix 원클릭 `.bat` 반영
2. [2번] GitHub `main` 브랜치 보호 설정 안내 및 `.github/workflows/pages.yml` CI 통과 후 배포 연동
3. [병합] `강의실행.bat`/`앱실행.bat` 화면·음성 확인 후 `feat/lecture-audio-revamp` → `main` PR 병합
