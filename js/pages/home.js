/* v1 — 홈: 큰 제목 · 고를 수 있는 위젯 · 쇼 목록(작은 미리보기 화면)
   왜: 들어오자마자 쇼를 고르고, 어느 화면으로 열지 바로 정하게 */

import * as store from '../store.js';
import { header, prefs, setPref, drwOpen } from '../app.js';
import { $, $$, esc, ic, info, empty, toast } from '../ui.js';
import { renderStage, fitStage } from '../render.js';
import { themeOf, THEMES } from '../themes.js';
import { PART_IDS } from '../parts.js';
import { blankShow } from '../data.js';

const CHECK = [['wide', '카메라는 가로(16:9)로 고정했어요'], ['bright', '모니터 밝기 최대 · 화면 꺼짐 끄기'], ['remote', '리모컨에 “화면 N개 연결”이 보여요'], ['sound', '배경 음악은 방 안에서 틀어요']];

export function home(app) {
  let shows = [], filter = 'all';
  const ros = [];
  app.innerHTML = `${header({ right: `<button class="btn pri sm" data-new>${ic('add')}<span>새 쇼</span></button>` })}
  <main class="wrap view home">
    <section class="hero">
      <div class="hero-v" aria-hidden="true">STAGE — 무대 — SCÈNE</div>
      <div class="hero-t">
        <p class="eyebrow">막이 오르기 전, 마지막 점검</p>
        <h1 class="serif">오늘 밤의<br><em>작은 무대</em></h1>
        <p class="muted lead">화면마다 역할을 고르고, 리모컨 하나로 함께 넘깁니다.<br>움직이는 그림은 부품 상자에서 이름만 고르면 돼요.</p>
      </div>
      <div class="hero-n" aria-hidden="true" data-count>00</div>
    </section>
    <section class="widgets" data-widgets></section>
    <section class="sec">
      <div class="sec-h"><h2 class="serif">쇼</h2><div class="tabs" role="tablist" data-filter>
        ${[['all', '전체'], ['mine', '내 쇼'], ['local', '이 기기'], ['example', '예시']].map(([k, l]) => `<button role="tab" data-f="${k}" aria-selected="${k === filter}">${l}</button>`).join('')}
      </div></div>
      <div class="shows" data-shows></div>
    </section>
  </main>`;

  const drawShows = () => {
    ros.forEach(r => r.disconnect()); ros.length = 0;
    const u = store.state.user;
    const list = shows.filter(s => filter === 'all' ? true : filter === 'example' ? store.kindOf(s.id) === 'example' : filter === 'local' ? store.kindOf(s.id) === 'local' : u && s.ownerUid === u.uid);
    $('[data-count]', app).textContent = String(shows.filter(s => store.kindOf(s.id) !== 'example').length || shows.length).padStart(2, '0');
    const box = $('[data-shows]', app);
    if (!list.length) { box.innerHTML = empty(filter === 'mine' ? (u ? '아직 만든 쇼가 없어요' : '로그인하면 내 쇼가 여기에 모여요') : '여기는 아직 비어 있어요'); return; }
    box.innerHTML = list.map((s, i) => {
      const t = themeOf(s.theme); const k = store.kindOf(s.id);
      const tag = { example: '예시', local: '이 기기', cloud: s.ownerName ? esc(s.ownerName) : '클라우드', snap: '공유본' }[k];
      return `<article class="sc" style="--sa:${t.accent};--sb:${t.bg}">
        <a class="sc-thumb" href="#/show/${encodeURIComponent(s.id)}" aria-label="${esc(s.title)} 열기"><div class="stage" data-thumb="${i}"></div></a>
        <div class="sc-meta"><span class="sc-no" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <div><h3 class="serif">${esc(s.title)}</h3><p>${esc(t.name)} · 장면 ${s.scenes?.length || 0}개 <span class="chip line">${tag}</span></p></div></div>
        <div class="sc-act"><a class="btn pri sm" href="#/show/${encodeURIComponent(s.id)}">${ic('play_arrow')}화면 열기</a><a class="btn sm" href="#/remote/${encodeURIComponent(s.id)}">${ic('settings_remote')}리모컨</a>
        ${k === 'local' || (k === 'cloud' && store.canEdit(s.id, s)) ? `<a class="btn sm icon" href="#/edit/${encodeURIComponent(s.id)}" aria-label="고치기">${ic('edit')}</a>` : ''}</div>
      </article>`;
    }).join('');
    $$('[data-thumb]', box).forEach(el => {
      const s = list[+el.dataset.thumb]; if (!s?.scenes?.length) return;
      el.innerHTML = renderStage('main', s, Math.min(1, s.scenes.length - 1));
      const ro = new ResizeObserver(() => fitStage(el, el.parentNode.clientWidth, el.parentNode.clientHeight)); ro.observe(el.parentNode); ros.push(ro);
    });
  };

  const drawWidgets = () => {
    const w = prefs.widgets; const box = $('[data-widgets]', app);
    const own = shows.filter(s => store.kindOf(s.id) !== 'example');
    const sceneTotal = shows.reduce((a, s) => a + (s.scenes?.length || 0), 0);
    const maxS = Math.max(1, ...shows.map(s => s.scenes?.length || 0));
    const last = shows.find(s => s.id === prefs.lastShow) || shows[0];
    const done = CHECK.filter(([k]) => prefs.check?.[k]).length;
    const parts = [];
    if (w.summary) parts.push(`<div class="wg card"><div class="wg-h">${ic('insights')}한눈에 요약 ${info('쇼마다 장면이 몇 개인지 막대로 보여 줘요')}</div>
      <div class="wg-stats"><div><b>${own.length}</b><span>내 쇼</span></div><div><b>${sceneTotal}</b><span>장면</span></div><div><b>${PART_IDS.length - 1}</b><span>움직임 부품</span></div><div><b>${Object.keys(THEMES).length}</b><span>테마</span></div></div>
      <div class="wg-bars">${shows.slice(0, 5).map(s => `<div><span>${esc(s.title)}</span><div class="prog"><i style="width:${((s.scenes?.length || 0) / maxS * 100).toFixed(0)}%"></i></div><em>${s.scenes?.length || 0}</em></div>`).join('')}</div></div>`);
    if (w.quick && last) parts.push(`<div class="wg card wg-quick" style="--sa:${themeOf(last.theme).accent}"><div class="wg-h">${ic('bolt')}바로 열기</div>
      <p class="serif wg-big">${esc(last.title)}</p><p class="faint" style="margin:0 0 12px">${prefs.lastShow === last.id ? '마지막으로 연 쇼' : '첫 번째 쇼'}</p>
      <div class="wg-roles"><a class="btn pri sm" href="#/play/${encodeURIComponent(last.id)}/main">${ic('tv')}메인</a><a class="btn sm" href="#/play/${encodeURIComponent(last.id)}/left">왼쪽</a><a class="btn sm" href="#/play/${encodeURIComponent(last.id)}/right">오른쪽</a><a class="btn sm" href="#/play/${encodeURIComponent(last.id)}/desk">데스크</a><a class="btn gold sm" href="#/remote/${encodeURIComponent(last.id)}">${ic('settings_remote')}리모컨</a></div></div>`);
    if (w.check) parts.push(`<div class="wg card"><div class="wg-h">${ic('checklist')}촬영 전 점검 <span class="sp"></span><button class="btn xs ghost" data-reset>처음부터</button></div>
      <div class="wg-check"><div class="ring" style="--p:${done / CHECK.length * 100}"><b>${done}/${CHECK.length}</b></div><div>${CHECK.map(([k, l]) => `<label><input type="checkbox" data-ck="${k}" ${prefs.check?.[k] ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div></div>`);
    box.innerHTML = parts.join('');
    box.hidden = !parts.length;
  };

  app.addEventListener('click', async e => {
    const f = e.target.closest('[data-f]'); if (f) { filter = f.dataset.f; $$('[data-f]', app).forEach(b => b.setAttribute('aria-selected', b === f)); drawShows(); }
    if (e.target.closest('[data-new]')) {
      if (store.state.online && !store.state.user) toast('로그인하지 않아 이 기기에만 저장돼요');
      const id = await store.createShow(blankShow()); location.hash = `#/edit/${encodeURIComponent(id)}`;
    }
    if (e.target.closest('[data-reset]')) { setPref('check', {}); drawWidgets(); }
  });
  app.addEventListener('change', e => { const c = e.target.closest('[data-ck]'); if (c) { setPref('check', { ...prefs.check, [c.dataset.ck]: c.checked }); drawWidgets(); } });

  const off = store.watchShows(list => { shows = list; drawWidgets(); drawShows(); });
  return () => { off(); ros.forEach(r => r.disconnect()); };
}
