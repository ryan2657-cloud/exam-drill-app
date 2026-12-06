const NUM_FORMULA_PATTERN = [
  'v_esc\\s*=\\s*√\\([^)]+\\)',
  'v\\s*=\\s*√\\([^)]+\\)',
  'D\\s*=\\s*3\\.79√h',
  '2¹⁰\\s*-\\s*1',
  '2ⁿ\\s*[+-]\\s*1',
  '\\{-1,\\s*-65,\\s*63\\}',
  '1/f²',
  'f²',
  '√2배',
  '√2',
  '√h',
  'Δx/Δt',
  '1/100',
  '1/50초',
  '1/10',
  '2⁵',
  '2⁴',
  '154f₀',
  '120f₀',
  'f₀/10',
  'f₀',
  'τ\\s*=\\s*0',
  'tᵤ',
  'RTCA\\s*DO-\\d+',
  'DO-\\d+',
  'RTCM\\s*SC-104',
  'WGS-84',
  'PZ-90',
  'CGCS2000',
  'GTRF',
  'CAT-(?:III|II/III|II|I)',
  'L-band',
  'v[23]\\.x',
  '9th\\s*pulse',
  'Euro-fix',
  '2000년\\s*5월\\s*1일',
  '\\d[\\d,.~·/\\-]*\\s*(?:km/s|m/s|MHz|kHz|Hz|bps|ms|μs|km대|km|m|해리|시간|분|초|주일|주|기|개소|개|배|톤|비트|칩|°|bit|항성일)',
  'cm급',
  '수\\s*m급',
].join('|');

const TERM_PATTERN = [
  'C/A\\s*코드',
  'P\\s*코드',
  'Y\\s*코드',
  'M\\s*코드',
  'PN\\s*코드',
  'Gold\\s*Code',
  'Open\\s*Service',
  'Near-Far',
  'SOFAR\\s*축',
  'Subframe\\s*[\\d·~,]+',
  'Superframe',
  'Frame',
  'Ephemeris',
  'Almanac',
  'DGNSS',
  'GNSS',
  'KPS',
  'GLONASS',
  'GALILEO',
  'BeiDou',
  'QZSS',
  'GPS',
  'LEO',
  'MEO',
  'GEO',
  'HEO',
  'IGSO',
  'QZO',
  'MCS',
  'GCS',
  'MS',
  'SA',
  'BPSK',
  'VLBI',
  'RTK',
  'DOP',
  'LFSR',
  'CDMA',
  'FDMA',
  'CAS',
  'DGPS',
  'RINEX',
  'SBAS',
  'GBAS',
  'NDGPS',
  'DARC',
  'SONAR',
  'SOTDMA',
  'AIS',
  'DP',
  'eLoran',
  'TOA',
  'PRT',
  'PW',
  'XOR',
  'L1',
  'L2',
  'L5',
  'E6',
  'VHF',
  'MF',
  'FM',
  '상업용\\s*초정밀\\s*서비스',
  '제1우주속도',
  '제2우주속도',
  '탈출속력',
  '만유인력',
  '원심력',
  '원지점',
  '근지점',
  '독립방식',
  '종속방식',
  '주통제국',
  '지상안테나',
  '감시국',
  '이중주파수',
  '전리층\\s*지연',
  '대류권\\s*지연',
  '전리층',
  '대류권',
  '수동적\\(Passive\\)',
  '삼변측량',
  '도플러\\s*효과',
  '의사거리',
  '반송파\\s*위상',
  '상대측위',
  '단독측위',
  '항법메시지',
  '정밀\\s*궤도력',
  '개략\\s*궤도',
  '개략궤도',
  '다중경로',
  '일반\\s*상대론',
  '특수\\s*상대론',
  '상대성이론',
  '위상\\s*직교',
  '위상\\s*반전',
  '역확산',
  '직교성',
  '자기상관',
  '상호상관',
  '스펙트럼\\s*확산',
  '무결성',
  '의사위성',
  '유효\\s*기선거리',
  '공통\\s*오차',
  '비공통\\s*오차',
  '동일\\s*위성',
  '계절\\s*수온약층',
  '수온약층',
  '심해\\s*등온층',
  '등온층',
  '해수표면층',
  '음파\\s*굴절',
  '굴절',
  '지향성',
  '동적\\s*정보',
  '정적\\s*정보',
  '지오이드',
  '지구\\s*질량중심',
  '온도\\s*역전',
  '강우',
  '시간\\s*변조',
  '진폭\\s*변조',
  '초굴절',
  '아굴절',
  '비대칭\\s*8자',
  '준천정위성',
  '정지궤도',
  '경사궤도',
  '저궤도',
  '중궤도',
  '장타원궤도',
  '민간\\s*독립',
  '유료\\s*암호화',
  '반비례',
  '정비례',
].join('|');

