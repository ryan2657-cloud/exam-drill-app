# SPEC.md — 다과목 공용 개념 암기 및 실전 변형 퀴즈 웹앱 (1차: 위성항법)

> **최종 기준일:** 2026-12-06 (현재 구현 코드 · 데이터 · 테스트 · 배포 구성 기준)

## 1. 목적 및 실행 환경 (Why & Environment)
- **핵심 목적:** 1차로 위성항법 기말고사(복수정답 60% · 단일부정 40% · 6대 오답 공식)를 체계적으로 대비하고, 이후 다른 전공·교양 과목의 JSON 데이터 파일만 추가·교체해 재사용할 수 있는 개인용 시험 대비 웹앱을 구축한다.
- **실행 환경 (추가 비용 0원 · 무의존성 정적 웹앱):**
  - 외부 런타임 라이브러리·빌드 도구·백엔드 서버·로그인·런타임 AI API 호출 없이 순수 HTML/CSS/ES Modules(`public/`)로 동작한다.
  - PC·모바일 반응형 UI 및 **PWA(Progressive Web App)** 설치·오프라인 캐시(`public/manifest.webmanifest`, `public/sw.js`, `public/icon.svg`)를 지원한다.
  - **로컬 실행:** 프로젝트 루트의 윈도우 원클릭 실행 파일(`앱실행.bat`, `강의실행.bat`)을 통해 Node.js 내장 정적 서버(`scripts/serve.mjs`, `127.0.0.1:4173`부터 포트 충돌 자동 회피)를 구동하고 기본 브라우저를 자동으로 연다.
  - **웹 배포:** `main` 브랜치 푸시 시 GitHub Actions(`.github/workflows/pages.yml`)로 `./public` 디렉터리를 **GitHub Pages**에 자동 배포한다.
- **데이터 영속성:** 모든 학습 기록(선택 단원, 오답, 북마크, 힌트, 개념 드릴 완료, 핵심 개념 암기 체크)과 화면 테마는 브라우저 `localStorage`에 저장한다.

---

## 2. 구현 기능 명세 (What)

### 2.1 헤더 · 과목 전환 · 통합 검색 · 단원 필터
- **과목 전환:** `public/data/subjects.json`을 읽어 헤더 드롭다운(`#subject-select`)으로 과목을 전환한다.
- **테마 전환:** 라이트 모드 / 다크 모드 토글(`#theme-toggle-btn`)을 제공하며, 차분한 차콜-슬레이트 다크 팔레트를 적용하고 `localStorage`에 설정을 저장한다.
- **키워드 통합 검색:** 상단 검색창(`#global-search-input`)에서 현재 과목의 0단계 핵심 개념(제목·요약·암기 포인트·비교표·함정), 1단계 개념 드릴, 2단계 실전 문항을 실시간 검색하고 해당 학습 위치로 바로 이동할 수 있다.
- **단원별 학습 범위 필터:** 단원 체크박스(전체 선택 / 전체 해제)로 0·1·2단계의 학습 범위를 제어하며, 상단 요약 카드에서 선택 단원 수·개념 드릴 문항 수·실전 풀 문항 수·저장된 오답/북마크/힌트 건수를 실시간 표시한다.

### 2.2 0단계 — [핵심 개념 정리] (`notes`)
- 문제 풀이 전 단원별 핵심 흐름을 빠르게 익히는 학습 노트 단계다.
- **콘텐츠 구성:** 단원별 아코디언(모두 펼치기 / 모두 접기) 내부에 `studyNotes` 카드를 표시한다. 각 카드는 **핵심 요약(`summary`)**, **필수 암기 포인트(`keyFacts`)**, **비교표(`comparisonTable`)**, **시험 출제 함정(`examTraps`)**, **연결 도표(`diagramId`)**로 구성된다.
- **가독성 시각화 (`public/js/studyFormatter.js`):**
  - 필수 암기 포인트의 `부주제:` 구간을 인라인 볼드(`.fact-subhead`)로 구분한다(`✓` 기호 미사용).
  - 핵심 원리·공식(중립 밑줄 `.hl-underline`), 암기 수치·단위·규격(노란 형광펜 `.hl-yellow`), 조건·방향 결론(민트 칩 `.hl-mint`)을 원문 무손실 토큰화로 강조한다.
  - 시험 출제 함정은 취소선·테두리 박스 없이 **오답 키워드만 순수 빨간 글씨(`.hl-trap-wrong`)**로 단독 강조한다.
