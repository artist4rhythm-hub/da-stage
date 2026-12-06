/* v3 — 예시 쇼도 로그인하면 다른 기기 화면과 함께 넘어감(안내 글 바꿈)
   v1 — 리모컨(휴대폰): 이전·다음, 장면 바로가기, 연결된 화면 수, 장면 메모
   왜: 진행자가 대사에 맞춰 한 번 누르면 모든 화면이 함께 넘어가게 */

import * as store from '../store.js';
import { header, openSettings } from '../app.js';
import { $, $$, esc, ic, empty } from '../ui.js';
import { ROLES } from '../render.js';
import { themeOf } from '../themes.js';

export function remote(app, id) {
  let show = null, seg = store.LS.get('seg:' + id, 0), at = 0, screens = [];
  const draw = () => {
    if (!show) { app.innerHTML = `${header({ back: '#/' })}<main class="wrap">${empty('쇼를 찾을 수 없어요')}</main>`; return; }
    app.innerHTML = `${header({ back: `#/show/${encodeURIComponent(id)}`, icon: 'settings_remote', title: '리모컨', sub: esc(show.title) })}
    <main class="wrap view rmt" style="--sa:${themeOf(show.theme).accent}">
      <div class="rmt-conn" data-conn></div>
      <section class="rmt-now card"><div class="rmt-no serif" data-no></div><div class="rmt-txt"><small data-tag></small><b class="serif" data-ko></b><p data-cue></p></div>
        <div class="prog"><i data-prog></i></div></section>
      <ol class="rmt-list" data-list></ol>
      <div class="rmt-nav"><button class="btn" data-prev aria-label="이전 장면">${ic('arrow_back')}이전</button><button class="btn pri" data-next aria-label="다음 장면">다음${ic('arrow_forward')}</button></div>
    </main>`;
    paint(); conn();
  };
  const paint = () => {
    if (!show || !$('[data-no]', app)) return;
    seg = Math.max(0, Math.min(show.scenes.length - 1, seg));
    const s = show.scenes[seg];
    $('[data-no]', app).textContent = String(seg).padStart(2, '0');
    $('[data-tag]', app).textContent = s.tag;
    $('[data-ko]', app).textContent = s.ko;
    $('[data-cue]', app).textContent = s.cue || '메모 없음';
    $('[data-prog]', app).style.width = `${seg / Math.max(1, show.scenes.length - 1) * 100}%`;
    $('[data-list]', app).innerHTML = show.scenes.map((x, i) => `<li><button data-i="${i}" aria-current="${i === seg}"><span>${String(i).padStart(2, '0')}</span><b>${esc(x.ko)}</b><small>${esc(x.tag)}</small></button></li>`).join('');
    $('[data-prev]', app).disabled = seg === 0;
    $('[data-next]', app).disabled = seg === show.scenes.length - 1;
  };
  const conn = () => {
    const el = $('[data-conn]', app); if (!el) return;
    const k = store.kindOf(id);
    const roles = {}; screens.forEach(s => roles[s.role] = (roles[s.role] || 0) + 1);
    const names = Object.entries(roles).map(([r, n]) => `${ROLES[r]?.name || r}${n > 1 ? '×' + n : ''}`);
    if (k !== 'local' && store.state.online && !store.canDriveCloud(id)) {
      el.innerHTML = `<div class="rmt-warn">${ic('lock')}<span>${store.state.user ? '이 계정은 리모컨 권한이 없어요.' : '로그인해야 다른 기기 화면까지 함께 넘어가요.'}</span>${store.state.user ? '' : `<button class="btn sm gold" data-login>로그인</button>`}</div>`;
      return;
    }
    el.innerHTML = `<span class="chip ${screens.length ? 'live' : 'line'}"><span class="dot"></span>화면 ${screens.length}개 연결</span><span class="faint">${names.length ? esc(names.join(' · ')) : k === 'local' || !store.state.online ? '같은 기기 안의 창만 연결돼요' : '화면을 먼저 열어 주세요'}</span>`;
  };
  const go = i => {
    if (!show) return; i = Math.max(0, Math.min(show.scenes.length - 1, i)); if (i === seg) return;
    seg = i; at = Date.now(); store.LS.set('seg:' + id, seg); paint();
    navigator.vibrate?.(18);
    store.setLive(id, seg, at).catch(() => {});
  };
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i);
    if (e.target.closest('[data-prev]')) go(seg - 1);
    if (e.target.closest('[data-next]')) go(seg + 1);
    if (e.target.closest('[data-login]')) openSettings();
  });
  const key = e => { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(seg + 1); } if (e.key === 'ArrowLeft') go(seg - 1); };
  addEventListener('keydown', key);

  const off1 = store.watchShow(id, d => { const first = !show; show = d; first || !d ? draw() : paint(); });
  const off2 = store.watchLive(id, (s, stampAt) => { if (stampAt && stampAt < at) return; at = stampAt || Date.now(); if (s !== seg) { seg = s; paint(); } });
  const off3 = store.watchScreens(id, list => { screens = list; conn(); });
  const off4 = store.onAuth(() => conn());
  return () => { off1(); off2(); off3(); off4(); removeEventListener('keydown', key); };
}
