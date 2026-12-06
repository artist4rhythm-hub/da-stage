/* v3 — 연결을 더 튼튼하게
   · 화면 링크를 바로 열어도(Firebase 준비 전) 쇼를 못 찾던 문제 고침 → 준비될 때까지 기다렸다가 연결
   · 오래된 브라우저에서 Firebase가 안 돌아가면 «간이 연결»(몇 초마다 물어보기)로 리모컨을 따라감
   · 예시 쇼(DAN 뉴스 등)도 로그인한 리모컨이면 다른 기기 화면과 함께 넘어감
   v1 — 자료 보관과 화면 연결
   왜: Firebase(daniel-amatz)에 쇼를 저장하고, 리모컨이 누르면 모든 화면이 함께 넘어가게.
   Firebase가 안 열리면 이 기기 안(브라우저 저장소)에서 그대로 동작한다.
   모음: stage_shows(쇼) · stage_live(지금 장면) · stage_snaps(공유 스냅샷) · stage_prefs(내 보기 설정)
         stage_errors(오류 알림판) · stage_config(관제탑 권한) */

import { EXAMPLES } from './data.js';

const CFG = {
  apiKey: 'AIzaSyCtgr79jKqkec6HwqkxYNxSubWAhfEkM7g',
  authDomain: 'daniel-amatz.firebaseapp.com',
  projectId: 'daniel-amatz',
  storageBucket: 'daniel-amatz.firebasestorage.app',
  messagingSenderId: '455744290312',
  appId: '1:455744290312:web:3ce7e7d3e58f6f1d185bbd'
};
const SDK = 'https://www.gstatic.com/firebasejs/10.12.0/';
export const APP_VERSION = 'v3';

let fb = null, db = null, auth = null;
export const state = { user: null, config: null, ready: false, online: false, rest: false };

/* 준비될 때까지 기다렸다가 시작하기 (화면 링크를 바로 열었을 때 필요) */
let readyRes; const readyP = new Promise(r => { readyRes = r; });
function deferred(start) {
  let off = null, dead = false;
  readyP.then(() => { if (!dead) off = start(); });
  return () => { dead = true; if (off) off(); };
}

/* 간이 연결: Firebase 프로그램 없이 주소로 직접 물어보기(읽기만) */
const REST = 'https://firestore.googleapis.com/v1/projects/' + CFG.projectId + '/databases/(default)/documents/';
function getJson(url) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest(); x.open('GET', url, true); x.timeout = 8000;
    x.onload = () => { if (x.status === 404) return res(null); if (x.status < 200 || x.status >= 300) return rej(new Error('http ' + x.status)); try { res(JSON.parse(x.responseText)); } catch (e) { rej(e); } };
    x.onerror = x.ontimeout = () => rej(new Error('net'));
    x.send(null);
  });
}
function dec(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(dec);
  if ('mapValue' in v) return decFields(v.mapValue.fields);
  return null;
}
function decFields(f) { const o = {}; Object.keys(f || {}).forEach(k => { o[k] = dec(f[k]); }); return o; }
const restDoc = path => getJson(REST + path).then(d => (d && d.fields ? decFields(d.fields) : null));
/* 몇 초마다 물어보고, 바뀌었을 때만 알려 줌(화면이 깜박이지 않게) */
function poll(get, ms, cb) {
  let stop = false, t, last;
  const run = () => {
    if (stop) return;
    get().then(v => { const j = JSON.stringify(v); if (!stop && j !== last) { last = j; cb(v); } }, () => {})
      .then(() => { if (!stop) t = setTimeout(run, ms); });
  };
  run();
  return () => { stop = true; clearTimeout(t); };
}
const authSubs = new Set();
export const onAuth = f => { authSubs.add(f); f(state.user); return () => authSubs.delete(f); };

function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
}
const timeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);