- **보기 모드 & 진도 체크:** `전체 개념` / `⚠ 함정 포인트만 모아보기` 전환, 카드별 `암기 체크`(`completedNoteIds`), 단원별 `1단계 개념 드릴 바로 시작` 버튼을 제공한다.

### 2.3 1단계 — [개념 암기 드릴] (`concept`)
- 전수 개념을 빠르게 암기하기 위한 1문항씩 즉시 피드백 학습 모드다.
- **유형 및 필터:** `전체 혼합` / `O/X 퀴즈` / `개념 4지선다(single_choice)` 필터, `미완료만 보기`(`completedConceptIds` 기준), `순서 섞기`를 제공한다.
- **즉시 피드백:** 선택 즉시 정답 여부, 상세 해설(`explanation`), 핵심 암기 포인트(`keyPoint`), 함정 포인트(`trapPoint`)를 표시한다. 정답 시 완료 목록에 자동 기록되고, 오답 시 3단계 오답 목록(`wrongIds`)에 자동 추가된다.
- **1:1 개념·도표 연동:** 모든 문항은 `noteId`로 0단계 핵심 개념과 1:1 연결되어 문항 옆 **비차단 사이드 개념 패널**로 바로 열람할 수 있으며, `diagramId`가 있으면 도표 모달을 즉시 열 수 있다.

### 2.4 2단계 — [실전 변형 문제풀이] (`exam`)
- 과목별 `examConfig` 비율에 맞춰 매 회차 무작위 문제 세트를 생성하고, **모든 선지의 순서를 Fisher-Yates 알고리즘으로 무작위 셔플**한다.
  - 위성항법 기본값: 총 20문항 = **복수정답형(`multi_correct`, 정답 2개 또는 3개) 60%(12문항)** + **단일부정형(`single_negative`, 정답 1개) 40%(8문항)**.
  - 선택 단원의 보유 문항이 목표 수량보다 적거나 한 유형이 부족하면 가능한 최대 수량으로 비율을 근사하고 남은 슬롯을 타 유형으로 보충 추출한다.
- **2가지 풀이 방식:**
  - `한 문제씩 바로 채점`(`instant`, 기본값): 한 문항씩 선택·채점하며 즉시 선지별 해설과 오답 공식을 확인한다.
  - `일괄 모의고사 (20문항)`(`batch`): 전체 시험지를 한 번에 풀고 제출해 총점·정답률·단원별 정답률 요약 스트립을 확인한다.
- **정답 개수 숨김/표시 토글:** 실전 감각 유지를 위해 복수정답형의 정답 개수 표시는 기본 `OFF`이며, 문항 본문(`prompt`)에도 정답 개수를 노출하지 않는다. 필요 시 툴바의 `정답 개수 표시: OFF/ON` 버튼으로 전환한다.
- **채점 규칙:**
  - `multi_correct`: 정답 선지(2개 또는 3개)를 **정확히 모두** 선택해야 정답 처리(부분 점수 없음).
  - `single_negative`: 정답 선지 1개를 정확히 선택해야 정답 처리.
- **힌트 연동 및 상세 해설:** 풀이 중 막힐 때 `힌트(관련 개념)`를 누르면 비차단 사이드 개념 패널이 열리고 해당 문항 ID가 3단계 **힌트 복습(`hintIds`)**에 자동 저장된다. 채점 후에는 4개 선지 각각의 참/거짓, 개별 해설(`rationale`), 적용된 오답 공식 태그(`trapTag`)를 표시한다.

### 2.5 3단계 — [오답 · 북마크 · 힌트 집중 복습] (`review`)
- **3종 복습 대상 탭:**
  - **오답 목록(`wrongIds`):** 1·2단계에서 틀린 문항 자동 수집.
  - **북마크(`bookmarkIds`):** 모든 문항에서 별표(☆/★) 토글로 직접 수집.
  - **힌트(`hintIds`):** 2단계 실전 풀이 중 힌트를 열람한 문항 자동 수집.
- **복습 편의 기능:** `한 문제씩 보기` / `전체 목록 보기` 전환, 단원별 필터 드롭다운, 재풀이 및 정답 시 오답 해제, 항목별 직접 삭제, `현재 목록 비우기`를 제공한다.

