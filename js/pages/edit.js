/* v1 — 쇼 고치기: 장면 목록 · 실제 크기 미리보기 · 장면/쇼 설정 · 타임머신
   왜: 글자를 넣고 움직임 부품을 고르면 바로 무대 모습으로 확인하게 */

import * as store from '../store.js';
import { header, drwOpen } from '../app.js';
import { $, $$, esc, ic, info, drawer, empty, toast, confirmBox, modal, debounce, fmtTime, enhanceSelects } from '../ui.js';
import { renderStage, fitStage, ROLES } from '../render.js';
import { THEMES, themeOf } from '../themes.js';
import { PARTS, ICONS } from '../parts.js';
import { EMPTY_SCENE } from '../data.js';

const LAYOUTS = [
  ['title', '큰 제목', '<rect x="8" y="10" width="44" height="8" rx="2"/><rect x="18" y="22" width="24" height="3" rx="1.5" opacity=".6"/>'],
  ['split', '그림 왼쪽', '<rect x="4" y="6" width="22" height="24" rx="3"/><rect x="30" y="9" width="24" height="5" rx="1.5"/><rect x="30" y="17" width="18" height="3" rx="1.5" opacity=".6"/><rect x="30" y="23" width="20" height="3" rx="1.5" opacity=".6"/>'],
  ['split-r', '그림 오른쪽', '<rect x="34" y="6" width="22" height="24" rx="3"/><rect x="6" y="9" width="24" height="5" rx="1.5"/><rect x="6" y="17" width="18" height="3" rx="1.5" opacity=".6"/><rect x="6" y="23" width="20" height="3" rx="1.5" opacity=".6"/>'],
  ['center', '가운데 + 흩날림', '<g opacity=".5"><circle cx="10" cy="8" r="1.6"/><circle cx="50" cy="12" r="1.6"/><circle cx="22" cy="28" r="1.6"/><circle cx="44" cy="30" r="1.6"/></g><rect x="12" y="14" width="36" height="6" rx="2"/><rect x="20" y="23" width="20" height="3" rx="1.5" opacity=".6"/>']
];
const clone = o => JSON.parse(JSON.stringify(o));

