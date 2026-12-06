/* v3 — 오래된 Safari 전체 화면 지원(webkit), 연결 상태 글 정리(간이 연결·예시 쇼도 함께 넘기기)
   v1 — 방송 화면(전체 화면): 메인 · 왼쪽 · 오른쪽 · 데스크
   왜: 리모컨이 장면을 바꾸면 이 화면도 같이 넘어가게. 쇼를 고치면 바로 반영됨. */

import * as store from '../store.js';
import { esc, ic, empty } from '../ui.js';
import { renderStage, fitStage, ROLES } from '../render.js';

export function play(app, id, role) {
  if (!ROLES[role] || role === 'remote') role = 'main';
  let show = null, seg = store.LS.get('seg:' + id, 0), at = 0, hintT;
  app.innerHTML = `<div class="play"><div class="stage" data-stage></div>
  <div class="hint" data-hint><span data-hs></span><button class="btn sm pill gold" data-fs>${ic('fullscreen')}전체 화면</button><a class="btn sm pill" href="#/show/${encodeURIComponent(id)}">${ic('logout')}나가기</a></div></div>`;
  const stg = app.querySelector('[data-stage]'), hint = app.querySelector('[data-hint]');
  const fit = () => fitStage(stg, innerWidth, innerHeight);
  fit(); addEventListener('resize', fit);

  const hs = () => {
    const el = app.querySelector('[data-hs]'); if (!el || !show) return;
    const kind = store.kindOf(id);
    const mode = kind === 'local' ? '이 기기 창끼리 연결' : store.canDriveCloud(id) ? '모든 화면 함께' : store.state.rest ? '간이 연결 · 리모컨을 따라가요' : store.state.online ? '리모컨을 따라가요 · 여기서 넘기면 이 화면만' : '혼자 모드';
    el.innerHTML = `<b>${esc(ROLES[role].name)}</b> · ${seg}. ${esc(show.scenes[seg]?.ko || '')} · ${mode}`;
  };
  const paint = changed => {
    if (!show) return;
    seg = Math.max(0, Math.min(show.scenes.length - 1, seg));
    stg.innerHTML = renderStage(role, show, seg, changed); tick(); hs();
  };
  const go = i => {
    if (!show) return;
    i = Math.max(0, Math.min(show.scenes.length - 1, i));
    if (i === seg) return;
    seg = i; at = Date.now(); store.LS.set('seg:' + id, seg); paint(true);
    store.setLive(id, seg, at).catch(() => {});
  };
  const showHint = () => { hint.classList.remove('off'); clearTimeout(hintT); hintT = setTimeout(() => hint.classList.add('off'), 3500); };
  const tick = () => { const c = stg.querySelector('[data-clock]'); if (c) { const d = new Date(); c.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join(':'); } };

  const key = e => {
    if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); go(seg + 1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(seg - 1); }
    else if (/^[0-9]$/.test(e.key)) go(+e.key);
    else if (e.key === 'f') app.querySelector('[data-fs]').click();
  };
  addEventListener('keydown', key);
  addEventListener('pointermove', showHint);
  stg.addEventListener('click', e => { showHint(); go(seg + (e.clientX > innerWidth / 2 ? 1 : -1)); });
  app.querySelector('[data-fs]').onclick = () => {
    const el = document.documentElement;
    try {
      if (el.requestFullscreen) { const p = el.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      else if (el.webkitRequestFullScreen) el.webkitRequestFullScreen();
    } catch (e) {}
  };
  showHint();

  /* 화면 꺼짐 막기 (지원하는 기기만) */
  let lock = null; const wake = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch (e) {} };
  wake(); const vis = () => document.visibilityState === 'visible' && wake(); document.addEventListener('visibilitychange', vis);

  const off1 = store.watchShow(id, d => {
    const first = !show; show = d;
    if (!d) { app.innerHTML = `<div class="wrap">${empty('쇼를 찾을 수 없어요')}</div>`; return; }
    paint(false); if (first) hs();
  });
  const off2 = store.watchLive(id, (s, stampAt) => {
    if (stampAt && stampAt < at) return;
    at = stampAt || Date.now();
    if (s !== seg) { seg = s; store.LS.set('seg:' + id, seg); paint(true); }
  });
  const off3 = store.heartbeat(id, role);
  const off4 = store.onAuth(() => hs());
  const t = setInterval(tick, 1000);
  return () => { off1(); off2(); off3(); off4(); clearInterval(t); removeEventListener('keydown', key); removeEventListener('resize', fit); removeEventListener('pointermove', showHint); document.removeEventListener('visibilitychange', vis); lock?.release?.(); };
}
