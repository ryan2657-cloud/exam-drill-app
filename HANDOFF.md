<!-- 규칙: 누적 금지. 매번 50줄 이내로 전체 덮어쓰기 갱신한다. -->
# HANDOFF

## 1. 목표 및 현재 상태
- 작업 브랜치(`feat/lecture-audio-revamp`)에 미커밋 AI 인강 개편본 및 v3.5 규칙 개편본 안전 체크포인트 확보 완료 (`npm run check` 통과)

## 2. 핵심 결정 사항
- 외부 배포 앱 보호 원칙에 따라 `main` 직접 반영 대신 작업 브랜치(`feat/lecture-audio-revamp`)에 체크포인트 분리 커밋(`9cdf1d6`, `4e353b9`)

## 3. 변경된 파일
- `.agents/rules/core-workflow.md` (v3.5 작업 단위·체크포인트 트랙 반영)
- AI 음성 인강 개편본 234건(197개 오디오·스크립트·`lecture.html`·생성 스크립트)
- `HANDOFF.md`, `BACKLOG.md`

## 4. 막힌 문제 / 주의사항
- 외부 배포 앱 보호 원칙에 따라 `main` 브랜치에는 미반영 상태 (사용자 화면 확인 및 병합 승인 대기)

## 5. 다음 할 일 (우선순위 순)
1. 인강 화면·음성 최종 확인 후 `main` PR 병합 여부 결정
2. GitHub `main` 브랜치 보호 설정 + `pages.yml` CI 선행 연동 진행