export async function initFirebase() {
  try {
    if (window.__stageForceRest) throw new Error('rest');
    await timeout((async () => {
      await loadScript(SDK + 'firebase-app-compat.js');
      await Promise.all([loadScript(SDK + 'firebase-auth-compat.js'), loadScript(SDK + 'firebase-firestore-compat.js')]);
    })(), 9000);
    fb = window.firebase;
    const app = fb.apps.find(a => a.name === 'da-stage') || fb.initializeApp(CFG, 'da-stage');
    auth = app.auth(); db = app.firestore();
    state.online = true;
    auth.onAuthStateChanged(async u => {
      state.user = u ? { uid: u.uid, email: u.email, name: u.displayName || (u.email || '').split('@')[0] } : null;
      authSubs.forEach(f => f(state.user));
    });
    db.collection('stage_config').doc('main').onSnapshot(d => { state.config = d.exists ? d.data() : null; authSubs.forEach(f => f(state.user)); }, () => {});
  } catch (e) { state.online = false; db = null; auth = null; state.rest = true; }
  state.ready = true; readyRes();
  authSubs.forEach(f => { try { f(state.user); } catch (e) {} });
  return state.online;
}

/* ---------- 계정 ---------- */
export async function login(email, pw) { if (!auth) throw new Error('offline'); await auth.signInWithEmailAndPassword(email, pw); }
export async function logout() { if (auth) await auth.signOut(); }
export const isSuper = () => !!(state.user && state.config?.superAdmins?.includes(state.user.uid));
export const perm = key => {
  if (isSuper()) return true;
  if (!state.user) return false;
  const p = state.config?.perms || { memberCreate: true, memberRemote: true };
  return p[key] !== false;
};
export async function claimSuper() {
  if (!db || !state.user) throw new Error('login');
  await db.collection('stage_config').doc('main').set({ superAdmins: [state.user.uid], perms: { memberCreate: true, memberRemote: true }, editors: [] });
}
export async function savePerms(perms) { await db.collection('stage_config').doc('main').update({ perms }); }

/* ---------- 이 기기 저장소 ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem('dastage:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('dastage:' + k, JSON.stringify(v)); } catch (e) {} }
};
export { LS };
const localShows = () => LS.get('shows', {});
const putLocal = (id, data) => { const all = localShows(); all[id] = data; LS.set('shows', all); localBus.post({ type: 'show', id }); };

/* 같은 기기 안의 다른 창끼리 연결 */
const localBus = (() => {
  let ch = null; const subs = new Set();
  try { ch = new BroadcastChannel('da-stage'); ch.onmessage = e => subs.forEach(f => f(e.data)); } catch (e) {}
  return { post: m => { try { ch && ch.postMessage(m); } catch (e) {} subs.forEach(f => { try { f(m); } catch (e) {} }); }, on: f => { subs.add(f); return () => subs.delete(f); } };
})();

export const kindOf = id => id.startsWith('ex~') ? 'example' : id.startsWith('local~') ? 'local' : id.startsWith('snap~') ? 'snap' : 'cloud';
const clone = o => JSON.parse(JSON.stringify(o));
const stamp = () => Date.now();

/* ---------- 쇼 목록 ---------- */
export function watchShows(cb) {
  let cloud = [];
  const emit = () => {
    const ex = Object.entries(EXAMPLES).map(([id, d]) => ({ id, ...d }));
    const loc = Object.entries(localShows()).map(([id, d]) => ({ id, ...d }));
    cb([...cloud, ...loc, ...ex]);
  };
  emit();
  const offBus = localBus.on(m => m.type === 'show' && emit());
  const off = deferred(() => {
    if (db) return db.collection('stage_shows').orderBy('updatedAt', 'desc').limit(60).onSnapshot(q => {
      cloud = q.docs.map(d => ({ id: d.id, ...d.data() })); emit();
    }, () => emit());
    if (state.rest) return poll(() => getJson(REST + 'stage_shows?pageSize=60').then(j => ((j && j.documents) || []).map(d => ({ id: d.name.split('/').pop(), ...decFields(d.fields) })).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))), 30000, list => { cloud = list; emit(); });
    return () => {};
  });
  return () => { off(); offBus(); };
}

/* ---------- 쇼 하나 (바뀌면 바로 반영) ---------- */
export function watchShow(id, cb) {
  const k = kindOf(id);
  if (k === 'example') { cb(EXAMPLES[id] ? clone(EXAMPLES[id]) : null); return () => {}; }
  if (k === 'local') {
    const emit = () => cb(localShows()[id] ? clone(localShows()[id]) : null);
    emit(); return localBus.on(m => m.type === 'show' && m.id === id && emit());
  }
  return deferred(() => {
    const path = k === 'snap' ? 'stage_snaps/' + id.slice(5) : 'stage_shows/' + id;
    if (db) return db.doc(path).onSnapshot(d => cb(d.exists ? d.data() : null), () => cb(null));
    if (state.rest) return poll(() => restDoc(path), 8000, cb);
    cb(null); return () => {};
  });
}