const MASTER_TOKEN_REGEX = new RegExp(
  `\\*\\*([^*]+)\\*\\*|(${NUM_FORMULA_PATTERN})|(↑)|(↓)|(→|↔|\\bvs\\b)|(?<![A-Za-z0-9])(${TERM_PATTERN})(?![A-Za-z0-9])`,
  'gu'
);

/**
 * 평문(또는 **강조** 포함 문자열)을 안전한 시각 토큰 배열로 분해한다.
 */
export function tokenizeStudyText(text) {
  if (typeof text !== 'string' || !text) return [];

  const tokens = [];
  let lastIndex = 0;
  MASTER_TOKEN_REGEX.lastIndex = 0;

  let match;
  while ((match = MASTER_TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined) {
      tokens.push({ type: 'bold', value: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: 'num', value: match[2] });
    } else if (match[3] !== undefined) {
      tokens.push({ type: 'up', value: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'down', value: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ type: 'flow', value: match[5] });
    } else if (match[6] !== undefined) {
      tokens.push({ type: 'term', value: match[6] });
    }

    lastIndex = MASTER_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}

/**
 * keyFact 문자열을 "항목 라벨 : 핵심 내용" 2단 구조로 분리한다.
 */
export function splitKeyFact(factText) {
  if (typeof factText !== 'string') return { label: null, body: '' };
  const idx = factText.indexOf(':');
  if (idx <= 0 || idx > 42) {
    return { label: null, body: factText.trim() };
  }

  const label = factText.slice(0, idx).trim();
  const body = factText.slice(idx + 1).trim();

  // 괄호가 열리고 닫히지 않은 상태에서 콜론이 나온 경우는 분할하지 않음
  const openParens = (label.match(/\(/g) || []).length;
  const closeParens = (label.match(/\)/g) || []).length;
  if (!label || !body || openParens !== closeParens) {
    return { label: null, body: factText.trim() };
  }

  return { label, body };
}

/**
 * 따옴표('...') 및 괄호(...) 바깥에 있는 첫 번째 ' → ' 위치를 찾는다.
 */
function findTopLevelArrowIndex(text) {
  let inSingleQuote = false;
  let parenDepth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "'") {
      inSingleQuote = !inSingleQuote;
      continue;
    }
    if (!inSingleQuote) {
      if (ch === '(') {
        parenDepth += 1;
        continue;
      }
      if (ch === ')' && parenDepth > 0) {
        parenDepth -= 1;
        continue;
      }
      if (parenDepth === 0 && text.slice(i, i + 3) === ' → ') {
        return i;
      }
    }
  }
  return -1;
}

/**
 * 시험 단골 함정 문장을 "❌ 오답 함정 / ✅ 정답" 대비 구조로 분석한다.
 */
export function parseTrapStructure(trapText) {
  const raw = typeof trapText === 'string' ? trapText.trim() : '';
  if (!raw) return { kind: 'plain', text: '' };

  // 1) "오답 함정 설명 → 올바른 정답" 형태
  const arrowIdx = findTopLevelArrowIndex(raw);
  if (arrowIdx > 0) {
    const wrongPart = raw.slice(0, arrowIdx).trim();
    const rightPart = raw.slice(arrowIdx + 3).trim();
    if (wrongPart && rightPart) {
      return { kind: 'split', wrongPart, rightPart };
    }
  }

  // 2) "... '오답'가/이 아니라 ... '정답'..." 형태
  const notButQuoted = raw.match(
    /^(.*?)'([^']+)'(?:가|이)\s*아니라\s*(?:항상\s+|반대로\s+|속도가\s*느려지는\s+|1\/10인\s+)?'([^']+)'(.*)$/u
  );
  if (notButQuoted) {
    return {
      kind: 'not_but',
      prefix: notButQuoted[1],
      wrong: notButQuoted[2],
      right: notButQuoted[3],
      suffix: notButQuoted[4],
    };
  }

  // 3) "... A가/이 아니라 B이다" 형태 (예: GPS(CDMA)가 아니라 러시아 GLONASS(FDMA)이다)
  const notButPlain = raw.match(/^(.*?)\s+([^\s]+)(?:가|이)\s*아니라\s+(.+?)(이다\.?)$/u);
  if (notButPlain) {
    return {
      kind: 'not_but',
      prefix: `${notButPlain[1]} `,
      wrong: notButPlain[2],
      right: notButPlain[3],
      suffix: notButPlain[4],
    };
  }

  // 4) "... 주의 (정답 요약)." 형태
  const cautionParen = raw.match(/^(.*?주의)\s*\(([^()]+)\)\.?$/u);
  if (cautionParen) {
    const rightPart = cautionParen[2].replace(/^정답:\s*/u, '').trim();
    return {
      kind: 'split',
      wrongPart: cautionParen[1].trim(),
      rightPart,
    };
  }

  return { kind: 'plain', text: raw };
}

/**
 * DOM 환경에서 토큰 배열을 안전하게 DocumentFragment로 변환한다.
 */
