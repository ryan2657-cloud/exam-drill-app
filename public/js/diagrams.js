const SVG_BY_DIAGRAM_ID = {
  'diag-bpsk': `
    <svg viewBox="0 0 360 140" role="img" aria-label="BPSK 위상 반전 파형도">
      <rect x="0" y="0" width="360" height="140" fill="#ffffff" />
      <line x1="20" y1="70" x2="340" y2="70" stroke="#cbd5e1" stroke-dasharray="4 3" />
      <line x1="180" y1="18" x2="180" y2="122" stroke="#ef4444" stroke-dasharray="4 3" stroke-width="1.5" />
      <text x="95" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">Bit = 1 (0°)</text>
      <text x="265" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#b91c1c">Bit = 0 (180° 반전)</text>
      <path d="M 20 70 Q 40 28 60 70 T 100 70 T 140 70 T 180 70" fill="none" stroke="#2563eb" stroke-width="2.5" />
      <path d="M 180 70 Q 200 112 220 70 T 260 70 T 300 70 T 340 70" fill="none" stroke="#dc2626" stroke-width="2.5" />
      <text x="180" y="134" text-anchor="middle" font-size="10" fill="#dc2626">위상 불연속 (±180°)</text>
    </svg>
  `,
  'diag-gold-code': `
    <svg viewBox="0 0 360 140" role="img" aria-label="Gold Code 자기상관 및 상호상관 그래프">
      <rect x="0" y="0" width="360" height="140" fill="#ffffff" />
      <line x1="24" y1="112" x2="340" y2="112" stroke="#64748b" stroke-width="1.5" />
      <line x1="180" y1="18" x2="180" y2="116" stroke="#cbd5e1" stroke-dasharray="3 3" />
      <polyline points="24,106 155,106 180,24 205,106 340,106" fill="none" stroke="#2563eb" stroke-width="2.5" />
      <polyline points="24,100 60,105 95,98 135,104 180,99 225,105 270,98 310,104 340,100" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="5 3" />
      <text x="180" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">자기상관 피크 (지연 Δτ = 0, 1023 chips)</text>
      <text x="275" y="92" text-anchor="middle" font-size="10" font-weight="600" fill="#b45309">상호상관 (낮음)</text>
      <text x="180" y="130" text-anchor="middle" font-size="10" fill="#475569">지연 오프셋 (chips)</text>
    </svg>
  `,
  'diag-qzss-orbit': `
    <svg viewBox="0 0 360 140" role="img" aria-label="QZSS 비대칭 8자 지상궤적">
      <rect x="0" y="0" width="360" height="140" fill="#ffffff" />
      <line x1="20" y1="74" x2="340" y2="74" stroke="#94a3b8" stroke-dasharray="4 3" />
      <text x="336" y="69" text-anchor="end" font-size="10" fill="#64748b">적도 (0°)</text>
      <path d="M 115 74 C 86 56, 86 22, 115 22 C 144 22, 144 56, 115 74 C 66 92, 66 128, 115 128 C 164 128, 164 92, 115 74 Z" fill="rgba(37,99,235,0.08)" stroke="#2563eb" stroke-width="2.5" />
      <circle cx="115" cy="40" r="4.5" fill="#dc2626" />
      <text x="165" y="40" font-size="10.5" font-weight="700" fill="#b91c1c">일본·한반도 상공</text>
      <text x="165" y="54" font-size="9.5" fill="#b91c1c">(고앙각 장시간 체류)</text>
      <text x="172" y="106" font-size="10" fill="#475569">남반구 넓은 고리</text>
      <text x="172" y="120" font-size="9.5" fill="#64748b">(비대칭 8자 궤적)</text>
    </svg>
  `,
  'diag-sofar-axis': `
    <svg viewBox="0 0 360 140" role="img" aria-label="SOFAR 축 수심별 음속 분포 그래프">
      <rect x="0" y="0" width="360" height="140" fill="#ffffff" />
      <line x1="48" y1="18" x2="48" y2="122" stroke="#64748b" stroke-width="1.5" />
      <line x1="48" y1="18" x2="332" y2="18" stroke="#64748b" stroke-width="1.5" />
      <line x1="48" y1="72" x2="332" y2="72" stroke="#ef4444" stroke-dasharray="4 3" stroke-width="1.4" />
      <path d="M 270 22 Q 165 48 115 72 Q 165 98 295 120" fill="none" stroke="#2563eb" stroke-width="2.6" />
      <circle cx="115" cy="72" r="4.5" fill="#dc2626" />
      <text x="330" y="13" text-anchor="end" font-size="10" fill="#475569">음속 (m/s) →</text>
      <text x="10" y="74" font-size="10" fill="#475569">수심</text>
      <text x="200" y="67" font-size="10.5" font-weight="700" fill="#b91c1c">SOFAR 축 (약 1000 m, 최소 음속)</text>
      <text x="225" y="40" font-size="9.5" fill="#1e40af">상층: 수온↓ → 음속↓</text>
      <text x="225" y="108" font-size="9.5" fill="#1e40af">심층: 수압↑ → 음속↑</text>
    </svg>
  `,
};

export function getDiagramSvgMarkup(diagramId) {
  return SVG_BY_DIAGRAM_ID[diagramId] || '';
}

export function createDiagramCardElement(diagram, chapterLabel = '') {
  const card = document.createElement('article');
  card.className = 'diagram-card';

  const meta = document.createElement('div');
  meta.className = 'badge-group';
  if (chapterLabel) {
    const badge = document.createElement('span');
    badge.className = 'badge badge-primary';
    badge.textContent = chapterLabel;
    meta.appendChild(badge);
  }
  card.appendChild(meta);

  const title = document.createElement('h3');
  title.textContent = diagram.title || '필수 도표';
  card.appendChild(title);

  const svgMarkup =
    (typeof diagram.svgCode === 'string' && diagram.svgCode.trim()) ||
    getDiagramSvgMarkup(diagram.id);
  if (svgMarkup) {
    const svgWrap = document.createElement('div');
    svgWrap.className = 'diagram-svg-wrap';
    svgWrap.innerHTML = svgMarkup;
    card.appendChild(svgWrap);
  }

  if (diagram.summary) {
    const summary = document.createElement('p');
    summary.className = 'muted';
    summary.textContent = diagram.summary;
    card.appendChild(summary);
  }

  if (Array.isArray(diagram.keyPoints) && diagram.keyPoints.length > 0) {
    const list = document.createElement('ul');
    list.className = 'diagram-points';
    for (const point of diagram.keyPoints) {
      const li = document.createElement('li');
      li.textContent = point;
      list.appendChild(li);
    }
    card.appendChild(list);
  }

  return card;
}
