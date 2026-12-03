/* v1 — 화면 공통 도우미: 알림, 확인 창, 서랍, 고르는 목록, 비었을 때 그림
   왜: 모든 화면이 같은 모양·같은 동작을 쓰게 */

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ic = (name, cls = '') => `<span class="ms ${cls}" aria-hidden="true">${name}</span>`;
export const info = tip => `<button type="button" class="info" data-tip="${esc(tip)}" aria-label="설명: ${esc(tip)}">i</button>`;
export const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

let toastT;
export function toast(msg) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.appendChild(el); clearTimeout(toastT); toastT = setTimeout(() => el.remove(), 2800);
}

export function confirmBox(title, msg, ok = '확인', danger = false) {
  return new Promise(res => {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="card" role="dialog" aria-modal="true"><h3>${esc(title)}</h3><p class="muted">${msg}</p><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px"><button class="btn" data-n>취소</button><button class="btn ${danger ? 'danger' : 'pri'}" data-y>${esc(ok)}</button></div></div>`;
    const done = v => { m.remove(); res(v); };
    m.onclick = e => { if (e.target === m || e.target.closest('[data-n]')) done(false); if (e.target.closest('[data-y]')) done(true); };
    document.body.appendChild(m); m.querySelector('[data-y]').focus();
  });
}

export function modal(html, onMount) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { m.remove(); removeEventListener('keydown', key); };
  const key = e => e.key === 'Escape' && close();
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) close(); });
  addEventListener('keydown', key);
  document.body.appendChild(m); onMount && onMount(m.firstElementChild, close);
  return close;
}

/* 서랍: 이름 · 지금 상태 한 줄 · 상태 표시 */
export function drawer({ id, icon, title, state = '', badge = '', body, more = '', open = false }) {
  return `<details class="drw" data-drw="${esc(id)}" ${open ? 'open' : ''}><summary>${ic(icon, 'lead')}<span class="drw-t">${esc(title)}</span><span class="drw-s">${state}</span>${badge ? `<span class="chip">${badge}</span>` : ''}</summary><div class="drw-b">${body}${more ? `<details class="drw-more"><summary>설명 더 보기</summary><div>${more}</div></details>` : ''}</div></details>`;
}

/* 비었을 때: 작은 그림 + 한 줄 */
export function empty(text, kind = 'stage') {
  const pics = {
    stage: `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M10 78 H110" stroke="currentColor" stroke-width="2" opacity=".4"/><path d="M20 20 Q60 6 100 20 V70 H20 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20 Q34 44 30 70 M100 20 Q86 44 90 70" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/><circle cx="60" cy="52" r="3" fill="currentColor"/><path d="M84 14 l3 -6 l3 6" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".7"/></svg>`,
    bug: `<svg viewBox="0 0 120 90" aria-hidden="true"><circle cx="60" cy="46" r="26" fill="none" stroke="currentColor" stroke-width="2"/><path d="M48 46 l8 8 l16 -18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M20 80 q40 -14 80 0" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".4"/></svg>`
  };
  return `<div class="empty">${pics[kind] || pics.stage}<p>${esc(text)}</p></div>`;
}

/* 고르는 목록: 마우스 쓰는 컴퓨터에서만 화면 안 목록으로 바꿈 */
const fine = () => matchMedia('(pointer:fine)').matches;
export function enhanceSelects(root) {
  if (!fine()) return;
  $$('select.sel:not([data-nice])', root).forEach(sel => {
    sel.dataset.nice = '1'; sel.classList.add('sr'); sel.tabIndex = -1;
    const w = document.createElement('div'); w.className = 'nsel';
    sel.parentNode.insertBefore(w, sel); w.appendChild(sel);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'nsel-btn'; b.setAttribute('aria-haspopup', 'listbox');
    const label = () => { const o = sel.options[sel.selectedIndex]; b.innerHTML = `<span>${esc(o ? o.text : '')}</span>${ic('unfold_more', 'faint')}`; };
    label(); w.appendChild(b);
    let list = null;
    const close = () => { list?.remove(); list = null; document.removeEventListener('pointerdown', out, true); };
    const out = e => { if (!w.contains(e.target)) close(); };
    b.onclick = () => {
      if (list) return close();
      list = document.createElement('div'); list.className = 'nsel-list'; list.setAttribute('role', 'listbox');
      list.innerHTML = [...sel.options].map((o, i) => `<button type="button" role="option" data-i="${i}" aria-selected="${i === sel.selectedIndex}">${esc(o.text)}</button>`).join('');
      list.onclick = e => { const x = e.target.closest('[data-i]'); if (!x) return; sel.selectedIndex = +x.dataset.i; sel.dispatchEvent(new Event('change', { bubbles: true })); label(); close(); b.focus(); };
      w.appendChild(list); document.addEventListener('pointerdown', out, true);
      list.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
    };
    sel.addEventListener('change', label);
  });
}

export const fmtTime = ms => { const d = new Date(ms); const p = n => String(n).padStart(2, '0'); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${p(d.getHours())}:${p(d.getMinutes())}`; };

export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('링크를 복사했어요'); }
  catch (e) { prompt('아래 주소를 복사하세요', t); }
}
