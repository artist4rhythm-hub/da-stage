/* v1 — 무대 화면 테마(쇼마다 하나 고름)
   왜: 쇼의 분위기를 색·글꼴·화면 틀 한 묶음으로 바꾸려고 */

export const THEMES = {
  newsroom: {
    name: '뉴스룸', desc: '곤색·적색 방송국',
    bg: '#14204A', bg2: '#0D1636', glow: '#1E2E66', accent: '#D7263D', gold: '#FFC93C',
    ink: '#F4F6FB', muted: '#C9D1EA', dim: '#8E99BF', panel: 'rgba(255,255,255,.08)',
    line: 'rgba(255,255,255,.25)', card: '#FFFFFF', cardInk: '#14204A', sky: '#8FD3F4',
    head: "Montserrat,'IBM Plex Sans KR',sans-serif", headW: 900, onAccent: '#FFFFFF', film: false
  },
  dusk: {
    name: '노을', desc: '보랏빛 저녁·산호색 · 센치하게',
    bg: '#2A1B3D', bg2: '#120B1E', glow: '#6B3352', accent: '#E8816B', gold: '#F4C98B',
    ink: '#FBF3E8', muted: '#E3CFC4', dim: '#B49AA8', panel: 'rgba(255,240,230,.08)',
    line: 'rgba(255,240,230,.28)', card: '#FBF3E8', cardInk: '#2A1B3D', sky: '#F4C98B', onAccent: '#1D1029',
    head: "'MaruBuri','IBM Plex Sans KR',serif", headW: 700, film: true
  },
  forest: {
    name: '숲', desc: '짙은 초록·여우 주황 · 동화',
    bg: '#1E3932', bg2: '#0F1F1A', glow: '#2F5A4C', accent: '#C8642B', gold: '#F2C14E',
    ink: '#F2F0EB', muted: '#D4E9E2', dim: '#9DB8AE', panel: 'rgba(255,255,255,.08)',
    line: 'rgba(255,255,255,.25)', card: '#F2F0EB', cardInk: '#1E3932', sky: '#9ED2C6', onAccent: '#FFFFFF',
    head: "'MaruBuri','IBM Plex Sans KR',serif", headW: 700, film: true
  },
  paper: {
    name: '종이', desc: '크림 종이·먹색·붉은 도장 · 전위적',
    bg: '#EFEAE0', bg2: '#DCD3C2', glow: '#FAF7F0', accent: '#C8102E', gold: '#8A6410',
    ink: '#1A1714', muted: '#463F38', dim: '#6E655B', panel: 'rgba(26,23,20,.06)',
    line: 'rgba(26,23,20,.3)', card: '#1A1714', cardInk: '#EFEAE0', sky: '#7FA7B8', onAccent: '#F7F3EA',
    head: "'MaruBuri','IBM Plex Sans KR',serif", headW: 800, film: false
  }
};

export const themeOf = id => THEMES[id] || THEMES.newsroom;

/* 무대 요소에 색 변수 넣기 */
export function themeVars(t) {
  return `--bg:${t.bg};--bg2:${t.bg2};--glow:${t.glow};--accent:${t.accent};--gold:${t.gold};--ink:${t.ink};--muted:${t.muted};--dim:${t.dim};--panel:${t.panel};--line:${t.line};--card:${t.card};--cardInk:${t.cardInk};--sky:${t.sky};--onAccent:${t.onAccent};--head:${t.head};--headW:${t.headW}`;
}
