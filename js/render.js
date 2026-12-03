/* v1 — 무대 그리기: 쇼 자료 + 지금 장면 번호 → 1920×1080 화면
   왜: 메인·왼쪽·오른쪽·데스크 화면을 같은 자료에서 그려서, 자료만 바꾸면 모든 화면이 바뀌게 */

import { themeOf, themeVars } from './themes.js';
import { partOf } from './parts.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const ROLES = {
  main: { name: '메인 화면', where: '발표자 뒤 가운데 큰 모니터', icon: 'tv', tag: '꼭 필요' },
  left: { name: '왼쪽 화면', where: '왼쪽 모니터 · 로고와 장면 이름', icon: 'view_sidebar', tag: '선택' },
  right: { name: '오른쪽 화면', where: '오른쪽 모니터 · 오늘의 영어 단어', icon: 'abc', tag: '선택' },
  desk: { name: '데스크 화면', where: '발표자 앞 노트북 · 진행 화면', icon: 'laptop_mac', tag: '선택' },
  remote: { name: '리모컨', where: '휴대폰 · 모든 화면을 한 번에 넘기기', icon: 'settings_remote', tag: '진행자용' }
};

/* 글자 길이로 제목 크기 정하기 (한글은 넓게 셈) */
function tsize(text, kind) {
  const n = [...String(text || '')].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1.8 : 1), 0);
  const steps = {
    title: [[4, 300], [8, 220], [16, 150], [28, 110], [99, 86]],
    split: [[12, 96], [22, 80], [34, 66], [99, 56]],
    center: [[16, 130], [30, 104], [50, 82], [999, 66]]
  }[kind];
  return (steps.find(([m]) => n <= m) || steps[steps.length - 1])[1];
}

const tickerText = show => show.scenes.slice(1).map(s => `<span>● ${esc(s.tag)} — ${esc(s.lower)}</span>`).join('');

/* 글 덩어리: 작은 머리글 → 제목 → 부제 → 본문 → 카드 → 목록 → 칩 → 강조 */
function blocks(s, kind, t) {
  let d = 0; const nd = (st = 0.15) => (d += st).toFixed(2);
  const out = [];
  if (s.kicker) out.push(`<div class="k-kicker a-up" style="--d:0s">${esc(s.kicker)}</div>`);
  if (s.title) out.push(`<h1 class="k-title a-up" style="--d:${nd(0.1)}s;font-size:${tsize(s.title, kind)}px">${esc(s.title)}</h1>`);
  if (kind === 'title' && s.title) out.push(`<i class="k-bar a-up" style="--d:${nd()}s"></i>`);
  if (s.sub) out.push(`<p class="k-sub a-up" style="--d:${nd()}s">${esc(s.sub)}</p>`);
  if (s.body) out.push(`<p class="k-body a-up" style="--d:${nd()}s">${esc(s.body)}</p>`);
  if (s.cards?.length) out.push(`<div class="k-cards">${s.cards.map(c => `<div class="k-card a-left" style="--d:${nd(0.18)}s"><b>${esc(c.k)}</b><span style="font-size:${String(c.v).length > 30 ? 32 : 40}px">${esc(c.v)}</span></div>`).join('')}</div>`);
  if (s.list?.length) out.push(`<div class="k-list">${s.list.map((r, i) => `<div class="k-row a-left" style="--d:${nd(0.18)}s">${r.icon ? `<span class="k-ico ms">${esc(r.icon)}</span>` : `<span class="k-num">${i + 1}</span>`}<span>${esc(r.text)}</span></div>`).join('')}</div>`);
  if (s.chips?.length) out.push(`<div class="k-chips">${s.chips.map(c => `<span class="k-chip a-pop" style="--d:${nd()}s">${esc(c)}</span>`).join('')}</div>`);
  if (s.badge) out.push(`<div class="k-badge a-pop${kind === 'title' ? ' pulse' : ''}" style="--d:${nd(0.2)}s">${esc(s.badge)}</div>`);
  return out.join('');
}

function boxVisual(s, show, t) {
  const p = partOf(s.part);
  if (s.part === 'none') return '';
  return `<div class="st-box${p.kind === 'rain' ? ' is-rain' : ''}">${p.fn({ s, show, t })}</div>`;
}

/* 화면 틀(뉴스 / 영화) */
function frame(show, s, t, inner) {
  const o = show.opts || {};
  const hasLower = o.lower !== false && s.lower;
  if (t.film) {
    return `<div class="st-bg"></div>${inner}
    <div class="st-film-top"></div><div class="st-film-bot"></div>
    <div class="st-film-logo a-left">${esc(show.short)}<small>${esc(show.name)}</small></div>
    <div class="st-film-tag a-up">${esc(s.tag)}</div>
    ${hasLower ? `<div class="st-sub a-up" style="--d:.4s">${esc(s.lower)}</div>` : ''}`;
  }
  return `<div class="st-bg"></div><div class="st-topbar"></div>${inner}
  <div class="st-logo a-left"><b>${esc(show.short)}</b><span>${esc(show.name)}</span></div>
  ${o.live ? `<div class="st-live"><i></i>LIVE</div>` : ''}
  ${hasLower ? `<div class="st-lower a-up" style="bottom:${o.ticker ? 104 : 48}px"><b>${esc(s.tag)}</b><span>${esc(s.lower)}</span></div>` : ''}
  ${o.ticker ? `<div class="st-ticker"><b>HEADLINES</b><div class="st-tick">${tickerText(show)}${tickerText(show)}</div></div>` : ''}`;
}

function bodyArea(show, s, t) {
  const o = show.opts || {};
  if (t.film) return { top: 150, bottom: (o.lower !== false && s.lower) ? 230 : 130 };
  const bottom = 60 + (o.ticker ? 70 : 0) + ((o.lower !== false && s.lower) ? 110 : 0);
  return { top: 190, bottom: Math.max(bottom, 90) };
}