### 2.6 필수 도표 · 그림 뷰어 (`diagrams`)
- 과목 핵심 도표(SVG 내장)를 전용 탭에서 카드 그리드로 모아 보고, 0·1·2·3단계 문항 내부에서도 모달(`<dialog id="diagram-modal">`)로 즉시 열람한다.
- 위성항법 4대 필수 도표: `diag-bpsk`(BPSK 180° 위상 반전), `diag-gold-code`(Gold Code 자기·상호상관도), `diag-qzss-orbit`(QZSS 비대칭 8자 궤도), `diag-sofar-axis`(수중 음속 프로파일 및 SOFAR 축).

### 2.7 보조 모드 — [AI 음성 인강 뷰어] (`public/lecture.html`, `강의실행.bat`)
- 0단계 핵심 개념(19개)과 1단계 개념 암기 드릴(65개)을 슬라이드·칠판 판서·음성 해설로 연속 수강하는 독립 강의 페이지다.
- **오프라인 사전 생성 음성:** 런타임 AI API 호출 없이, 개발 시점에 `scripts/generate-lecture-audio.py`(`edge-tts`, `ko-KR-SunHiNeural`)로 미리 생성해 둔 정적 MP3 파일(`public/audio/lecture/*.mp3`)과 대본 메타데이터(`public/data/lecture-scripts.json`)를 재생한다.
- **플레이어 기능:** 단원 필터·목차, 재생/일시정지, 이전/구간 다시/다음, 음성 ON/OFF, 배속 조절(`1.0x`~`2.0x`), 비트(beat)별 원문 밑줄·체크·형광펜·판서 동기화.

---

## 3. 제외 항목 (Non-goals)
- 런타임 AI API 호출 및 실시간 문제·음성 생성 기능.
- 백엔드 서버, 회원가입/로그인, 기기 간 클라우드 동기화.
- 레벨·배지·랭킹 같은 게이미피케이션 및 복잡한 통계 차트.
- 무거운 LaTeX 런타임 렌더링 엔진 (수식은 JSON 텍스트 내에 유니코드 기호 `√`, `²`, `¹⁰`, `μ`, `Δ`, `°`, `±`, `⊕`, `∝` 등을 직접 표기해 경량화).

---

## 4. 데이터 스키마 (확정 규격)

> **수식 및 특수문자 규칙:** PDF 텍스트 추출 시 깨지기 쉬운 기호(`√2`, `2¹⁰ - 1`, `1/f²`, `38 μs`)는 반드시 유니코드 문자로 검수해 JSON에 기록한다.

### 4.1 과목 인덱스 (`public/data/subjects.json`)
```json
{
  "schemaVersion": 1,
  "subjects": [
    {
      "id": "satellite-nav-2026",
      "title": "위성항법 기말고사",
      "description": "9~13, 15장 전수 개념 + 중간 기출 변형 (복수정답 60% / 단일부정 40%)",
      "dataPath": "./data/satellite-nav.json",
      "examConfig": {
        "totalQuestions": 20,
        "multiCorrectRatio": 0.6,
        "singleNegativeRatio": 0.4
      }
    }
  ]
}
```

