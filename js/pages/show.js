/* v1 — 쇼 열기: 화면 역할 고르기 · 역할별 링크 · 지금 장면 미리보기 · 공유 스냅샷
   왜: 모니터·노트북·휴대폰마다 어떤 링크를 열지 한 화면에서 정하게 */

import * as store from '../store.js';
import { header, prefs, setPref, drwOpen } from '../app.js';
import { $, $$, esc, ic, info, drawer, empty, toast, copyText, confirmBox } from '../ui.js';
import { renderStage, fitStage, ROLES } from '../render.js';
import { themeOf } from '../themes.js';

export function showPage(app, id) {
  let show = null, seg = 0, ro = null;
  const base = location.href.split('#')[0];
  const link = r => `${base}#/${r === 'remote' ? 'remote' : 'play'}/${encodeURIComponent(id)}${r === 'remote' ? '' : '/' + r}`;
  setPref('lastShow', id);

  const draw = () => {
    if (!show) { app.innerHTML = `${header({ back: '#/' })}<main class="wrap view">${empty('쇼를 찾을 수 없어요. 지워졌거나 주소가 바뀌었을 수 있어요.')}</main>`; return; }
    const k = store.kindOf(id); const t = themeOf(show.theme); const n = show.scenes.length;
    const editable = store.canEdit(id, show);
    app.innerHTML = `${header({ back: '#/', icon: 'theaters', title: show.title, sub: `${esc(t.name)} · 장면 ${n}개` })}
    <main class="wrap view showp">
      <section class="sp-top">
        <div class="sp-prev card"><div class="sp-screen"><div class="stage" data-prev></div></div>
          <div class="sp-now"><span class="chip live"><span class="dot"></span>지금 장면</span><b class="serif" data-nowt></b>
          <div class="prog" style="flex:1"><i data-prog></i></div><span class="faint" data-nown></span></div></div>
        <div class="sp-side">
          <p class="eyebrow">어느 화면으로 열까요?</p>
          <div class="roles">${Object.entries(ROLES).map(([r, x]) => `<div class="role ${r === 'remote' ? 'is-remote' : ''}">
            <a class="role-main" href="${r === 'remote' ? `#/remote/${encodeURIComponent(id)}` : `#/play/${encodeURIComponent(id)}/${r}`}">${ic(x.icon)}<span><b>${x.name}</b><small>${x.where}</small></span><em class="chip ${r === 'main' ? 'gold' : 'line'}">${x.tag}</em></a>
            <button class="btn icon sm ghost" data-copy="${r}" aria-label="${x.name} 링크 복사">${ic('link')}</button></div>`).join('')}</div>
          <div class="sp-acts">
            ${editable ? `<a class="btn pri" href="#/edit/${encodeURIComponent(id)}">${ic('edit')}고치기</a>` : ''}
            ${k !== 'local' && !editable ? `<button class="btn" data-dup>${ic('content_copy')}복사해서 내 쇼 만들기</button>` : ''}
            ${k === 'local' ? `<button class="btn ghost danger" data-del>${ic('delete')}지우기</button>` : ''}
          </div>
        </div>
      </section>
      <section class="sec">
        ${drawer({ id: 'sp-scenes', icon: 'view_timeline', title: '장면 순서', state: show.scenes.map(s => esc(s.ko)).join(' → '), badge: `${n}개`, open: drwOpen('sp-scenes', true),
          body: `<ol class="scene-strip">${show.scenes.map((s, i) => `<li data-i="${i}"><span class="no">${String(i).padStart(2, '0')}</span><b>${esc(s.ko)}</b><small>${esc(s.tag)}</small></li>`).join('')}</ol>` })}
        ${drawer({ id: 'sp-how', icon: 'help', title: '준비와 진행', state: '모니터 배치 · 리모컨 · 단축키', open: drwOpen('sp-how'),
          body: `<ul class="how"><li><b>준비</b> 메인은 발표자 뒤 가운데, 24인치 2대는 양옆, 노트북은 발표자 앞에서 카메라를 향하게.</li><li><b>열기</b> 각 기기에서 역할 링크를 열고 “전체 화면”.</li><li><b>진행</b> 휴대폰에서 리모컨을 열고 대사에 맞춰 “다음”.</li><li><b>단축키</b> → 또는 스페이스 다음 · ← 이전 · 숫자 0~9 바로가기.</li></ul>`,
          more: '화면은 로그인 없이 열립니다. 리모컨으로 모든 화면을 함께 넘기려면 리모컨 휴대폰에서 로그인해 주세요. 인터넷이 끊기면 각 화면은 혼자 모드로 바뀌고, 그 화면의 키보드로 넘길 수 있어요.' })}
        ${k === 'cloud' ? drawer({ id: 'sp-share', icon: 'ios_share', title: '공유 링크', state: '지금 모습을 얼려서 공유', open: drwOpen('sp-share'),
          body: `<p class="muted" style="margin:0 0 10px">공유 링크는 지금 모습을 따로 복사해 둔 것이라, 원본을 고쳐도 공유한 화면은 흔들리지 않아요.</p><button class="btn" data-snap>${ic('ios_share')}공유 링크 만들기</button>` }) : ''}
        ${k === 'snap' ? `<p class="chip gold">${ic('lock')}공유본 — 원본을 고쳐도 바뀌지 않아요</p>` : ''}
      </section>
    </main>`;
    const el = $('[data-prev]', app);
    ro?.disconnect(); ro = new ResizeObserver(() => fitStage(el, el.parentNode.clientWidth, el.parentNode.clientHeight)); ro.observe(el.parentNode);
    paint(false);
  };

  const paint = changed => {
    const el = $('[data-prev]', app); if (!el || !show) return;
    seg = Math.min(seg, show.scenes.length - 1);
    el.innerHTML = renderStage('main', show, seg, changed);
    $('[data-nowt]', app).textContent = `${seg}. ${show.scenes[seg].ko}`;
    $('[data-nown]', app).textContent = `${seg} / ${show.scenes.length - 1}`;
    $('[data-prog]', app).style.width = `${(seg / Math.max(1, show.scenes.length - 1)) * 100}%`;
    $$('.scene-strip li', app).forEach(li => li.classList.toggle('on', +li.dataset.i === seg));
  };

  app.addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]'); if (c) copyText(link(c.dataset.copy));
    const li = e.target.closest('.scene-strip li'); if (li) { seg = +li.dataset.i; paint(true); }
    if (e.target.closest('[data-dup]')) {
      if (store.state.online && !store.state.user) toast('로그인하지 않아 이 기기에만 저장돼요');
      const nid = await store.createShow({ ...show, title: show.title + ' (내 것)' }); location.hash = `#/edit/${encodeURIComponent(nid)}`;
    }
    if (e.target.closest('[data-del]') && await confirmBox('쇼를 지울까요?', `“${esc(show.title)}”를 이 기기에서 지웁니다. 되돌릴 수 없어요.`, '지우기', true)) { await store.deleteShow(id); location.hash = '#/'; }
    if (e.target.closest('[data-snap]')) {
      try { const sid = await store.makeSnapshot(show); copyText(`${base}#/show/${encodeURIComponent(sid)}`); }
      catch (er) { toast('공유 링크를 만들려면 로그인해 주세요'); }
    }
  });

  const off1 = store.watchShow(id, d => { const first = !show; show = d; if (first || !d) draw(); else draw(); });
  const off2 = store.watchLive(id, s => { if (show && s !== seg) { seg = s; paint(true); } });
  return () => { off1(); off2(); ro?.disconnect(); };
}