export function edit(app, id) {
  let show = null, saved = null, cur = 0, role = 'main', tab = 'scene', dirty = false, ro = null, loaded = false;
  const k = store.kindOf(id);

  const setDirty = v => { dirty = v; document.body.dataset.dirty = v ? '1' : '0'; const s = $('[data-saved]', app); if (s) { s.textContent = v ? '저장 안 됨' : '저장됨'; s.className = 'chip ' + (v ? 'gold' : 'line'); } };

  const shell = () => {
    if (!show) { app.innerHTML = `${header({ back: '#/' })}<main class="wrap">${empty('쇼를 찾을 수 없어요')}</main>`; return; }
    if (!store.canEdit(id, show)) {
      app.innerHTML = `${header({ back: `#/show/${encodeURIComponent(id)}`, icon: 'edit', title: show.title })}<main class="wrap view">${empty(k === 'example' || k === 'snap' ? '예시·공유본은 바로 고칠 수 없어요. “복사해서 내 쇼 만들기”로 내 것을 만든 뒤 고쳐 주세요.' : store.state.user ? '이 쇼를 고칠 권한이 없어요.' : '로그인하면 고칠 수 있어요. 오른쪽 위 ⚙에서 로그인해 주세요.')}<p style="text-align:center"><a class="btn pri" href="#/show/${encodeURIComponent(id)}">쇼 화면으로</a></p></main>`;
      return;
    }
    app.innerHTML = `${header({ back: `#/show/${encodeURIComponent(id)}`, icon: 'edit_note', title: show.title, sub: `<span class="chip line" data-saved>저장됨</span>`,
      right: `<button class="btn sm ghost" data-hist>${ic('history')}<span class="hide-s">타임머신</span></button><button class="btn sm pri" data-save>${ic('save')}저장</button>` })}
    <main class="ed view">
      <aside class="ed-rail"><div class="rail-h"><b class="serif">장면</b><span class="chip" data-cnt></span>${info('누르면 그 장면을 고칩니다. 순서는 아래 단추로 바꿔요.')}</div>
        <ol data-scenes></ol><button class="btn sm" data-add style="width:100%">${ic('add')}장면 더하기</button></aside>
      <section class="ed-prev">
        <div class="ed-prev-h"><div class="tabs" role="tablist">${['main', 'left', 'right', 'desk'].map(r => `<button role="tab" data-role="${r}" aria-selected="${r === role}">${ROLES[r].name.replace(' 화면', '')}</button>`).join('')}</div>
          <span class="sp"></span><button class="btn sm ghost" data-replay>${ic('replay')}다시 재생</button><a class="btn sm ghost" data-open target="_blank" rel="noopener">${ic('open_in_new')}<span class="hide-s">새 창</span></a></div>
        <div class="ed-screen"><div class="stage" data-stage></div></div>
        <div class="ed-sacts"><span class="serif" data-curname></span><span class="sp"></span>
          <button class="btn xs" data-mv="-1" aria-label="앞으로">${ic('arrow_upward')}</button><button class="btn xs" data-mv="1" aria-label="뒤로">${ic('arrow_downward')}</button>
          <button class="btn xs" data-dupsc>${ic('content_copy')}복제</button><button class="btn xs danger" data-delsc>${ic('delete')}지우기</button></div>
      </section>
      <section class="ed-panel"><div class="tabs line" role="tablist"><button role="tab" data-tab="scene" aria-selected="${tab === 'scene'}">${ic('movie')}장면</button><button role="tab" data-tab="show" aria-selected="${tab === 'show'}">${ic('tune')}쇼 설정</button></div>
        <div data-form></div></section>
    </main>`;
    const el = $('[data-stage]', app);
    ro?.disconnect(); ro = new ResizeObserver(() => fitStage(el, el.parentNode.clientWidth, el.parentNode.clientHeight)); ro.observe(el.parentNode);
    rail(); form(); preview(true); setDirty(dirty);
  };

  const rail = () => {
    $('[data-cnt]', app).textContent = show.scenes.length + '개';
    $('[data-scenes]', app).innerHTML = show.scenes.map((s, i) => `<li><button data-sc="${i}" aria-current="${i === cur}"><span class="no">${String(i).padStart(2, '0')}</span><span class="tx"><b>${esc(s.ko)}</b><small>${esc(s.tag)} · ${esc(PARTS[s.part]?.name || '')}</small></span></button></li>`).join('');
    $('[data-curname]', app).textContent = `${String(cur).padStart(2, '0')} · ${show.scenes[cur].ko}`;
    $('[data-open]', app).href = `#/play/${encodeURIComponent(id)}/${role}`;
  };
  const preview = (anim = false) => { const el = $('[data-stage]', app); if (el) el.innerHTML = renderStage(role, show, cur, false).replace(anim ? '' : 'class="stage-in', anim ? '' : 'class="stage-in still'); };
  const lazyPreview = debounce(() => preview(false), 280);

  /* ---- 입력 부품 ---- */
  const S = () => show.scenes[cur];
  const fld = (label, key, { type = 'text', tip = '', ph = '', src = 'scene', rows = 3 } = {}) => {
    const v = src === 'scene' ? S()[key] : show[key];
    const attr = `data-${src === 'scene' ? 'k' : 'sk'}="${key}" placeholder="${esc(ph)}"`;
    return `<label class="fld"><span>${label}${tip ? info(tip) : ''}</span>${type === 'area' ? `<textarea class="inp" rows="${rows}" ${attr}>${esc(v)}</textarea>` : `<input class="inp" ${attr} value="${esc(v)}">`}</label>`;
  };
  const csv = (label, key, tip) => `<label class="fld"><span>${label}${info(tip)}</span><input class="inp" data-csv="${key}" value="${esc((S()[key] || []).join(', '))}" placeholder="쉼표(,)로 나눠 적기"></label>`;
  const rowsEd = (key, cols) => `<div class="rows" data-rows="${key}">${(S()[key] || []).map((r, i) => `<div class="row">${cols.map(([f, ph, kind]) => kind === 'icon'
    ? `<select class="sel ico-sel" data-ri="${i}" data-rf="${f}" aria-label="아이콘">${ICONS.map(x => `<option value="${x}" ${r[f] === x ? 'selected' : ''}>${x ? x.replace(/_/g, ' ') : '번호'}</option>`).join('')}</select>`
    : `<input class="inp" data-ri="${i}" data-rf="${f}" value="${esc(r[f])}" placeholder="${ph}">`).join('')}<button class="btn xs icon ghost" data-rdel="${i}" aria-label="빼기">${ic('close')}</button></div>`).join('')}
    <button class="btn xs" data-radd="${key}">${ic('add')}한 줄 더하기</button></div>`;

  const sceneForm = () => {
    const s = S(); const p = PARTS[s.part] || PARTS.none;
    const boxParts = Object.entries(PARTS);
    const rainOpts = [['none', '없음'], ...Object.entries(PARTS).filter(([, x]) => x.kind === 'rain').map(([k2, x]) => [k2, x.name])];
    const filled = ['kicker', 'title', 'sub', 'body', 'badge'].filter(x => s[x]).length;
    return `
    ${drawer({ id: 'ed-basic', icon: 'label', title: '기본', state: `${esc(s.ko)} · ${esc(s.tag)}`, open: drwOpen('ed-basic', true),
      body: `<div class="row2">${fld('장면 이름(우리말)', 'ko', { tip: '리모컨과 목록에 보이는 이름' })}${fld('꼬리표(영어)', 'tag', { tip: '자막 띠 왼쪽, 오른쪽 화면 제목에 쓰여요' })}</div>
      <div class="fld"><span>화면 구성${info('그림과 글을 어떻게 놓을지')}</span><div class="lay-pick">${LAYOUTS.map(([v, l, g]) => `<button type="button" data-lay="${v}" aria-pressed="${s.layout === v}"><svg viewBox="0 0 60 36" aria-hidden="true">${g}</svg><span>${l}</span></button>`).join('')}</div></div>
      ${fld('자막 띠', 'lower', { tip: '화면 아래 흰 띠(영화 틀에서는 자막)' })}` })}
    ${drawer({ id: 'ed-text', icon: 'text_fields', title: '큰 글씨', state: esc(s.title), badge: `${filled}칸`, open: drwOpen('ed-text', true),
      body: `${fld('작은 머리글', 'kicker', { ph: '예: LOCAL NEWS' })}${fld('제목', 'title')}${fld('부제', 'sub')}${fld('본문', 'body', { type: 'area' })}${fld('강조 띠', 'badge', { tip: '빨간 띠 한 줄. 큰 제목 구성에서는 깜박이는 글자로 나와요', ph: '예: So heartwarming!' })}` })}
    ${drawer({ id: 'ed-more', icon: 'view_agenda', title: '카드 · 목록 · 칩', state: `카드 ${s.cards.length} · 목록 ${s.list.length} · 칩 ${s.chips.length}`, open: drwOpen('ed-more'),
      body: `<div class="fld"><span>흰 카드${info('위에 작은 머리글, 아래 큰 글씨')}</span>${rowsEd('cards', [['k', '머리글'], ['v', '내용']])}</div>
      <div class="fld"><span>목록${info('아이콘을 “번호”로 두면 1, 2, 3 동그라미로 나와요')}</span>${rowsEd('list', [['icon', '', 'icon'], ['text', '내용']])}</div>
      ${csv('칩(알약 모양 낱말)', 'chips', '예: Kindness, Faith')}`,
      more: '글이 너무 많으면 화면이 빽빽해져요. 한 장면에 카드나 목록 중 하나만 쓰는 것을 추천해요.' })}
    ${drawer({ id: 'ed-move', icon: 'animation', title: '움직임', state: `${esc(p.name)}${s.rain && s.rain !== 'none' ? ' + ' + esc(PARTS[s.rain]?.name) : ''}`, open: drwOpen('ed-move', true),
      body: `<div class="part-pick">${boxParts.map(([k2, x]) => `<button type="button" data-part="${k2}" aria-pressed="${s.part === k2}">${ic(x.icon)}<span>${x.name}</span>${x.kind === 'rain' ? '<i>흩날림</i>' : ''}</button>`).join('')}</div>
      ${s.part === 'image' ? fld('사진 주소', 'image', { ph: 'https://…', tip: '인터넷에 올린 사진 주소. 구글 드라이브 공유 주소는 바로 안 될 수 있어요' }) : ''}
      <label class="fld"><span>화면 전체에 흩날림 더하기${info('그림 위로 별·나뭇잎 같은 것이 함께 떨어져요')}</span><select class="sel" data-k="rain">${rainOpts.map(([v, l]) => `<option value="${v}" ${s.rain === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`,
      more: '새로운 움직임이 필요하면 Claude에게 “이런 느낌의 부품을 하나 더 만들어 줘”라고 부탁하면 부품 상자에 추가돼요.' })}
    ${drawer({ id: 'ed-words', icon: 'abc', title: '단어 · 진행 메모', state: `단어 ${s.words.length}개${s.cue ? ' · 메모 있음' : ''}`, open: drwOpen('ed-words'),
      body: `${csv('오늘의 영어 단어', 'words', '오른쪽 화면에 하나씩 나타나요')}${fld('진행 메모', 'cue', { tip: '리모컨에만 보여요. 예: 앵커 1 인사 → 3초 뒤 다음' })}` })}`;
  };

  const showForm = () => {
    const o = show.opts || {};
    return `
    ${drawer({ id: 'ed-show', icon: 'badge', title: '쇼 이름', state: esc(show.title), open: drwOpen('ed-show', true),
      body: `${fld('쇼 이름(목록에 보이는 이름)', 'title', { src: 'show' })}<div class="row2">${fld('로고 글자', 'short', { src: 'show', tip: '화면 왼쪽 위 로고. 짧을수록 좋아요' })}${fld('작은 이름', 'name', { src: 'show' })}</div>` })}
    ${drawer({ id: 'ed-theme', icon: 'palette', title: '테마', state: esc(themeOf(show.theme).name), open: drwOpen('ed-theme', true),
      body: `<div class="theme-pick">${Object.entries(THEMES).map(([k2, t]) => `<button type="button" data-theme="${k2}" aria-pressed="${show.theme === k2}" style="--a:${t.accent};--b:${t.bg};--c:${t.gold};--i:${t.ink}"><span class="sw"><i></i><i></i><i></i></span><b>${t.name}</b><small>${t.desc}</small></button>`).join('')}</div>`,
      more: '노을·숲 테마는 위아래 검은 띠가 있는 영화 화면으로 나오고, 뉴스룸·종이 테마는 방송국 화면으로 나와요.' })}
    ${drawer({ id: 'ed-frame', icon: 'crop_landscape', title: '화면 틀', state: [o.live && 'LIVE', o.ticker && '헤드라인', o.lower !== false && '자막 띠'].filter(Boolean).join(' · ') || '모두 끔', open: drwOpen('ed-frame'),
      body: [['live', 'LIVE 표시', '오른쪽 위 빨간 LIVE'], ['ticker', '헤드라인 띠', '아래쪽에 흘러가는 글자'], ['lower', '자막 띠', '장면마다 적은 자막 띠']].map(([k2, l, t]) => `<label class="tg"><input type="checkbox" data-opt="${k2}" ${k2 === 'lower' ? (o.lower !== false ? 'checked' : '') : (o[k2] ? 'checked' : '')}><span>${l}</span><small>${t}</small></label>`).join('') })}
    ${k === 'cloud' ? drawer({ id: 'ed-danger', icon: 'warning', title: '쇼 지우기', state: '되돌릴 수 없어요', open: false, body: `<button class="btn danger" data-delshow>${ic('delete_forever')}이 쇼 지우기</button>` }) : ''}`;
  };

  const form = () => { const f = $('[data-form]', app); f.innerHTML = tab === 'scene' ? sceneForm() : showForm(); enhanceSelects(f); };

  const change = (fn, { refreshForm = false, refreshRail = true } = {}) => {
    fn(); setDirty(true);
    if (refreshRail) rail();
    if (refreshForm) { const y = $('.ed-panel', app)?.scrollTop; form(); if (y != null) $('.ed-panel', app).scrollTop = y; }
    lazyPreview();
  };

  app.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.k) change(() => { S()[t.dataset.k] = t.value; });
    else if (t.dataset.sk) change(() => { show[t.dataset.sk] = t.value; if (t.dataset.sk === 'title') $('.hdr .ttl span', app).textContent = t.value; });
    else if (t.dataset.csv) change(() => { S()[t.dataset.csv] = t.value.split(',').map(x => x.trim()).filter(Boolean); });
    else if (t.dataset.ri !== undefined) { const key = t.closest('[data-rows]').dataset.rows; change(() => { S()[key][+t.dataset.ri][t.dataset.rf] = t.value; }); }
  });
  app.addEventListener('change', e => {
    const t = e.target;
    if (t.tagName === 'SELECT' && t.dataset.k) change(() => { S()[t.dataset.k] = t.value; }, { refreshForm: true });
    if (t.tagName === 'SELECT' && t.dataset.ri !== undefined) { const key = t.closest('[data-rows]').dataset.rows; change(() => { S()[key][+t.dataset.ri][t.dataset.rf] = t.value; }); }
    if (t.dataset.opt) change(() => { show.opts = { ...(show.opts || {}), [t.dataset.opt]: t.checked }; }, { refreshForm: true });
  });
  app.addEventListener('click', async e => {
    const b = e.target.closest('button,a'); if (!b) return;
    const d = b.dataset;
    if (d.sc !== undefined) { cur = +d.sc; rail(); form(); preview(true); $('.ed-panel', app).scrollTop = 0; }
    else if (d.role) { role = d.role; $$('[data-role]', app).forEach(x => x.setAttribute('aria-selected', x === b)); rail(); preview(true); }
    else if (d.tab) { tab = d.tab; $$('[data-tab]', app).forEach(x => x.setAttribute('aria-selected', x === b)); form(); }
    else if (d.replay !== undefined) preview(true);
    else if (d.lay) change(() => { S().layout = d.lay; }, { refreshForm: true });
    else if (d.part) change(() => { S().part = d.part; if (PARTS[d.part].kind === 'rain' && /^split/.test(S().layout)) S().layout = 'center'; }, { refreshForm: true });
    else if (d.theme) change(() => { show.theme = d.theme; }, { refreshForm: true });
    else if (d.radd) change(() => { S()[d.radd].push(d.radd === 'cards' ? { k: '', v: '' } : { icon: '', text: '' }); }, { refreshForm: true });
    else if (d.rdel !== undefined) { const key = b.closest('[data-rows]').dataset.rows; change(() => { S()[key].splice(+d.rdel, 1); }, { refreshForm: true }); }
    else if (d.add !== undefined) change(() => { show.scenes.splice(cur + 1, 0, { ...EMPTY_SCENE(), tag: 'SCENE ' + (cur + 2) }); cur++; }, { refreshForm: true });
    else if (d.dupsc !== undefined) change(() => { const c = clone(S()); c.id = Math.random().toString(36).slice(2, 9); c.ko += ' (복제)'; show.scenes.splice(cur + 1, 0, c); cur++; }, { refreshForm: true });
    else if (d.mv) { const j = cur + +d.mv; if (j < 0 || j >= show.scenes.length) return; change(() => { const [x] = show.scenes.splice(cur, 1); show.scenes.splice(j, 0, x); cur = j; }); }
    else if (d.delsc !== undefined) {
      if (show.scenes.length <= 1) return toast('장면이 하나는 있어야 해요');
      if (await confirmBox('장면을 지울까요?', `“${esc(S().ko)}” 장면을 지웁니다. 저장 전이면 저장하지 않고 나가면 돌아와요.`, '지우기', true)) change(() => { show.scenes.splice(cur, 1); cur = Math.max(0, cur - 1); }, { refreshForm: true });
    }
    else if (d.save !== undefined) save();
    else if (d.hist !== undefined) history();
    else if (d.delshow !== undefined && await confirmBox('쇼를 지울까요?', '이 쇼와 타임머신 기록이 모두 사라집니다.', '지우기', true)) { await store.deleteShow(id); setDirty(false); location.hash = '#/'; }
  });

  async function save() {
    try {
      const prev = saved; await store.saveShow(id, show, prev, '저장');
      saved = clone(show); setDirty(false); toast('저장했어요 · 화면에 바로 반영돼요');
    } catch (er) { toast('저장하지 못했어요. 로그인과 인터넷을 확인해 주세요.'); store.reportError(er.message, 'save'); }
  }

  async function history() {
    let list = [];
    try { list = await store.listHistory(id); } catch (er) { return toast('타임머신을 열지 못했어요'); }
    modal(`<h3>${ic('history')} 타임머신</h3><p class="muted" style="margin-top:0">저장할 때마다 바로 전 모습을 보관해요(최근 15개). 되돌리기도 기록되니 다시 되돌릴 수 있어요.</p>
      ${list.length ? `<ol class="hist">${list.map((h, i) => `<li><div><b>${fmtTime(h.at)}</b><small>${esc(h.note || '')}${h.by ? ' · ' + esc(h.by) : ''} · 장면 ${h.data?.scenes?.length || 0}개</small></div><button class="btn sm" data-h="${i}">되돌리기</button></li>`).join('')}</ol>` : empty('아직 보관된 모습이 없어요')}
      <div style="text-align:right;margin-top:14px"><button class="btn" data-close>닫기</button></div>`,
      (card, close) => card.addEventListener('click', async e => {
        const b = e.target.closest('[data-h]'); if (!b) return;
        if (dirty && !await confirmBox('저장하지 않은 내용이 있어요', '되돌리면 지금 고친 내용은 사라져요. 계속할까요?', '되돌리기', true)) return;
        try { setDirty(false); await store.restoreHistory(id, list[+b.dataset.h], saved || show); close(); toast('되돌렸어요 · 되돌리기 전 모습도 보관했어요'); }
        catch (er) { toast('되돌리지 못했어요'); }
      }));
  }

  const keys = e => { if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); if (dirty) save(); } };
  const leave = e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
  addEventListener('keydown', keys); addEventListener('beforeunload', leave);

  const off = store.watchShow(id, d => {
    if (!loaded) { loaded = true; show = d ? clone(d) : null; saved = d ? clone(d) : null; if (show) show.opts = show.opts || {}; shell(); return; }
    if (!d) return;
    const same = ['scenes', 'theme', 'title', 'opts', 'short', 'name'].every(x => JSON.stringify(d[x] ?? null) === JSON.stringify(show?.[x] ?? null));
    if (!dirty && same) { saved = clone(d); return; }
    if (!dirty) { show = clone(d); saved = clone(d); cur = Math.min(cur, show.scenes.length - 1); shell(); }
    else saved = clone(d);
  });
  return () => { off(); ro?.disconnect(); removeEventListener('keydown', keys); removeEventListener('beforeunload', leave); document.body.dataset.dirty = '0'; };
}