### 4.2 과목 데이터 (`public/data/<subject>.json`)
```json
{
  "schemaVersion": 1,
  "subjectId": "satellite-nav-2026",
  "title": "위성항법 기말고사",
  "description": "과목 설명",
  "chapters": [
    { "id": "ch09", "code": "9장", "title": "[9장] 인공위성항법 GNSS 및 GPS" }
  ],
  "diagrams": [
    {
      "id": "diag-bpsk",
      "chapterId": "ch10",
      "title": "BPSK 180° 위상 반전 파형",
      "svgCode": "<svg ...>...</svg>",
      "summary": "도표 한 줄 요약",
      "keyPoints": ["핵심 포인트 1"]
    }
  ],
  "studyNotes": [
    {
      "id": "note-ch09-1",
      "chapterId": "ch09",
      "title": "1. 인공위성 궤도 역학 및 궤도별 분류",
      "summary": "단원 핵심 원리 요약",
      "keyFacts": ["부주제: 암기 내용"],
      "comparisonTable": {
        "headers": ["항목", "내용"],
        "rows": [["값1", "값2"]]
      },
      "examTraps": ["시험 단골 함정 문장"],
      "diagramId": null
    }
  ],
  "conceptQuestions": [
    {
      "id": "c-09-01",
      "chapterId": "ch09",
      "type": "ox",
      "prompt": "O/X 문항 본문",
      "answer": "O",
      "explanation": "상세 해설",
      "keyPoint": "핵심 암기 포인트",
      "diagramId": null,
      "noteId": "note-ch09-1"
    },
    {
      "id": "c-09-02",
      "chapterId": "ch09",
      "type": "single_choice",
      "prompt": "개념 4지선다 본문",
      "choices": [
        { "id": "a", "text": "선지 텍스트", "isCorrect": true, "rationale": "선지 해설" }
      ],
      "explanation": "종합 해설",
      "trapPoint": "함정 포인트",
      "keyPoint": "핵심 암기 포인트",
      "diagramId": null,
      "noteId": "note-ch09-1"
    }
  ],
  "examQuestions": [
    {
      "id": "e-09-01",
      "chapterId": "ch09",
      "type": "multi_correct",
      "prompt": "실전 문항 본문 (정답 개수 표기 금지)",
      "diagramId": null,
      "noteId": "note-ch09-1",
      "summary": "문항 총평",
      "choices": [
        {
          "id": "a",
          "text": "선지 텍스트",
          "isCorrect": true,
          "rationale": "참/거짓 근거 해설",
          "trapTag": "공식 2: 방향·인과 역전"
        }
      ]
    }
  ]
}
```
- **무결성 제약 (`tests/check-legacy.mjs` 검증):**
  - 모든 `diagram`, `studyNote`, `conceptQuestion`, `examQuestion`의 `id`는 고유해야 하며, `chapterId`·`diagramId`·`noteId` 참조는 반드시 유효해야 한다.
  - `studyNotes`가 없는 타 과목 JSON도 빈 배열(`[]`)로 안전하게 폴백된다.
  - 위성항법 과목의 모든 개념 드릴(65문항) 및 실전 문항(62문항)은 유효한 `noteId`와 1:1 연결된다.
  - `multi_correct` 문항은 정답 선지가 2~3개여야 하며, `prompt`에 `(정답 N개)`를 직접 기재하지 않는다.
  - `single_choice` 및 `single_negative` 문항은 정답 선지가 정확히 1개여야 한다.

### 4.3 로컬 저장 상태 스키마 (`localStorage`)
- **학습 진행 상태 키:** `exam-drill-app:state:v1` (`public/js/storage.js`)
```json
{
  "schemaVersion": 1,
  "selectedSubjectId": "satellite-nav-2026",
  "subjects": {
    "satellite-nav-2026": {
      "selectedChapterIds": ["ch09", "ch10"],
      "wrongIds": ["e-09-01"],
      "bookmarkIds": ["c-10-01"],
      "hintIds": ["e-10-02"],
      "completedConceptIds": ["c-09-01"],
      "completedNoteIds": ["note-ch09-1"],
      "updatedAt": "2026-12-06T00:00:00.000Z"
    }
  },
  "updatedAt": "2026-12-06T00:00:00.000Z"
}
```
- **하위 호환 마이그레이션·폴백 방어:**
  - 구버전(v0) 평탄 구조(`subjectId`, `selectedChapters`, `wrongQuestions`, `bookmarks`, `hints`, `completedIds`, `checkedNotes`)와 초기 템플릿 구조(`items: [{ id, text }]`)를 자동으로 현재 v1 다과목 구조로 변환하며 중복·비문자열 항목을 제거한다.
  - 손상된 JSON 문자열·`null`·배열·프라이빗 모드 저장 예외 시에도 앱이 중단되지 않고 안전한 기본 상태(`createDefaultState()`)로 복구한다.
- **테마 저장 키:** `exam-drill-app:theme` (`"light"` | `"dark"`).

### 4.4 AI 인강 스크립트 스키마 (`public/data/lecture-scripts.json`)
- `schemaVersion: 3`, `mode: "stage0_and_stage1_drill"`, `voice: "ko-KR-SunHiNeural"`, `edgeRate: "+10%"`, `readyChapters`(7개 단원 목록).
- `slides` 맵에 `kind: "concept"`(19개, `beats[]`에 `focus`·`boardNote`·`marks[]`·`speech`·`audio` 포함)와 `kind: "drill"`(65개, `intro`·`solve` 클립 포함) 총 84개 슬라이드를 정의한다.

