/* v2 — 오래된 브라우저 보완(옛날 아이맥 Safari 11~14, 오래된 크롬 등)
   왜: 새 브라우저에만 있는 기능을 쓰면 오래된 기기에서 화면이 아예 안 열려서,
       없는 기능을 비슷하게 채워 넣는다. 새 브라우저에서는 아무 일도 하지 않음. */

/* 내용 한꺼번에 바꾸기 (Safari 14 미만 · 크롬 86 미만에는 없음 — 이번 고장의 주원인) */
[Element, DocumentFragment, Document].forEach(C => {
  if (C && C.prototype && !C.prototype.replaceChildren) {
    C.prototype.replaceChildren = function (...nodes) {
      while (this.lastChild) this.removeChild(this.lastChild);
      nodes.forEach(n => this.appendChild(typeof n === 'string' ? document.createTextNode(n) : n));
    };
  }
});

/* 크기 바뀜 감지 (Safari 13.1 미만에는 없음) → 창 크기 바뀔 때마다 다시 맞춤 */
if (!window.ResizeObserver) {
  window.ResizeObserver = class {
    constructor(cb) { this.cb = cb; this.els = []; this.h = () => this.els.forEach(el => this.cb([{ target: el }], this)); }
    observe(el) { this.els.push(el); if (this.els.length === 1) addEventListener('resize', this.h); setTimeout(this.h, 0); setTimeout(this.h, 400); }
    unobserve(el) { this.els = this.els.filter(x => x !== el); }
    disconnect() { this.els = []; removeEventListener('resize', this.h); }
  };
}

/* 다크 모드 변화 감지 (Safari 14 미만은 addListener만 있음) */
try {
  const mq = matchMedia('(prefers-color-scheme: dark)');
  if (mq && !mq.addEventListener && mq.addListener) {
    MediaQueryList.prototype.addEventListener = function (t, f) { this.addListener(f); };
    MediaQueryList.prototype.removeEventListener = function (t, f) { this.removeListener(f); };
  }
} catch (e) {}

/* 속성 켜고 끄기 (Safari 12 미만) */
if (!Element.prototype.toggleAttribute) {
  Element.prototype.toggleAttribute = function (n, f) {
    const on = f === undefined ? !this.hasAttribute(n) : f;
    if (on) this.setAttribute(n, ''); else this.removeAttribute(n);
    return on;
  };
}

/* 화면 비율(16:9) 상자를 못 그리는 브라우저 표시 → CSS에서 높이를 대신 잡아 줌 */
try { if (!(window.CSS && CSS.supports && CSS.supports('aspect-ratio', '1 / 1'))) document.documentElement.classList.add('no-ar'); } catch (e) { document.documentElement.classList.add('no-ar'); }
/* 칸 사이 간격(flex gap)을 못 쓰는 브라우저 표시 */
try {
  const d = document.createElement('div'); d.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute';
  d.appendChild(document.createElement('div')); d.appendChild(document.createElement('div'));
  document.documentElement.appendChild(d); if (d.scrollHeight !== 1) document.documentElement.classList.add('no-gap'); d.remove();
} catch (e) {}