function cleanShow(data) {
  const d = clone(data); delete d.id; delete d.example; return d;
}

export async function createShow(data) {
  const d = cleanShow(data);
  if (db && state.user && perm('memberCreate')) {
    const ref = await db.collection('stage_shows').add({ ...d, ownerUid: state.user.uid, ownerName: state.user.name, editors: [], updatedAt: stamp(), createdAt: stamp() });
    return ref.id;
  }
  const id = 'local~' + Math.random().toString(36).slice(2, 10);
  putLocal(id, { ...d, updatedAt: stamp(), createdAt: stamp() });
  return id;
}

export const canEdit = (id, show) => {
  const k = kindOf(id);
  if (k === 'local') return true;
  if (k !== 'cloud' || !state.user || !show) return false;
  return isSuper() || show.ownerUid === state.user.uid || (show.editors || []).includes(state.user.uid);
};

/* 저장할 때 바로 전 모습을 타임머신에 보관(최근 15개) */
export async function saveShow(id, data, prev, note = '저장') {
  const d = { ...cleanShow(data), updatedAt: stamp() };
  if (kindOf(id) === 'local') {
    const h = LS.get('hist:' + id, []);
    if (prev) h.unshift({ at: stamp(), note, data: cleanShow(prev) });
    LS.set('hist:' + id, h.slice(0, 15));
    putLocal(id, d); return;
  }
  const ref = db.collection('stage_shows').doc(id);
  if (prev) await ref.collection('history').add({ at: stamp(), note, by: state.user?.name || '', data: cleanShow(prev) });
  await ref.set(d, { merge: false });
  pruneHistory(ref).catch(() => {});
}
async function pruneHistory(ref) {
  const q = await ref.collection('history').orderBy('at', 'desc').get();
  const extra = q.docs.slice(15);
  if (extra.length) { const b = db.batch(); extra.forEach(x => b.delete(x.ref)); await b.commit(); }
}
export async function listHistory(id) {
  if (kindOf(id) === 'local') return LS.get('hist:' + id, []).map((h, i) => ({ hid: String(i), ...h }));
  const q = await db.collection('stage_shows').doc(id).collection('history').orderBy('at', 'desc').limit(15).get();
  return q.docs.map(d => ({ hid: d.id, ...d.data() }));
}
/* 되돌리기도 저장으로 처리 → 되돌린 것을 다시 되돌릴 수 있음 */
export async function restoreHistory(id, entry, current) {
  const keep = { ownerUid: current.ownerUid, ownerName: current.ownerName, editors: current.editors || [], createdAt: current.createdAt };
  const data = kindOf(id) === 'local' ? entry.data : { ...entry.data, ...Object.fromEntries(Object.entries(keep).filter(([, v]) => v !== undefined)) };
  await saveShow(id, data, current, '되돌리기 전');
}

export async function deleteShow(id) {
  if (kindOf(id) === 'local') { const all = localShows(); delete all[id]; LS.set('shows', all); localBus.post({ type: 'show', id }); return; }
  const ref = db.collection('stage_shows').doc(id);
  const h = await ref.collection('history').get();
  if (h.size) { const bt = db.batch(); h.docs.forEach(x => bt.delete(x.ref)); await bt.commit(); }
  await ref.delete();
}

/* 공유 스냅샷: 지금 모습을 얼려서 따로 보관 → 원본을 고쳐도 공유한 것은 그대로 */
export async function makeSnapshot(show) {
  if (!db || !state.user) throw new Error('login');
  const d = cleanShow(show); delete d.editors;
  const ref = await db.collection('stage_snaps').add({ ...d, ownerUid: state.user.uid, snapAt: stamp() });
  return 'snap~' + ref.id;
}