function mainScreen(show, s, t) {
  const L = s.layout || 'split';
  const a = bodyArea(show, s, t);
  const rainP = partOf(s.part).kind === 'rain' ? s.part : null;
  const extraRain = s.rain && s.rain !== 'none' ? partOf(s.rain) : null;
  const overlay = extraRain ? `<div class="st-overlay">${extraRain.fn({ s, show, t })}</div>` : '';
  let inner;
  if (L === 'title' || L === 'center') {
    const bg = rainP ? `<div class="st-overlay">${partOf(rainP).fn({ s, show, t })}</div>` : '';
    const vis = !rainP && s.part !== 'none' ? `<div class="st-mini">${boxVisual(s, show, t)}</div>` : '';
    inner = `${bg}${overlay}<div class="st-body st-center" style="top:${a.top}px;bottom:${a.bottom}px">${vis}${blocks(s, L === 'title' ? 'title' : 'center', t)}</div>`;
  } else {
    const vis = boxVisual(s, show, t);
    inner = `${overlay}<div class="st-body st-split${L === 'split-r' ? ' rev' : ''}" style="top:${a.top}px;bottom:${a.bottom}px">${vis ? `<div class="st-vis">${vis}</div>` : ''}<div class="st-col">${blocks(s, 'split', t)}</div></div>`;
  }
  return frame(show, s, t, inner);
}

function leftScreen(show, s, t, seg) {
  const o = show.opts || {};
  if (t.film) {
    return `<div class="st-bg"></div><div class="st-overlay">${partOf(s.rain && s.rain !== 'none' ? s.rain : 'leaves').fn({ s, show, t })}</div>
    <div class="side-chapter"><div class="side-num a-pop">${String(seg).padStart(2, '0')}</div><div class="side-tag a-up" style="--d:.2s">${esc(s.tag)}</div><div class="side-title a-up" style="--d:.35s">${esc(s.title)}</div><div class="side-show a-up" style="--d:.5s">${esc(show.short)} · ${esc(show.name)}</div></div>`;
  }
  return `<div class="st-bg"></div><div class="side-stripes"></div>
  <div class="side-logo"><div class="a-pop big">${esc(show.short)}</div><i></i><div class="a-up nm" style="--d:.2s">${esc(show.name)}</div>
  <div class="a-up cur" style="--d:.4s"><span>${seg}</span><b>${esc(s.tag)}</b></div>
  ${o.live ? `<div class="st-live static"><i></i>LIVE</div>` : ''}</div>`;
}

function rightScreen(show, s, t) {
  const w = s.words || [];
  return `<div class="st-bg flat"></div>${t.film ? '' : '<div class="st-topbar"></div>'}
  <div class="side-words"><div class="a-left hd"><span>KEY WORDS</span><b>${esc(s.tag)}</b></div>
  <div class="wall">${w.length ? w.map((x, i) => `<span class="a-pop" style="--d:${(0.2 + i * 0.12).toFixed(2)}s;font-size:${w.length > 8 ? 54 : 66}px">${esc(x)}</span>`).join('') : '<em>이 장면에는 단어가 없어요</em>'}</div>
  <div class="ft">오늘 대본에 나오는 영어 단어</div></div>`;
}

function deskScreen(show, s, t, seg) {
  const n = show.scenes.length;
  return `<div class="st-bg flat dark"></div>
  <div class="desk-top"><div class="l"><b>${esc(show.short)}</b><span>STUDIO MONITOR</span></div><div class="onair"><i></i>ON AIR</div><div class="clk" data-clock>00:00:00</div></div>
  <div class="desk-grid"><div class="desk-now"><div class="lb">NOW · ${seg} / ${n - 1}</div><h1 class="a-up" style="font-size:${tsize(s.title, 'split')}px">${esc(s.title)}</h1>${s.sub ? `<p class="a-up" style="--d:.15s">${esc(s.sub)}</p>` : ''}
  <div class="desk-bars">${Array.from({ length: 24 }, (_, i) => `<i style="animation-duration:${(0.6 + (i % 5) * 0.17).toFixed(2)}s;animation-delay:${((i % 7) * 0.09).toFixed(2)}s;${i % 5 === 0 ? 'background:var(--gold)' : ''}"></i>`).join('')}</div></div>
  <div class="desk-list">${show.scenes.map((x, i) => `<div class="${i === seg ? 'on' : i < seg ? 'past' : ''}"><span>${i}</span><b>${esc(x.tag)}</b></div>`).join('')}</div></div>
  ${show.opts?.ticker ? `<div class="desk-tick"><div class="st-tick">${tickerText(show)}${tickerText(show)}</div></div>` : ''}`;
}

/* 바깥에서 쓰는 함수: 무대 한 장 HTML */
export function renderStage(role, show, seg, changed = false) {
  const t = themeOf(show.theme);
  const s = show.scenes[Math.max(0, Math.min(show.scenes.length - 1, seg))] || show.scenes[0];
  const f = { main: mainScreen, left: leftScreen, right: rightScreen, desk: deskScreen }[role] || mainScreen;
  return `<div class="stage-in th-${esc(show.theme || 'newsroom')}${t.film ? ' is-film' : ''}" style="${themeVars(t)}">${f(show, s, t, seg)}<div class="wipe${changed ? ' go' : ''}"></div></div>`;
}

/* 1920×1080 무대를 상자 크기에 맞춰 줄이기 */
export function fitStage(stageEl, boxW, boxH) {
  const k = Math.min(boxW / 1920, boxH / 1080);
  stageEl.style.transform = `translate(-50%,-50%) scale(${k})`;
  return k;
}
