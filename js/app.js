/* v3 — 오래된 브라우저 «간이 연결» 상태를 설정에 표시
   v2 — 무대 화면 앱 시작점: 주소(#/…)에 따라 화면 고르기, 내 보기 설정, ⚙ 설정 서랍
   화면: #/ 홈 · #/show/쇼 · #/play/쇼/역할 · #/remote/쇼 · #/edit/쇼 · #/admin 관제탑
   v2: 오래된 기기(옛날 아이맥 등)에서 안 열리던 문제 고침
       — 보완 기능(compat.js)을 가장 먼저 불러오고, 첫 화면이 실패해도 로딩 화면에 갇히지 않게 함
       — 로딩 화면은 Firebase 연결을 기다리지 않고 첫 화면이 나오면 바로 걷힘 */

import './compat.js';
import * as store from './store.js';
import { $, esc, ic, drawer, toast, enhanceSelects } from './ui.js';
import { home } from './pages/home.js';
import { showPage } from './pages/show.js';
import { play } from './pages/play.js';
import { remote } from './pages/remote.js';
import { edit } from './pages/edit.js';
import { admin } from './pages/admin.js';

export const app = document.getElementById('app');
export let prefs = store.LS.get('prefs', {});
const DEF = { theme: 'system', fs: 1, widgets: { summary: true, quick: true, check: true }, drw: {}, check: {} };
prefs = { ...DEF, ...prefs, widgets: { ...DEF.widgets, ...(prefs.widgets || {}) } };

export function setPref(k, v) { prefs[k] = v; store.savePrefs(prefs); applyPrefs(); }
const mq = matchMedia('(prefers-color-scheme: dark)');
export function applyPrefs() {
  const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.fs = String(prefs.fs || 1);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0C1814' : '#F2F0EB');
}
mq.addEventListener?.('change', applyPrefs);
applyPrefs();

/* 서랍 열고 닫은 것 기억 */
document.addEventListener('toggle', e => {
  const d = e.target; if (!(d instanceof HTMLDetailsElement) || !d.dataset.drw) return;
  prefs.drw = { ...(prefs.drw || {}), [d.dataset.drw]: d.open }; store.savePrefs(prefs);
}, true);
export const drwOpen = (id, def = false) => prefs.drw?.[id] ?? def;

/* 화면 머리: 아이콘 + 화면 이름 · 오른쪽 ⚙ */
export function header({ back = null, icon = 'theaters', title = '무대 화면', sub = '', right = '' } = {}) {
  return `<header class="hdr">${back ? `<a class="btn icon ghost" href="${back}" aria-label="뒤로">${ic('arrow_back')}</a>` : ''}
  <div class="ttl">${ic(icon)}<span>${esc(title)}</span>${sub ? `<small>${sub}</small>` : ''}</div><div class="sp"></div>${right}
  <button class="btn icon ghost" data-settings aria-label="설정">${ic('settings')}</button></header>`;
}

