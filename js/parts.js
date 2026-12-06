/* v2 — 오래된 브라우저용으로 inset을 top/right/bottom/left로 풀어 씀
   v1 — 움직임 부품 상자
   왜: 장면마다 이름만 고르면 움직이는 그림이 나오게. 새 부품은 여기 한 칸씩 더하면 됨.
   부품 종류: box(장면 한쪽 상자 안에 그림) · rain(화면 전체에 흩날리는 것) */

const svg = (vw, vh, inner, extra = '') =>
  `<svg viewBox="0 0 ${vw} ${vh}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" ${extra}>${inner}</svg>`;
const F = v => `style="fill:${v}"`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* 흩날림 공통: 글자/모양 여러 개를 위에서 아래로 */
function rain(n, make, { dur = 4, spread = 6 } = {}) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const left = ((i * 61.8) % 100).toFixed(1);
    const d = (dur + (i % 4) * 0.9).toFixed(2);
    const delay = (-((i * 0.73) % spread)).toFixed(2);
    out += `<div class="p-fall" style="left:${left}%;animation-duration:${d}s;animation-delay:${delay}s">${make(i)}</div>`;
  }
  return `<div class="p-rain">${out}</div>`;
}

export const PARTS = {
  none: { name: '없음', icon: 'block', kind: 'box', fn: () => '' },

  logo: {
    name: '큰 로고 글자', icon: 'title', kind: 'box',
    fn: ({ show }) => `<div class="p-logo"><div class="a-pop">${esc(show.short || 'SHOW')}</div><i class="a-up" style="--d:.3s"></i></div>`
  },

  image: {
    name: '사진(주소)', icon: 'image', kind: 'box',
    fn: ({ s }) => /^https:\/\//.test(s.image || '')
      ? `<div class="p-img a-pop"><img src="${esc(s.image)}" alt="" referrerpolicy="no-referrer"></div>`
      : `<div class="p-img p-img-empty a-pop"><span class="ms">image</span><b>사진 주소(https://…)를 넣어 주세요</b></div>`
  },

  sun: {
    name: '해와 하트 비', icon: 'wb_sunny', kind: 'box',
    fn: () => {
      const rays = Array.from({ length: 12 }, (_, i) => `<rect x="252" y="20" width="16" height="70" rx="8" ${F('var(--gold)')} transform="rotate(${i * 30} 260 260)"/>`).join('');
      return `${rain(9, () => `<span style="color:var(--sky);font-size:40px">♥</span>`, { dur: 3 })}
      <div class="a-pop" style="position:absolute;top:6%;right:6%;bottom:12%;left:6%">${svg(520, 520, `<g style="transform-origin:260px 260px;animation:spin 18s linear infinite">${rays}</g><circle cx="260" cy="260" r="150" ${F('var(--gold)')}/><text x="260" y="290" text-anchor="middle" font-size="96" font-weight="900" ${F('var(--bg)')} font-family="Montserrat">100%</text>`)}</div>`;
    }
  },

  park: {
    name: '공원과 굴러가는 과일', icon: 'park', kind: 'box',
    fn: () => `<div class="a-pop" style="position:absolute;top:0;right:0;bottom:0;left:0">${svg(760, 600, `<rect x="0" y="430" width="760" height="170" rx="24" ${F('#2E7D32')}/><rect x="90" y="250" width="40" height="190" ${F('#8B5A2B')}/><circle cx="110" cy="210" r="100" ${F('#43A047')}/><circle cx="55" cy="265" r="60" ${F('#43A047')}/><circle cx="170" cy="255" r="66" ${F('#43A047')}/><path d="M290,300 L290,450 L430,450 L430,300 L410,320 L390,296 L370,322 L350,298 L330,320 L310,296 Z" ${F('#C8A26E')} stroke="#7A5634" stroke-width="5"/><path d="M610,250 L720,250 L705,380 L625,380 Z" ${F('var(--accent)')}/><path d="M635,250 Q665,190 695,250" fill="none" style="stroke:var(--accent)" stroke-width="12"/>
      ${[['#E53935', 0], ['#FB8C00', .5], ['#E53935', 1], ['#FB8C00', 1.5]].map(([c, d], i) => `<circle cx="400" cy="${440 + (i % 2) * 14}" r="${20 - i * 1.5}" style="fill:${c};animation:roll 3.2s cubic-bezier(.3,.6,.4,1) ${d}s infinite;transform-box:fill-box;transform-origin:center"/>`).join('')}`)}</div>`
  },

  globe: {
    name: '도는 지구', icon: 'public', kind: 'box',
    fn: () => `<div class="p-globe a-pop"><div class="p-globe-lines"></div><div class="p-globe-land"></div><div class="p-globe-heart">♥</div></div>`
  },

  bike: {
    name: '달리는 자전거', icon: 'pedal_bike', kind: 'box',
    fn: () => `<div class="a-pop" style="position:absolute;top:0;right:0;bottom:0;left:0;border-radius:24px;overflow:hidden;background:#8FD3F4">${svg(800, 600, `<circle cx="660" cy="110" r="56" ${F('#FFC93C')}/><path d="M40,420 Q250,150 400,140 Q560,150 760,420 Z" ${F('#4E7A3A')}/><rect x="0" y="420" width="800" height="180" ${F('#1E88E5')}/><rect x="0" y="470" width="800" height="70" ${F('#555')}/><line x1="0" y1="505" x2="800" y2="505" stroke="#fff" stroke-width="6" stroke-dasharray="40 40" style="animation:dash .6s linear infinite"/>
      <g style="animation:ride .5s ease-in-out infinite"><g transform="translate(260 330)" fill="none" stroke="#14204A" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><g style="transform-origin:60px 140px;animation:spin .8s linear infinite"><circle cx="60" cy="140" r="52"/><line x1="60" y1="88" x2="60" y2="192"/><line x1="8" y1="140" x2="112" y2="140"/></g><g style="transform-origin:220px 140px;animation:spin .8s linear infinite"><circle cx="220" cy="140" r="52"/><line x1="220" y1="88" x2="220" y2="192"/><line x1="168" y1="140" x2="272" y2="140"/></g><path d="M60,140 L115,55 L195,55 L220,140 M115,55 L140,140 L195,55 M60,140 L140,140 M105,40 L130,40 M190,42 L210,35"/></g></g>`)}</div>`
  },

  house: {
    name: '박공집과 굴뚝 연기', icon: 'cottage', kind: 'box',
    fn: () => `<div class="a-pop" style="position:absolute;top:0;right:0;bottom:0;left:0">${svg(700, 600, `<rect x="0" y="500" width="700" height="100" rx="20" ${F('#3E6B4F')}/>
      <g style="animation:smoke 4s ease-out infinite"><circle cx="470" cy="150" r="22" ${F('rgba(255,255,255,.55)')}/></g><g style="animation:smoke 4s ease-out 1.3s infinite"><circle cx="470" cy="150" r="18" ${F('rgba(255,255,255,.45)')}/></g><g style="animation:smoke 4s ease-out 2.6s infinite"><circle cx="470" cy="150" r="26" ${F('rgba(255,255,255,.4)')}/></g>
      <rect x="445" y="150" width="50" height="100" ${F('#6D4C41')}/><path d="M160,300 L350,130 L540,300 Z" ${F('var(--accent)')}/><rect x="190" y="300" width="320" height="200" ${F('#E9DCC4')}/><rect x="315" y="380" width="70" height="120" rx="6" ${F('#6D4C41')}/>
      <rect x="220" y="340" width="70" height="60" rx="4" style="fill:var(--gold);animation:pulse 3s ease-in-out infinite"/><rect x="410" y="340" width="70" height="60" rx="4" style="fill:var(--gold);animation:pulse 3s ease-in-out 1.5s infinite"/>`)}</div>`
  },

  forest: {
    name: '흘러가는 숲', icon: 'forest', kind: 'box',
    fn: () => {
      const row = (y, h, c, n) => Array.from({ length: n }, (_, i) => { const x = i * (1600 / n); return `<path d="M${x},${y} L${x + 50},${y - h} L${x + 100},${y} Z" ${F(c)}/>`; }).join('');
      const layer = (y, h, c, n, dur) => `<g style="animation:slide ${dur}s linear infinite">${row(y, h, c, n)}<g transform="translate(800 0)">${row(y, h, c, n)}</g></g>`;
      return `<div class="a-pop" style="position:absolute;top:0;right:0;bottom:0;left:0;border-radius:24px;overflow:hidden;background:linear-gradient(var(--glow),var(--bg2))">${svg(800, 600, `<circle cx="620" cy="140" r="60" ${F('var(--gold)')} opacity=".85"/>${layer(420, 200, '#2F5A4C', 16, 40)}${layer(500, 240, '#1E3932', 12, 26)}${layer(620, 300, '#0F1F1A', 9, 16)}`)}</div>`;
    }
  },

  moon: {
    name: '초승달과 반짝이는 별', icon: 'dark_mode', kind: 'box',
    fn: () => {
      const st = Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 137) % 760 + 20}" cy="${(i * 89) % 520 + 30}" r="${2 + (i % 3)}" style="fill:#fff;animation:twinkle ${2 + (i % 4) * 0.7}s ease-in-out ${(i % 5) * 0.4}s infinite"/>`).join('');
      return `<div class="a-pop" style="position:absolute;top:0;right:0;bottom:0;left:0;border-radius:24px;overflow:hidden;background:radial-gradient(circle at 70% 30%,var(--glow),var(--bg2) 70%)">${svg(800, 600, `${st}<g style="animation:bob 6s ease-in-out infinite"><circle cx="560" cy="220" r="110" ${F('var(--gold)')}/><circle cx="610" cy="190" r="100" style="fill:var(--bg2)" /></g><g style="animation:slide 50s linear infinite" opacity=".35"><ellipse cx="200" cy="420" rx="160" ry="34" ${F('#fff')}/><ellipse cx="1000" cy="420" rx="160" ry="34" ${F('#fff')}/></g>`)}</div>`;
    }
  },

  waves: {
    name: '출렁이는 바다', icon: 'waves', kind: 'box',
    fn: () => {
      const w = (y, c, dur, a) => `<g style="animation:slide ${dur}s linear infinite"><path d="M0,${y} ${Array.from({ length: 16 }, (_, i) => `Q${i * 100 + 50},${y + (i % 2 ? a : -a)} ${i * 100 + 100},${y}`).join(' ')} L1600,600 L0,600 Z" ${F(c)}/></g>`;
      return `<div class="a-pop" style="position:absolute;top:0;right:0;bottom:0;left:0;border-radius:24px;overflow:hidden;background:linear-gradient(var(--glow),var(--bg))">${svg(800, 600, `<circle cx="400" cy="300" r="90" ${F('var(--gold)')} opacity=".9"/>${w(330, 'rgba(143,211,244,.55)', 14, 22)}${w(390, 'rgba(30,136,229,.75)', 9, 28)}${w(460, '#1565C0', 6, 30)}`)}</div>`;
    }
  },

  fox: {
    name: '여우 얼굴', icon: 'pets', kind: 'box',
    fn: () => `<div class="a-pop" style="position:absolute;top:4%;right:4%;bottom:4%;left:4%">${svg(600, 600, `<g style="animation:bob 3.2s ease-in-out infinite;transform-origin:300px 500px">
      <path d="M120,120 L230,240 L150,300 Z" ${F('#B4521F')}/><path d="M480,120 L370,240 L450,300 Z" ${F('#B4521F')}/><path d="M145,165 L205,240 L160,270 Z" ${F('#3B2418')}/><path d="M455,165 L395,240 L440,270 Z" ${F('#3B2418')}/>
      <path d="M150,300 L230,220 L370,220 L450,300 L300,520 Z" ${F('var(--accent)')}/><path d="M150,300 L300,520 L240,330 Z" ${F('#F2EDE4')}/><path d="M450,300 L300,520 L360,330 Z" ${F('#F2EDE4')}/>
      <path d="M240,330 L300,520 L360,330 L300,360 Z" ${F('#DD7A3C')}/><circle cx="300" cy="512" r="22" ${F('#1A1714')}/>
      <g style="animation:blink 4s infinite;transform-origin:300px 300px"><ellipse cx="248" cy="300" rx="14" ry="18" ${F('#1A1714')}/><ellipse cx="352" cy="300" rx="14" ry="18" ${F('#1A1714')}/></g></g>`)}</div>`
  },

  stork: {
    name: '학(황새)', icon: 'flutter_dash', kind: 'box',
    fn: () => `<div class="a-pop" style="position:absolute;top:2%;right:2%;bottom:2%;left:2%">${svg(600, 600, `<g style="animation:bob 3.6s ease-in-out infinite">
      <line x1="270" y1="400" x2="250" y2="580" stroke="#E07A3A" stroke-width="10" stroke-linecap="round"/><line x1="320" y1="400" x2="330" y2="580" stroke="#E07A3A" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="300" cy="360" rx="130" ry="80" ${F('#FBF8F2')}/><g style="animation:flap 2.4s ease-in-out infinite;transform-origin:300px 330px"><path d="M220,330 Q300,250 430,320 Q330,360 220,330 Z" ${F('#E5E0D6')}/><path d="M360,330 Q420,320 450,360 L380,360 Z" ${F('#1A1714')}/></g>
      <path d="M200,330 Q170,240 210,160" fill="none" stroke="#FBF8F2" stroke-width="34" stroke-linecap="round"/><circle cx="215" cy="150" r="40" ${F('#FBF8F2')}/><circle cx="222" cy="140" r="7" ${F('#1A1714')}/>
      <path d="M245,140 L420,170 L245,162 Z" ${F('#E07A3A')}/><path d="M195,118 Q215,100 238,118" fill="none" stroke="#C8102E" stroke-width="8" stroke-linecap="round"/></g>`)}</div>`
  },

  soup: {
    name: '납작한 접시와 수프', icon: 'soup_kitchen', kind: 'box',
    fn: () => `<div class="a-pop" style="position:absolute;top:0;right:0;bottom:0;left:0">${svg(700, 600, `${[0, 1, 2].map(i => `<path d="M${280 + i * 70},330 q-20,-40 0,-80 q20,-40 0,-80" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="10" stroke-linecap="round" style="animation:steam 3s ease-out ${i * 0.8}s infinite"/>`).join('')}
      <ellipse cx="350" cy="420" rx="290" ry="70" ${F('#F2EDE4')}/><ellipse cx="350" cy="410" rx="220" ry="44" ${F('#E9A23B')}/><ellipse cx="300" cy="400" rx="40" ry="10" ${F('rgba(255,255,255,.4)')}/><ellipse cx="350" cy="470" rx="230" ry="22" ${F('rgba(0,0,0,.18)')}/>`)}</div>`
  },

  jar: {
    name: '목이 긴 항아리', icon: 'local_drink', kind: 'box',
    fn: () => `<div class="a-pop" style="position:absolute;top:0;right:0;bottom:0;left:0">${svg(600, 600, `${[0, 1].map(i => `<path d="M${285 + i * 30},120 q-15,-30 0,-60 q15,-30 0,-60" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="9" stroke-linecap="round" style="animation:steam 3s ease-out ${i * 1.1}s infinite"/>`).join('')}
      <path d="M262,130 L338,130 L332,230 Q470,280 450,450 Q430,560 300,560 Q170,560 150,450 Q130,280 268,230 Z" ${F('#3E7CB1')}/><rect x="250" y="118" width="100" height="22" rx="10" ${F('#2C5F8A')}/><path d="M175,400 Q300,440 425,400" fill="none" stroke="#F2C14E" stroke-width="12"/><path d="M190,450 Q300,488 410,450" fill="none" stroke="#F2EDE4" stroke-width="8" opacity=".8"/>`)}</div>`
  },

  clock: {
    name: '째깍째깍 시계', icon: 'schedule', kind: 'box',
    fn: () => `<div class="a-pop" style="position:absolute;top:6%;right:6%;bottom:6%;left:6%">${svg(500, 500, `<circle cx="250" cy="250" r="220" ${F('var(--card)')}/><circle cx="250" cy="250" r="220" fill="none" style="stroke:var(--accent)" stroke-width="16"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="244" y="48" width="12" height="${i % 3 ? 22 : 40}" rx="6" ${F('var(--cardInk)')} transform="rotate(${i * 30} 250 250)"/>`).join('')}
      <rect x="244" y="120" width="12" height="140" rx="6" style="fill:var(--cardInk);transform-origin:250px 250px;animation:spin 60s linear infinite"/><rect x="247" y="70" width="6" height="190" rx="3" style="fill:var(--accent);transform-origin:250px 250px;animation:spin 6s steps(60) infinite"/><circle cx="250" cy="250" r="16" ${F('var(--accent)')}/>`)}</div>`
  },

  bars: {
    name: '소리 막대', icon: 'equalizer', kind: 'box',
    fn: () => `<div class="a-pop p-bars">${Array.from({ length: 14 }, (_, i) => `<i style="animation-duration:${0.6 + (i % 5) * 0.17}s;animation-delay:${(i % 7) * 0.09}s;background:${i % 4 === 0 ? 'var(--gold)' : 'var(--accent)'}"></i>`).join('')}</div>`
  },

  /* ---- 흩날리는 것들 (화면 전체에도 쓸 수 있음) ---- */
  stars: { name: '떨어지는 별', icon: 'star', kind: 'rain', fn: () => rain(16, i => `<span style="font-size:${30 + (i % 3) * 14}px;color:${['var(--gold)', 'var(--ink)', 'var(--accent)'][i % 3]}">★</span>`) },
  hearts: { name: '하트 비', icon: 'favorite', kind: 'rain', fn: () => rain(14, i => `<span style="font-size:${34 + (i % 3) * 12}px;color:${['var(--accent)', 'var(--gold)', 'var(--sky)'][i % 3]}">♥</span>`) },
  snow: { name: '눈송이', icon: 'ac_unit', kind: 'rain', fn: () => rain(28, i => `<span style="display:block;width:${8 + (i % 4) * 5}px;height:${8 + (i % 4) * 5}px;border-radius:50%;background:#fff;opacity:${0.5 + (i % 3) * 0.2}"></span>`, { dur: 7 }) },
  leaves: { name: '떨어지는 나뭇잎', icon: 'eco', kind: 'rain', fn: () => rain(14, i => `<span class="p-sway" style="animation-delay:${-(i % 5) * 0.6}s">${svg(40, 40, `<path d="M20,2 C34,10 34,30 20,38 C6,30 6,10 20,2 Z" style="fill:${['#C8642B', '#E2A33D', '#8DA94C', '#B4521F'][i % 4]}"/><line x1="20" y1="4" x2="20" y2="38" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`, `style="width:${36 + (i % 3) * 12}px;height:${36 + (i % 3) * 12}px"`)}</span>`, { dur: 7 }) },
  petals: { name: '꽃잎', icon: 'local_florist', kind: 'rain', fn: () => rain(18, i => `<span class="p-sway" style="display:block;width:${18 + (i % 3) * 6}px;height:${12 + (i % 3) * 4}px;border-radius:60% 0 60% 0;background:${['#F7C6CF', '#F4C98B', '#FBF3E8'][i % 3]};animation-delay:${-(i % 4) * 0.5}s"></span>`, { dur: 8 }) },
  confetti: { name: '색종이', icon: 'celebration', kind: 'rain', fn: () => rain(26, i => `<span style="display:block;width:14px;height:24px;background:${['var(--accent)', 'var(--gold)', 'var(--sky)', 'var(--ink)'][i % 4]};animation:spin ${1 + (i % 3) * 0.4}s linear infinite"></span>`, { dur: 4 }) }
};

export const partOf = id => PARTS[id] || PARTS.none;
export const PART_IDS = Object.keys(PARTS);

/* 목록에 쓰는 선 아이콘 고르기 */
export const ICONS = ['', 'music_note', 'volunteer_activism', 'menu_book', 'favorite', 'star', 'public', 'pedal_bike', 'church', 'school', 'groups', 'wb_sunny', 'umbrella', 'pets', 'restaurant', 'celebration', 'emoji_objects', 'check_circle', 'flag', 'mic', 'forest', 'local_florist'];
