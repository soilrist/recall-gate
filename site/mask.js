// 녹화용 이름 가림 (?mask=1) — 화면 글 속 상품·브랜드 이름을 ▮▮▮▮ 로 바꾼다. 판정·번호·숫자는 그대로.
// shop/mask.js 는 이 파일의 사본이다 (가게는 다른 출처라 따로 둔다). 고치면 둘 다 고친다.
export const MASK = '▮▮▮▮';
export const NOTE = 'Names hidden for this recording';

export function maskOn(search = globalThis.location?.search ?? '') {
  return new URLSearchParams(search).get('mask') === '1';
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function makeMasker() {
  const names = new Set();
  let re = null;
  const rebuild = () => {
    const long = new Set(); const short = new Set();
    for (const n of names) {
      for (const f of [n, encodeURIComponent(n), encodeURIComponent(n).replace(/%20/g, '+')]) (n.length >= 5 ? long : short).add(f);
    }
    const by = (x, y) => y.length - x.length;
    // 긴 이름은 어디서든(onepeloton.com 속도), 짧은 이름은 낱말 단위로만 가린다 (Row → arrow 방지)
    const parts = [...[...long].sort(by).map(esc)];
    if (short.size) parts.push(`(?<![A-Za-z0-9])(?:${[...short].sort(by).map(esc).join('|')})(?![A-Za-z0-9])`);
    re = parts.length ? new RegExp(parts.join('|'), 'gi') : null;
  };
  return {
    add(...values) {
      for (const v of values) { const s = String(v ?? '').trim(); if (s.length >= 2) names.add(s); }
      rebuild();
    },
    /** 판정 결과 속 이름도 가린다: 제목 "<이름> Recalls …" 의 이름 부분, "Sold at" 값 통째. */
    addFromResult(result) {
      for (const e of result?.evidence ?? []) {
        const m = /^(.+?) Recalls?\b/.exec(e?.title ?? '');
        if (m) this.add(m[1]);
        // 결과 안 "Model <이름>" 의 모델명도 가린다 (보통말 bike 는 안 가린다)
        for (const text of [e?.title, e?.target]) {
          for (const mm of String(text ?? '').matchAll(/\bModels?\s+([A-Za-z0-9][\w-]*)/g)) this.add(mm[1]);
        }
        // "Sold at" 값에는 다른 가게 이름(ebay.com 등)이 들어 있다 → 값 통째로 가린다
        // (카드가 긴 값을 "…" 로 자르므로 가게 이름과 주소도 낱개로 가린다)
        if (e?.retailer) this.addRetailer(e.retailer);
      }
    },
    addRetailer(value) {
      const v = String(value);
      this.add(v, ...(v.match(/[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|co|us)\b/gi) ?? []));
      this.add(...v.split(/\s+(?:stores|nationwide|online|from)\b/i)[0].split(/\s+and\s+|,\s*/));
    },
    text(s) { return re ? String(s).replace(re, MASK) : String(s); },
    tree(root) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = this.text(n.nodeValue);
        if (t !== n.nodeValue) n.nodeValue = t;
      }
    },
    /** 화면이 바뀔 때마다 다시 가린다. */
    watch(root = document.body) {
      this.tree(root);
      new MutationObserver(() => this.tree(root)).observe(root, { childList: true, subtree: true, characterData: true });
    },
  };
}

export function showNote(doc = document) {
  const p = doc.createElement('p');
  p.id = 'mask-note';
  p.className = 'meta';
  p.setAttribute('role', 'status');
  p.style.fontWeight = '600';
  p.textContent = NOTE;
  doc.body.prepend(p);
}
