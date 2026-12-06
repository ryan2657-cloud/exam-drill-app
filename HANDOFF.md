<!-- 규칙: 누적 금지. 매번 30줄 이내로 전체 덮어쓰기 갱신한다. -->
# HANDOFF

## 현재 목표
- SPEC.md 최신화 및 프로젝트 주요 문서(README, BACKLOG, HANDOFF, 규칙·메타) 정합성 점검 완료

## 완료 항목
- SPEC.md 전면 최신화: 0~3단계·필수 도표·통합 검색·다크 모드·PWA·GitHub Pages·AI 음성 인강, 전체 JSON/localStorage 스키마, 위성항법 1차 데이터 현황(19/65/62/4) 및 검증 규칙 반영
- 템플릿 잔재 정리: README.md 프로젝트 안내서 작성, BACKLOG.md 실태 반영, package.json 프로젝트명(`exam-drill-app`)·설명 정비
- `.agents` 규칙·스킬 및 GitHub Actions(`ci.yml`, `pages.yml`)·캐시 버전(`v10`) 이상 없음 확인 및 `npm run check` 통과

## 진행 중·막힌 점
- 로컬 작업트리에 미커밋 상태의 AI 인강 개편본(`public/lecture.html`, `public/data/lecture-scripts.json`, `public/audio/lecture/`, `scripts/generate-lecture-audio.py`)이 남아 있으며 이번 문서 커밋에는 포함하지 않고 보존함

## 다음 1순위 작업
- 로컬 AI 인강 개편본 화면·음성 최종 확인 후 커밋/배포 동기화 또는 신규 과목 추가