/* ⚙ 설정 서랍 */
export function openSettings() {
  const u = store.state.user;
  const scrim = document.createElement('div'); scrim.className = 'scrim';
  const sh = document.createElement('aside'); sh.className = 'sheet'; sh.setAttribute('aria-label', '설정');
  const themeTabs = [['light', '밝게', 'light_mode'], ['dark', '어둡게', 'dark_mode'], ['system', '기기 따라', 'contrast']];
  const fsTabs = [[1, '보통'], [2, '크게'], [3, '아주 크게']];
  const wl = [['summary', '한눈에 요약'], ['quick', '바로 열기'], ['check', '촬영 전 점검']];
  const cfg = store.state.config;
  sh.innerHTML = `<div class="sheet-h">${ic('settings')}<span style="flex:1">설정</span><button class="btn icon ghost" data-x aria-label="닫기">${ic('close')}</button></div>
  <div class="sheet-b">
  ${drawer({ id: 'set-view', icon: 'palette', title: '보기', state: `${themeTabs.find(t => t[0] === prefs.theme)[1]} · 글자 ${fsTabs.find(t => t[0] == prefs.fs)[1]}`, open: drwOpen('set-view', true),
    body: `<div class="fld"><span>화면 밝기</span><div class="tabs" role="tablist">${themeTabs.map(([v, l, i]) => `<button role="tab" data-th="${v}" aria-selected="${prefs.theme === v}">${ic(i)}${l}</button>`).join('')}</div></div>
    <div class="fld"><span>글자 크기</span><div class="tabs" role="tablist">${fsTabs.map(([v, l]) => `<button role="tab" data-fs="${v}" aria-selected="${prefs.fs == v}">${l}</button>`).join('')}</div></div>`,
    more: '로그인하면 이 설정이 계정에 저장돼서 다른 기기에서도 그대로 열립니다.' })}
  ${drawer({ id: 'set-wid', icon: 'widgets', title: '홈 위젯', state: `${wl.filter(([k]) => prefs.widgets[k]).length}개 켜짐`, open: drwOpen('set-wid'),
    body: wl.map(([k, l]) => `<label style="display:flex;align-items:center;gap:10px;min-height:38px"><input type="checkbox" data-wid="${k}" ${prefs.widgets[k] ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--green)"> ${l}</label>`).join('') })}
  ${drawer({ id: 'set-acc', icon: 'account_circle', title: '계정', state: u ? esc(u.email) : store.state.online ? '로그인 안 함' : store.state.rest && store.state.ready ? '간이 연결 — 보기 전용' : '오프라인 — 이 기기에만 저장', badge: u ? '로그인됨' : '', open: drwOpen('set-acc', !u),
    body: !store.state.online ? `<p class="muted" style="margin:0">지금은 Firebase에 연결되지 않아 이 기기 안에서만 동작해요. 인터넷이 되면 다시 열어 주세요.</p>`
      : u ? `<p style="margin:0 0 10px">${esc(u.name)} <span class="faint">(${esc(u.email)})</span></p><button class="btn" data-logout>${ic('logout')}로그아웃</button>`
      : `<form data-login><label class="fld"><span>이메일</span><input class="inp" type="email" name="e" autocomplete="username" required></label><label class="fld"><span>비밀번호</span><input class="inp" type="password" name="p" autocomplete="current-password" required></label><button class="btn pri" style="width:100%">${ic('login')}로그인</button></form>`,
    more: '다니엘 아마츠 앱과 같은 계정으로 로그인합니다. 화면(메인·왼쪽·오른쪽·데스크)은 로그인 없이 열리고, 리모컨으로 넘기기와 쇼 고치기는 로그인이 필요해요.' })}
  ${u ? drawer({ id: 'set-adm', icon: 'cell_tower', title: '관리자', state: store.isSuper() ? '수퍼관리자' : cfg ? '일반 사용자' : '수퍼관리자 미지정', badge: store.isSuper() ? '관제탑' : '', open: drwOpen('set-adm'),
    body: store.isSuper() ? `<a class="btn pri" href="#/admin">${ic('cell_tower')}관제탑 열기</a>`
      : cfg ? '<p class="muted" style="margin:0">관리자 기능은 수퍼관리자만 쓸 수 있어요.</p>'
      : `<p class="muted" style="margin:0 0 10px">아직 수퍼관리자가 없어요. 처음 한 번, 관리할 사람이 눌러 주세요.</p><button class="btn gold" data-claim>${ic('verified_user')}내가 수퍼관리자 되기</button>` }) : ''}
  ${drawer({ id: 'set-about', icon: 'info', title: '앱 정보', state: `무대 화면 ${store.APP_VERSION}`, open: drwOpen('set-about'),
    body: `<p class="muted" style="margin:0">홈 화면에 설치: 아이폰·아이패드는 공유 → “홈 화면에 추가”, 크롬은 주소창 오른쪽 설치 단추.</p>` })}
  </div>`;
  const close = () => { scrim.remove(); sh.remove(); };
  scrim.onclick = close;
  sh.addEventListener('click', async e => {
    const t = e.target.closest('button,input'); if (!t) return;
    if (t.dataset.x !== undefined) close();
    if (t.dataset.th) { setPref('theme', t.dataset.th); close(); openSettings(); }
    if (t.dataset.fs) { setPref('fs', +t.dataset.fs); close(); openSettings(); }
    if (t.dataset.wid) { prefs.widgets = { ...prefs.widgets, [t.dataset.wid]: t.checked }; store.savePrefs(prefs); route(); }
    if (t.dataset.logout !== undefined) { await store.logout(); toast('로그아웃했어요'); close(); }
    if (t.dataset.claim !== undefined) { try { await store.claimSuper(); toast('수퍼관리자가 되었어요'); close(); } catch (er) { toast('지정하지 못했어요 — 이미 수퍼관리자가 있을 수 있어요'); } }
  });
  sh.querySelector('[data-login]')?.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target;
    try { await store.login(f.e.value.trim(), f.p.value); toast('로그인했어요'); close(); }
    catch (er) { toast('로그인하지 못했어요. 이메일과 비밀번호를 확인해 주세요.'); }
  });
  document.body.append(scrim, sh);
  enhanceSelects(sh);
  sh.querySelector('[data-x]').focus();
}
document.addEventListener('click', e => { if (e.target.closest('[data-settings]')) openSettings(); });

/* 주소에 따라 화면 고르기 */
let cleanup = null;
export function route() {
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  const [, page = '', a = '', b = ''] = location.hash.replace(/^#/, '').split('/').map(decodeURIComponent);
  document.body.classList.toggle('is-play', page === 'play');
  const go = { '': home, show: showPage, play, remote, edit, admin }[page] || home;
  window.scrollTo(0, 0);
  document.body.dataset.dirty = '0';
  /* 화면마다 새 그릇을 써서, 이전 화면의 이벤트가 남지 않게 */
  const view = document.createElement('div'); view.className = 'page-root';
  app.replaceChildren(view);
  cleanup = go(view, a, b) || null;
}
addEventListener('hashchange', () => safeRoute());

/* 오류 알림판으로 보내기 */
addEventListener('error', e => store.reportError(e.message, `${(e.filename || '').split('/').pop()}:${e.lineno}`));
addEventListener('unhandledrejection', e => store.reportError(e.reason?.message || e.reason, 'promise'));

/* 시작 */
function hideLoader() {
  const l = document.querySelector('.loader'); if (!l) return;
  l.classList.add('off'); setTimeout(() => { if (l.parentNode) l.parentNode.removeChild(l); }, 800);
}
function safeRoute() {
  try { route(); return true; }
  catch (e) {
    store.reportError(e && e.message, 'route');
    if (window.__stageFail) window.__stageFail(e && e.message);
    return false;
  }
}
(async () => {
  window.__stageStarted = true;
  if (safeRoute()) hideLoader();
  await store.initFirebase();
  let lastUid, lastCfg;
  store.onAuth(async u => {
    const uid = u ? u.uid : null, cfg = JSON.stringify(store.state.config || null);
    const userChanged = uid !== lastUid, cfgChanged = cfg !== lastCfg;
    if (!userChanged && !cfgChanged) return;
    lastUid = uid; lastCfg = cfg;
    if (u && userChanged) { const p = await store.loadPrefs(); prefs = { ...prefs, ...p, widgets: { ...prefs.widgets, ...(p.widgets || {}) } }; applyPrefs(); }
    const page = location.hash.replace(/^#\//, '').split('/')[0];
    /* 고치는 중인 화면·방송 화면은 다시 그리지 않음(고친 내용이 날아가지 않게) */
    if (page === 'play' || (page === 'edit' && !userChanged)) return;
    if (page === 'edit' && document.body.dataset.dirty === '1') { toast('계정 상태가 바뀌었어요. 저장한 뒤 새로 고쳐 주세요.'); return; }
    safeRoute();
  });
  hideLoader();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
