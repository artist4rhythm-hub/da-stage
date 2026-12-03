/* v1 — 관제탑(수퍼관리자): 권한 켜고 끄기 · 오류 알림판
   왜: 누가 쇼를 만들고 리모컨을 쓸 수 있는지 정하고, 사용자 화면에서 난 오류를 모아 보려고 */

import * as store from '../store.js';
import { header } from '../app.js';
import { $, $$, esc, ic, info, empty, toast, confirmBox, fmtTime } from '../ui.js';

export function admin(app) {
  if (!store.isSuper()) {
    app.innerHTML = `${header({ back: '#/', icon: 'cell_tower', title: '관제탑' })}<main class="wrap view">${empty(store.state.user ? '수퍼관리자만 들어올 수 있어요' : '로그인한 수퍼관리자만 들어올 수 있어요. ⚙에서 로그인해 주세요.')}</main>`;
    return;
  }
  let tab = 'perm';
  const P = [['memberCreate', '쇼 만들기', '로그인한 누구나 새 쇼를 만들 수 있어요. 끄면 수퍼관리자만 만들어요.'], ['memberRemote', '리모컨으로 넘기기', '로그인한 누구나 리모컨으로 모든 화면을 넘길 수 있어요. 끄면 쇼 주인·수퍼관리자만.']];
  const draw = async () => {
    const perms = store.state.config?.perms || {};
    app.innerHTML = `${header({ back: '#/', icon: 'cell_tower', title: '관제탑', sub: '수퍼관리자' })}
    <main class="wrap view adm">
      <section class="hero hero-s"><div class="hero-t"><p class="eyebrow">CONTROL TOWER</p><h1 class="serif">무대 뒤,<br><em>조용한 관제실</em></h1></div><div class="hero-n" aria-hidden="true">${tab === 'perm' ? 'P' : 'E'}</div></section>
      <div class="tabs line" role="tablist"><button role="tab" data-t="perm" aria-selected="${tab === 'perm'}">${ic('toggle_on')}권한</button><button role="tab" data-t="err" aria-selected="${tab === 'err'}">${ic('bug_report')}오류 알림판</button></div>
      <div data-body style="margin-top:18px"></div></main>`;
    const body = $('[data-body]', app);
    if (tab === 'perm') {
      body.innerHTML = `<div class="perm-grid">${P.map(([k, l, t]) => `<label class="perm card"><div><b>${l}</b><small>${t}</small></div><input type="checkbox" class="switch" data-p="${k}" ${perms[k] !== false ? 'checked' : ''} aria-label="${l}"></label>`).join('')}</div>
      <div class="card" style="padding:16px;margin-top:14px"><b>수퍼관리자</b> ${info('계정 고유 번호(uid)로 저장돼요')}<p class="faint" style="margin:6px 0 0;word-break:break-all">${(store.state.config?.superAdmins || []).map(esc).join('<br>')}</p></div>`;
    } else {
      body.innerHTML = `<p class="faint">불러오는 중…</p>`;
      let list = [];
      try { list = await store.listErrors(); } catch (e) { body.innerHTML = empty('오류 알림판을 열지 못했어요', 'bug'); return; }
      if (!list.length) { body.innerHTML = empty('조용합니다 — 모인 오류가 없어요', 'bug'); return; }
      const by = {}; list.forEach(x => by[x.dev] = (by[x.dev] || 0) + 1);
      const max = Math.max(...Object.values(by));
      body.innerHTML = `<div class="card err-sum"><div class="err-n"><b>${list.length}</b><span>최근 오류</span></div><div class="wg-bars" style="flex:1">${Object.entries(by).map(([d, n]) => `<div><span>${esc(d)}</span><div class="prog"><i style="width:${n / max * 100}%"></i></div><em>${n}</em></div>`).join('')}</div>
        <button class="btn sm danger" data-clear>${ic('delete_sweep')}모두 지우기</button></div>
        <ol class="err-list">${list.map(x => `<li class="card"><div><b>${esc(x.msg)}</b><small>${fmtTime(x.at)} · ${esc(x.dev)} · ${esc(x.page || '/')} · ${esc(x.where || '')} · ${esc(x.ver || '')}</small></div></li>`).join('')}</ol>`;
      $('[data-clear]', body).onclick = async () => { if (await confirmBox('오류를 모두 지울까요?', '알림판에서 지워집니다.', '지우기', true)) { await store.clearErrors(list.map(x => x.eid)); toast('지웠어요'); draw(); } };
    }
  };
  app.addEventListener('click', e => { const t = e.target.closest('[data-t]'); if (t) { tab = t.dataset.t; draw(); } });
  app.addEventListener('change', async e => {
    const c = e.target.closest('[data-p]'); if (!c) return;
    const perms = { memberCreate: true, memberRemote: true, ...(store.state.config?.perms || {}), [c.dataset.p]: c.checked };
    try { await store.savePerms(perms); toast('바꿨어요'); } catch (er) { toast('바꾸지 못했어요'); c.checked = !c.checked; }
  });
  draw();
}
