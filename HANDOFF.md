<!-- 규칙: 누적 금지. 매번 30줄 이내로 전체 덮어쓰기 갱신한다. -->
# HANDOFF

## 현재 목표
- 다과목 시험 대비 개념·실전 드릴 정적 웹앱 완성 및 멀티 기기 배포

## 완료 항목
- 위성항법 106문항 스키마 무결성 점검 완료 및 `앱실행.bat`·`scripts/serve.mjs` 구축
- 모바일/타 기기 접속·설치용 PWA(`manifest.webmanifest`, `sw.js`, `icon.svg`) 및 GitHub Pages 자동 배포(`.github/workflows/pages.yml`) 추가
- `npm run check` 통과

## 진행 중·막힌 점
- GitHub 저장소 Settings → Pages → Source를 `GitHub Actions`로 1회 선택하면 영구 URL 활성화

## 다음 1순위 작업
- 사용자 실사용 피드백 반영 또는 타 과목 JSON 데이터 추가 확장
