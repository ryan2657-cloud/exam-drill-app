<!-- 규칙: 누적 금지. 매번 50줄 이내로 전체 덮어쓰기 갱신한다. -->
# HANDOFF

## 1. 목표 및 현재 상태
- 3~5번 정비 작업 완료: v3.5 규칙 정합성 확인, 무의존성 핫리로드(`serve.mjs` + `sw.js` SSE 우회), Repomix 원클릭 번들·클립보드 복사 `.bat` 추가 및 `feat/lecture-audio-revamp` 커밋·푸시 완료

## 2. 핵심 결정 사항
- 외부 배포 앱(`pages.yml`) 보호를 위해 `main` 직푸시 금지(`feat/lecture-audio-revamp` 브랜치 유지)
- `serve.mjs` SSE(`/__hot_reload`) 핫리로드 추가 및 `sw.js`(`v11`)에서 `/__hot_reload` 캐시·가로채기 우회 적용
- `.bat` 파일은 ASCII+CRLF 래퍼로 유지하고 한글 안내·UTF-8 클립보드 복사는 `scripts/bundle-copy.mjs`에서 일괄 처리

## 3. 변경된 파일
- `scripts/serve.mjs`, `public/sw.js`, `앱실행.bat`, `강의실행.bat`
- `scripts/bundle-copy.mjs`, `번들복사_전체.bat`, `번들복사_변경분.bat`
- `package.json`, `README.md`, `HANDOFF.md`

## 4. 막힌 문제 / 주의사항
- 외부 배포 앱 보호 원칙에 따라 `main` 브랜치에는 미반영 상태 (사용자 화면·음성 확인 및 병합 승인 대기)

## 5. 다음 할 일 (우선순위 순)
1. `앱실행.bat` / `강의실행.bat` 화면·음성·핫리로드 및 `번들복사_*.bat` 동작 확인
2. [2번] GitHub `main` 브랜치 보호 설정 안내 및 `.github/workflows/pages.yml` CI 통과 후 배포 연동
3. [병합] 사용자 승인 후 `feat/lecture-audio-revamp` → `main` PR 병합 및 배포