/* ---------- 지금 장면 (모든 화면이 함께) ---------- */
export function watchLive(id, cb) {
  const offBus = localBus.on(m => m.type === 'seg' && m.id === id && cb(m.seg, m.at, 'local'));
  const off = kindOf(id) === 'local' ? () => {} : deferred(() => {
    if (db) return db.collection('stage_live').doc(id).onSnapshot(d => { if (d.exists) { const v = d.data(); cb(v.seg | 0, v.at || 0, 'cloud'); } }, () => {});
    if (state.rest) return poll(() => restDoc('stage_live/' + id), 1500, v => { if (v) cb(v.seg | 0, v.at || 0, 'cloud'); });
    return () => {};
  });
  return () => { off(); offBus(); };
}
/* 다른 기기 화면까지 함께 넘길 수 있나(로그인 + 권한) */
export const canDriveCloud = id => kindOf(id) !== 'local' && !!(db && state.user && perm('memberRemote'));
export const canDrive = id => kindOf(id) === 'local' || kindOf(id) === 'example' ? true : canDriveCloud(id);
export async function setLive(id, seg, at) {
  localBus.post({ type: 'seg', id, seg, at });
  if (canDriveCloud(id)) {
    await db.collection('stage_live').doc(id).set({ seg, at, by: state.user.uid });
  }
}

/* 화면이 켜져 있다고 알리기(리모컨에 연결된 화면 수 표시용) */
const CID = LS.get('cid', null) || (() => { const c = Math.random().toString(36).slice(2, 12); LS.set('cid', c); return c; })();
export function heartbeat(id, role) {
  const local = () => localBus.post({ type: 'beat', id, role, cid: CID + role, at: Date.now() });
  const cloud = () => { if (db && kindOf(id) !== 'local') db.collection('stage_live').doc(id).collection('screens').doc(CID + role).set({ role, seen: fb.firestore.FieldValue.serverTimestamp() }).catch(() => {}); };
  local(); cloud();
  const t1 = setInterval(local, 5000), t2 = setInterval(cloud, 25000);
  return () => { clearInterval(t1); clearInterval(t2); };
}
export function watchScreens(id, cb) {
  const seen = new Map();
  const emit = () => { const now = Date.now(); const list = [...seen.values()].filter(v => now - v.at < 60000); cb(list); };
  const offBus = localBus.on(m => { if (m.type === 'beat' && m.id === id) { seen.set(m.cid, { role: m.role, at: m.at }); emit(); } });
  const off = kindOf(id) === 'local' ? () => {} : deferred(() => {
    if (!db) return () => {};
    return db.collection('stage_live').doc(id).collection('screens').onSnapshot(q => {
      q.docs.forEach(d => { const v = d.data(); const at = v.seen?.toMillis ? v.seen.toMillis() : Date.now(); seen.set(d.id, { role: v.role, at }); }); emit();
    }, () => {});
  });
  const t = setInterval(emit, 10000);
  return () => { off(); offBus(); clearInterval(t); };
}

/* ---------- 내 보기 설정 (계정에 저장 → 다른 기기에서도 그대로) ---------- */
export async function loadPrefs() {
  const local = LS.get('prefs', {});
  if (db && state.user) {
    try { const d = await db.collection('stage_prefs').doc(state.user.uid).get(); if (d.exists) { const p = { ...local, ...d.data() }; LS.set('prefs', p); return p; } } catch (e) {}
  }
  return local;
}
let prefT;
export function savePrefs(p) {
  LS.set('prefs', p);
  clearTimeout(prefT);
  prefT = setTimeout(() => { if (db && state.user) db.collection('stage_prefs').doc(state.user.uid).set(p).catch(() => {}); }, 600);
}

/* ---------- 오류 알림판 (입력한 자료는 보내지 않음) ---------- */
let errCount = 0;
export function reportError(msg, where) {
  if (!db || errCount++ > 5) return;
  const ua = navigator.userAgent;
  const dev = /iPhone/.test(ua) ? 'iPhone' : /iPad|Macintosh.*Mobile/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : '기타';
  db.collection('stage_errors').add({ msg: String(msg).slice(0, 300), where: String(where || '').slice(0, 120), page: location.hash.split('/').slice(0, 2).join('/'), dev, ver: APP_VERSION, at: stamp() }).catch(() => {});
}
export async function listErrors() {
  const q = await db.collection('stage_errors').orderBy('at', 'desc').limit(80).get();
  return q.docs.map(d => ({ eid: d.id, ...d.data() }));
}
export async function clearErrors(ids) { const b = db.batch(); ids.forEach(i => b.delete(db.collection('stage_errors').doc(i))); await b.commit(); }
