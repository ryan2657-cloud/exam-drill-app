# 시험 대비 개념 · 실전 드릴 앱 (`study-exam-drill`)

백엔드 서버·로그인·외부 유료 API 없이 브라우저만으로 동작하는 **다과목 공용 개념 암기 및 실전 변형 모의고사 정적 웹앱**입니다.  
1차로 **위성항법 기말고사(9~13, 15장 + 중간고사 고오답률 Top 8)** 데이터가 탑재되어 있으며, JSON 파일만 추가하면 다른 전공·교양 과목으로 확장할 수 있습니다.

---

## 빠른 실행 (Windows 원클릭)

- **메인 시험 대비 앱 실행:** 프로젝트 폴더의 `앱실행.bat` 더블클릭
- **AI 음성 인강 뷰어 실행:** 프로젝트 폴더의 `강의실행.bat` 더블클릭
- **원클릭 코드 번들 복사:** `번들복사_전체.bat`(전체 코드) 또는 `번들복사_변경분.bat`(최근 변경분) 더블클릭 → 클립보드 자동 복사
- 실행 시 로컬 정적 서버가 빈 포트를 자동으로 찾아 켜지고 기본 브라우저로 화면이 열리며, `public/` 파일 저장 시 브라우저가 자동 새로고침(핫리로드)됩니다. (Node.js 설치 필요)
- **온라인 / 모바일 PWA:** GitHub Pages 배포 주소에서 바로 접속하거나 모바일 브라우저의 "홈 화면에 추가"로 앱처럼 설치해 사용할 수 있습니다.

---

## 핵심 학습 흐름

1. **0단계 · 핵심 개념 정리:** 단원별 핵심 요약, `부주제:` 볼드 정리, 비교표, **빨간 글씨 오답 함정 강조**, 함정 모아보기, 암기 체크.
2. **1단계 · 개념 암기 드릴:** O/X 퀴즈(39문항) + 개념 4지선다(26문항) 즉시 채점·해설, 0단계 개념과 1:1 사이드 패널 연동.
3. **2단계 · 실전 변형 풀이:** 62문항 풀에서 복수정답(60%) · 단일부정(40%) 비율로 매 회차 선지 셔플 출제. `한 문제씩 바로 채점`과 `일괄 모의고사(20문항)` 전환, 정답 개수 표시 OFF/ON 토글, 막힐 때 힌트(관련 개념) 열람 및 자동 저장.
4. **3단계 · 오답 · 북마크 · 힌트 집중 복습:** 오답·북마크·힌트 3종 복습, 한 문제씩/전체 목록 보기, 단원 필터, 재풀이 해제 및 개별 삭제.
5. **필수 도표 · 그림 뷰어:** BPSK 위상 반전, Gold Code 상관도, QZSS 비대칭 8자 궤도, SOFAR 축 등 4대 핵심 SVG 도표 모음 및 문항 내 모달 열람.
6. **보조 기능:** 키워드 통합 검색, 라이트/다크 모드 전환, AI 음성 인강 뷰어(`public/lecture.html`, 0단계 개념 19개 + 1단계 드릴 65개 총 84슬라이드).

---

## 프로젝트 구조

```text
study-exam-drill/
├── 앱실행.bat                   # 메인 앱 원클릭 실행기
├── 강의실행.bat                 # AI 음성 인강 원클릭 실행기
├── 번들복사_전체.bat            # Repomix 전체 번들 생성 및 클립보드 복사
├── 번들복사_변경분.bat          # 최근 변경분(Diff) 번들 생성 및 클립보드 복사
├── SPEC.md                      # 전체 기능 · 데이터 스키마 · 검증 명세서
├── HANDOFF.md                   # 최신 작업 인계 요약 (50줄 이내 유지)
├── BACKLOG.md                   # 삭제/수정/추가 대기 항목 관리
├── public/                      # GitHub Pages 배포 루트 (정적 자산)
│   ├── index.html               # 메인 학습 앱
│   ├── lecture.html             # AI 음성 인강 뷰어
│   ├── styles.css               # 라이트/다크 테마 스타일
│   ├── manifest.webmanifest     # PWA 매니페스트
│   ├── sw.js                    # PWA 서비스 워커 (네트워크 우선 캐시)
│   ├── data/
│   │   ├── subjects.json        # 과목 인덱스
│   │   ├── satellite-nav.json   # 위성항법 과목 데이터
│   │   └── lecture-scripts.json # AI 인강 슬라이드·판서·음성 대본
│   ├── audio/lecture/           # 사전 생성된 강의 MP3 오디오
│   └── js/
│       ├── app.js               # 화면 상태·렌더링 제어
│       ├── dataLoader.js        # 과목/데이터 로딩 및 정규화
│       ├── quizEngine.js        # 셔플·비율 출제·채점 순수 엔진
│       ├── storage.js           # localStorage v1 영속화 및 구버전 마이그레이션
│       ├── studyFormatter.js    # 0단계 개념·함정 강조 포매터
│       └── diagrams.js          # 필수 SVG 도표 렌더러
├── scripts/
│   ├── serve.mjs                # 로컬 정적 서버 (포트 자동 회피 + SSE 핫리로드)
│   ├── check.mjs                # JS/JSON 구문 및 무결성 일괄 검증
│   ├── bundle-diff.mjs          # 변경분 diff 번들 생성기
│   ├── bundle-copy.mjs          # 전체/Diff 번들 생성 및 클립보드 자동 복사
│   └── generate-lecture-audio.py # 오프라인 edge-tts 강의 MP3 생성 스크립트
└── tests/
    ├── check-legacy.mjs         # 호환성·데이터 무결성·채점·포매터 자동 테스트
    └── legacy_sample.json       # 구버전 로컬 저장 데이터 호환 검증 픽스처
```

---

## 새 과목 추가 방법

1. `public/data/<새과목>.json` 파일을 [`SPEC.md`](./SPEC.md#42-과목-데이터-publicdatasubjectjson)의 스키마에 맞춰 작성합니다. (`studyNotes`가 없어도 빈 배열로 안전하게 동작합니다.)
2. `public/data/subjects.json`의 `subjects` 배열에 새 과목 메타정보(`id`, `title`, `description`, `dataPath`, `examConfig`)를 추가합니다.
3. 로컬 검증으로 문법 및 참조 무결성을 확인한 뒤 배포합니다.

---

## 검증 및 배포

- **자동 검증:** `npm run check` (CI `.github/workflows/ci.yml`에서 푸시/PR마다 자동 실행)
- **정적 배포:** `main` 브랜치 푸시 시 `.github/workflows/pages.yml`이 `./public` 폴더를 GitHub Pages로 자동 배포
- **주요 문서:** [`SPEC.md`](./SPEC.md) · [`HANDOFF.md`](./HANDOFF.md) · [`BACKLOG.md`](./BACKLOG.md)