export function buildFormattedFragment(text, doc = globalThis.document) {
  const fragment = doc.createDocumentFragment();
  const tokens = tokenizeStudyText(text);

  for (const token of tokens) {
    if (token.type === 'text') {
      fragment.appendChild(doc.createTextNode(token.value));
    } else if (token.type === 'bold' || token.type === 'term') {
      const strong = doc.createElement('strong');
      strong.className = 'hl-term';
      strong.textContent = token.value;
      fragment.appendChild(strong);
    } else if (token.type === 'num') {
      const span = doc.createElement('span');
      span.className = 'hl-num';
      span.textContent = token.value;
      fragment.appendChild(span);
    } else if (token.type === 'up') {
      const span = doc.createElement('span');
      span.className = 'hl-arrow hl-up';
      span.textContent = token.value;
      fragment.appendChild(span);
    } else if (token.type === 'down') {
      const span = doc.createElement('span');
      span.className = 'hl-arrow hl-down';
      span.textContent = token.value;
      fragment.appendChild(span);
    } else if (token.type === 'flow') {
      const span = doc.createElement('span');
      span.className = 'hl-arrow hl-flow';
      span.textContent = token.value;
      fragment.appendChild(span);
    }
  }

  return fragment;
}

/**
 * 함정 포인트 1건을 "❌ 오답 함정 → ✅ 정답" 시각 대비 요소로 생성한다.
 */
export function createFormattedTrapElement(trapText, doc = globalThis.document) {
  const li = doc.createElement('li');
  li.className = 'trap-item-row';

  const parsed = parseTrapStructure(trapText);

  if (parsed.kind === 'split') {
    const wrongLine = doc.createElement('div');
    wrongLine.className = 'trap-line trap-line-wrong';

    const wrongTag = doc.createElement('span');
    wrongTag.className = 'trap-chip trap-chip-wrong';
    wrongTag.textContent = '❌ 함정';
    wrongLine.appendChild(wrongTag);

    const wrongSpan = doc.createElement('span');
    wrongSpan.className = 'trap-wrong-text';
    wrongSpan.appendChild(buildFormattedFragment(parsed.wrongPart, doc));
    wrongLine.appendChild(wrongSpan);

    const rightLine = doc.createElement('div');
    rightLine.className = 'trap-line trap-line-right';

    const rightTag = doc.createElement('span');
    rightTag.className = 'trap-chip trap-chip-right';
    rightTag.textContent = '✅ 정답';
    rightLine.appendChild(rightTag);

    const rightSpan = doc.createElement('span');
    rightSpan.className = 'trap-right-text';
    rightSpan.appendChild(buildFormattedFragment(parsed.rightPart, doc));
    rightLine.appendChild(rightSpan);

    li.appendChild(wrongLine);
    li.appendChild(rightLine);
    return li;
  }

  if (parsed.kind === 'not_but') {
    const line = doc.createElement('div');
    line.className = 'trap-line trap-line-inline';

    if (parsed.prefix) {
      line.appendChild(buildFormattedFragment(parsed.prefix, doc));
    }

    const del = doc.createElement('del');
    del.className = 'trap-inline-wrong';
    del.textContent = `❌ ${parsed.wrong}`;
    line.appendChild(del);

    const arrow = doc.createElement('span');
    arrow.className = 'hl-arrow hl-flow';
    arrow.textContent = ' → ';
    line.appendChild(arrow);

    const right = doc.createElement('strong');
    right.className = 'trap-inline-right';
    right.textContent = `✅ ${parsed.right}`;
    line.appendChild(right);

    if (parsed.suffix) {
      line.appendChild(buildFormattedFragment(parsed.suffix, doc));
    }

    li.appendChild(line);
    return li;
  }

  // 일반 함정 문장: 작은따옴표로 강조된 오답 예시가 있으면 빨간 취소선으로 강조
  const line = doc.createElement('div');
  line.className = 'trap-line trap-line-inline';

  const warnTag = doc.createElement('span');
  warnTag.className = 'trap-chip trap-chip-wrong';
  warnTag.textContent = '❌ 주의';
  line.appendChild(warnTag);

  const body = doc.createElement('span');
  const hasTrapVerb = /속이|치환|바꾸|착각|역전|함정/.test(parsed.text);
  if (hasTrapVerb && parsed.text.includes("'")) {
    const parts = parsed.text.split(/('[^']+')/gu);
    for (const part of parts) {
      if (part.startsWith("'") && part.endsWith("'") && part.length > 2) {
        const del = doc.createElement('del');
        del.className = 'trap-inline-wrong';
        del.textContent = part.slice(1, -1);
        body.appendChild(del);
      } else if (part) {
        body.appendChild(buildFormattedFragment(part, doc));
      }
    }
  } else {
    body.appendChild(buildFormattedFragment(parsed.text, doc));
  }

  line.appendChild(body);
  li.appendChild(line);
  return li;
}