---

## 5. 1차 탑재 과목 현황 (`satellite-nav-2026`)

| 단원 ID | 단원명 | 핵심 개념(`studyNotes`) | 개념 드릴(`conceptQuestions`) | 실전 문항(`examQuestions`) | 필수 도표(`diagrams`) |
| --- | --- | ---: | ---: | ---: | ---: |
| `ch09` | [9장] 인공위성항법 GNSS 및 GPS | 3 | 10 | 8 | 0 |
| `ch10` | [10장] GPS의 위치결정 원리와 오차 | 3 | 10 | 10 | 1 (`diag-bpsk`) |
| `ch11` | [11장] GPS 위성의 신호 변조 및 복조 | 3 | 11 | 10 | 1 (`diag-gold-code`) |
| `ch12` | [12장] 전 세계 주요 GNSS 비교 분석 | 2 | 7 | 8 | 1 (`diag-qzss-orbit`) |
| `ch13` | [13장] DGPS / DGNSS 및 보강시스템 | 3 | 10 | 9 | 0 |
| `ch15` | [15장] 동적위치결정(DP) 및 수중음파 / AIS | 2 | 8 | 6 | 1 (`diag-sofar-axis`) |
| `midterm` | [별첨] 중간고사 고오답률 Top 8 연계 변형 | 3 | 9 | 11 | 0 |
| **합계** | **7개 단원** | **19** | **65 (O/X 39 · 4지선다 26)** | **62 (복수 40[2정답 28·3정답 12] · 단일부정 22)** | **4** |

- **6대 오답 변형 공식 (`trapTag`):** `공식 1: 속성 치환`, `공식 2: 방향·인과 역전`, `공식 3: 배수·수치 뒤집기`, `공식 4: 시스템 교차 오염`, `공식 5: 그림·정의 오독`, `공식 6: 극단어 역이용`.

---

## 6. 프로젝트 아키텍처 · 검증 · 배포

### 6.1 주요 파일 구조
- `public/index.html`, `public/styles.css` — 메인 앱 마크업 및 라이트/다크 스타일시트
- `public/js/app.js` — UI 상태 관리, 0~3단계·도표·통합 검색·사이드 개념 패널 렌더링
- `public/js/dataLoader.js` — `subjects.json` 및 과목 데이터 로딩·정규화
- `public/js/quizEngine.js` — Fisher-Yates 셔플, 60/40 비율 시험지 생성, 채점 순수 함수
- `public/js/storage.js` — `localStorage` v1 영속화 및 구버전 마이그레이션/폴백
- `public/js/studyFormatter.js` — 0단계 핵심 개념 텍스트 무손실 토큰화 및 오답 키워드 단독 강조
- `public/js/diagrams.js` — SVG 도표 카드 생성 및 폴백 마크업
- `public/sw.js`, `public/manifest.webmanifest`, `public/icon.svg` — PWA 설치 및 네트워크 우선 캐시(정적 자산 수정 시 `index.html`, `app.js`, `sw.js`의 캐시 버전 쿼리와 `CACHE_NAME` 동시 갱신)
- `public/lecture.html`, `public/data/lecture-scripts.json`, `public/audio/lecture/*.mp3` — AI 음성 인강 뷰어 및 정적 오디오
- `scripts/serve.mjs`, `앱실행.bat`, `강의실행.bat` — 로컬 정적 서버 및 윈도우 원클릭 실행기
- `scripts/check.mjs`, `tests/check-legacy.mjs`, `tests/legacy_sample.json` — 읽기 전용 품질 검증 스위트

### 6.2 자동 검증 및 CI/CD
- **로컬 검증 (`npm run check`):** 전체 JS/MJS 구문 검사(`node --check`) → 전체 JSON 파싱 검사 → `tests/check-legacy.mjs`(구버전 스토리지 마이그레이션, 과목 데이터 참조 무결성, 60/40 출제 및 채점 규칙, `studyFormatter` 무손실 토큰화 검증).
- **CI (`.github/workflows/ci.yml`):** `main` 푸시 및 PR 시 Node 22 환경에서 `npm run check` 자동 실행.
- **CD (`.github/workflows/pages.yml`):** `main` 푸시 또는 수동 실행(`workflow_dispatch`) 시 `./public`을 GitHub Pages로 자동 배포.
