// Mobile quick-scan. Evaluate in the OUTER harness page (the one holding <iframe id="f">).
// Returns a JSON string report for the iframe's current page/scroll state.
(() => {
  const f = document.getElementById('f');
  const d = f.contentDocument, w = f.contentWindow;
  const VW = w.innerWidth, VH = w.innerHeight;
  const de = d.documentElement;
  const sel = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const c = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 3);
    if (c.length) s += '.' + c.join('.');
    const t = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 25);
    return t ? `${s} "${t}"` : s;
  };
  const vis = (el) => {
    const r = el.getBoundingClientRect(), cs = w.getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
  };
  // Is the element clipped by an overflow-x scroller/hidden ancestor (so it can't cause page overflow)?
  const clipped = (el) => {
    for (let p = el.parentElement; p && p !== d.body && p !== de; p = p.parentElement) {
      const ox = w.getComputedStyle(p).overflowX;
      if (ox !== 'visible') { const pr = p.getBoundingClientRect(); if (pr.right <= VW + 1) return true; }
    }
    return false;
  };
  const all = [...d.body.querySelectorAll('*')].filter(vis);
  const rect = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + w.scrollY), Math.round(r.width), Math.round(r.height)]; };

  // (a) overflow (documentElement.clientWidth excludes the vertical scrollbar)
  const overflowEls = all.filter(el => el.getBoundingClientRect().right > de.clientWidth + 1 && !clipped(el) && w.getComputedStyle(el).position !== 'fixed')
    .map(el => ({ s: sel(el), right: Math.round(el.getBoundingClientRect().right) }))
    .sort((a, b) => b.right - a.right).slice(0, 10);
  const overflow = { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, innerWidth: VW, horizontalScroll: de.scrollWidth > de.clientWidth + 1, elements: overflowEls };

  // (b) small tap targets
  const tapSel = 'a, button, input:not([type=hidden]), select, textarea, [role=button]';
  const small = [...d.querySelectorAll(tapSel)].filter(vis).filter(el => { const r = el.getBoundingClientRect(); return r.width < 44 || r.height < 44; });
  const smallTaps = { count: small.length, total: d.querySelectorAll(tapSel).length,
    top: small.slice(0, 10).map(el => { const r = el.getBoundingClientRect(); return `${sel(el)} ${Math.round(r.width)}x${Math.round(r.height)}`; }) };

  // (c) small text (elements owning direct non-empty text nodes)
  const small14 = all.filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(w.getComputedStyle(el).fontSize) < 14);
  const smallText = { count: small14.length, samples: small14.slice(0, 5).map(el => `${sel(el)} ${w.getComputedStyle(el).fontSize}`) };

  // (d) images
  const imgs = [...d.images];
  const imgReport = {
    total: imgs.length,
    noAlt: imgs.filter(i => !i.hasAttribute('alt')).length,
    emptyAlt: imgs.filter(i => i.getAttribute('alt') === '').length,
    noWidthHeight: imgs.filter(i => !(i.getAttribute('width') && i.getAttribute('height'))).length,
    belowFoldNotLazy: imgs.filter(i => i.getBoundingClientRect().top + w.scrollY > VH && i.loading !== 'lazy').length,
    samples: imgs.filter(i => !i.hasAttribute('alt') || (i.getBoundingClientRect().top + w.scrollY > VH && i.loading !== 'lazy')).slice(0, 5).map(i => (i.currentSrc || i.src).split('/').slice(-2).join('/').slice(0, 60)),
  };

  // (e) inputs < 16px (iOS zoom)
  const smallInputs = [...d.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea')].filter(vis)
    .filter(el => parseFloat(w.getComputedStyle(el).fontSize) < 16);
  const inputs = { count: smallInputs.length, samples: smallInputs.slice(0, 5).map(el => `${sel(el)} ${w.getComputedStyle(el).fontSize}`) };

  // (g) fixed / sticky
  const fx = [...d.body.querySelectorAll('*')].filter(el => ['fixed', 'sticky'].includes(w.getComputedStyle(el).position) && vis(el));
  const fixedSticky = { count: fx.length, items: fx.slice(0, 15).map(el => ({ s: sel(el), pos: w.getComputedStyle(el).position, rect: rect(el) })) };

  return JSON.stringify({
    url: w.location.pathname, viewport: [VW, VH], pageHeight: de.scrollHeight,
    overflow, smallTaps, smallText, images: imgReport, smallInputs: inputs, fixedSticky,
  }, null, 1);
})()
