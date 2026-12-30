/* ---------- own order of the playlists ----------
   Drag a playlist in the music sidebar (touch: hold it first), press Alt+Up/Down, or use its menu (right click, on phones hold the tile in the library).
   The order belongs to the user and is kept in the synced settings (plOrder); "Liked Songs" takes part like any other list. */
Object.assign(TX.en, { poTop: 'Move to the top', poUp: 'Move up', poDown: 'Move down', poAz: 'Sort alphabetically' });
Object.assign(TX.de, { poTop: 'Ganz nach oben', poUp: 'Nach oben', poDown: 'Nach unten', poAz: 'Alphabetisch sortieren' });
/* what is not in the saved order (new playlists) follows at the end, as the server sorted it */
function poSort(list, id) {
  const at = new Map((Array.isArray(CFGU.plOrder) ? CFGU.plOrder : []).map((x, i) => [x, i])); if (!at.size) return list.slice();
  return list.map((x, i) => [x, at.has(id(x)) ? at.get(id(x)) : 1e6 + i]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
}
const poLists = lib => poSort([{ Id: 'liked' }].concat(lib.playlists), p => p.Id);
function poSave(ids) {
  /* playlists that are not here right now (hidden, or just being synced again) keep their place */
  let next = null;
  if (ids) { const here = new Set(ids), rest = ids.slice(); next = (Array.isArray(CFGU.plOrder) ? CFGU.plOrder : []).map(x => here.has(x) ? rest.shift() : x).concat(rest); }
  const p = saveCfg({ plOrder: next });
  if (C.libCache) C.libCache.playlists = ids ? poSort(C.libCache.playlists, x => x.Id) : C.libCache.playlists.slice().sort((a, b) => a.Name.localeCompare(b.Name, undefined, { numeric: true }));
  return p;
}
async function poMove(id, to) {
  const ids = poLists(await loadLibrary()).map(p => p.Id); const i = ids.indexOf(id); if (i < 0) return;
  const n = to === 'top' ? 0 : Math.max(0, Math.min(ids.length - 1, i + to)); if (n === i) return;
  ids.splice(n, 0, ids.splice(i, 1)[0]); poSave(ids); poShow(id);
}
/* show the new order; the entries glide to their new places */
async function poShow(id) {
  if (parse().parts[2] === 'library') route();
  const box = C.sp && C.sp.libList; if (!box || !C.fillLib) return;
  const was = new Map($$('.sp-li', box).map(e => [e.dataset.id, e.offsetTop])); const top = box.scrollTop, focus = box.contains(document.activeElement);
  await C.fillLib(); box.scrollTop = top;
  $$('.sp-li', box).forEach(e => { const d = was.has(e.dataset.id) ? was.get(e.dataset.id) - e.offsetTop : 0; if (d && e.animate) e.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
  const el = id && $$('.sp-li', box).find(e => e.dataset.id === id); if (el) { if (focus) el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }); }
}
async function poMenu(e, id) {
  e.preventDefault(); e.stopPropagation();
  const r = e.currentTarget.getBoundingClientRect(), x = e.clientX || r.left + 40, y = e.clientY || r.bottom;
  const ids = poLists(await loadLibrary()).map(p => p.Id), i = ids.indexOf(id); const ent = [];
  if (i > 0) ent.push({ icon: 'toTop', label: t('poTop'), fn: () => poMove(id, 'top') }, { icon: 'up', label: t('poUp'), fn: () => poMove(id, -1) });
  if (i < ids.length - 1) ent.push({ icon: 'arrDown', label: t('poDown'), fn: () => poMove(id, 1) });
  if (Array.isArray(CFGU.plOrder)) ent.push('-', { icon: 'az', label: t('poAz'), fn: () => { poSave(null); poShow(id); } });
  if (ent.length) openMenu(x, y, ent);
}
/* dragging an entry of the sidebar */
function poDrag(box, el) {
  const id = el.dataset.id; let d = null, hold = 0;
  const shift = () => {
    const at = box.scrollTop + 2, most = Math.min(box.scrollTop + box.clientHeight - 2, d.tops[d.tops.length - 1] + d.hs[d.hs.length - 1] + 6) - d.h;
    const y = Math.max(at, Math.min(most, d.tops[d.from] + d.y - d.y0 + box.scrollTop - d.s0)) - d.tops[d.from]; el.style.transform = 'translateY(' + y + 'px)';
    const mid = d.tops[d.from] + y + d.h / 2; let to = 0; d.els.forEach((o, i) => { if (o !== el && (i < d.from ? mid - d.h / 2 > d.tops[i] + d.hs[i] / 2 : mid + d.h / 2 > d.tops[i] + d.hs[i] / 2)) to++; });
    if (to === d.to) return; d.to = to;
    d.els.forEach((o, i) => { if (o !== el) o.style.transform = i > d.from && i <= to ? 'translateY(' + -d.h + 'px)' : i < d.from && i >= to ? 'translateY(' + d.h + 'px)' : ''; });
  };
  const edge = () => {
    if (!d || !d.on) return; const r = box.getBoundingClientRect(), a = d.y - r.top, b = r.bottom - d.y, v = a < 44 ? -(44 - a) / 4 : b < 44 ? (44 - b) / 4 : 0;
    if (v) { box.scrollTop = Math.min(d.max, box.scrollTop + v); shift(); } d.raf = requestAnimationFrame(edge);
  };
  const start = () => {
    d.on = true; d.els = $$('.sp-li', box); d.from = d.to = d.els.indexOf(el); d.tops = d.els.map(o => o.offsetTop); d.hs = d.els.map(o => o.offsetHeight); d.h = el.offsetHeight; d.s0 = box.scrollTop; d.max = box.scrollHeight - box.clientHeight;
    try { el.setPointerCapture(d.pid); } catch (e) { } box.classList.add('po-on'); el.classList.add('po-drag'); d.raf = requestAnimationFrame(edge);
  };
  const end = drop => {
    clearTimeout(hold); if (!d) return; const s = d; d = null; if (!s.on) return; cancelAnimationFrame(s.raf);
    /* the click that follows must not open the playlist */
    const stop = e => { e.stopPropagation(); e.preventDefault(); }; window.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', stop, true), 60);
    const moved = drop && s.to !== s.from; const rest = s.els.filter(o => o !== el); const y = moved ? (s.to > s.from ? s.tops[s.to] + s.hs[s.to] - s.h : s.tops[s.to]) - s.tops[s.from] : 0;
    el.classList.add('po-drop'); el.style.transform = 'translateY(' + y + 'px)'; if (!moved) rest.forEach(o => { o.style.transform = ''; });
    setTimeout(() => {
      box.classList.remove('po-on'); el.classList.remove('po-drag', 'po-drop'); s.els.forEach(o => { o.style.transform = ''; });
      if (!moved) return; rest.splice(s.to, 0, el);
      if (el.isConnected) { const at = box.scrollTop; box.append(...rest); box.scrollTop = at; } poSave(rest.map(o => o.dataset.id)); if (parse().parts[2] === 'library') route();
    }, 170);
  };
  el.addEventListener('pointerdown', e => {
    if (e.button || d || box.classList.contains('po-on') || e.target.closest('.li-play') && e.pointerType === 'mouse') return;
    d = { pid: e.pointerId, x0: e.clientX, y0: e.clientY, y: e.clientY, touch: e.pointerType !== 'mouse', on: false };
    if (d.touch) hold = setTimeout(() => { if (d) { start(); if (navigator.vibrate) navigator.vibrate(12); } }, 380);
  });
  el.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.pid) return; d.y = e.clientY;
    if (d.on) return shift();
    const far = Math.hypot(e.clientX - d.x0, e.clientY - d.y0);
    if (d.touch) { if (far > 8) end(false); } else if (far > 5) { start(); shift(); }
  });
  el.addEventListener('pointerup', () => end(true)); el.addEventListener('pointercancel', () => end(false));
  el.addEventListener('touchmove', e => { if (d && d.on) e.preventDefault(); }, { passive: false });
  el.addEventListener('contextmenu', e => { if (d && d.touch) { e.preventDefault(); return; } end(false); poMenu(e, id); });
  el.addEventListener('keydown', e => { if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); e.stopPropagation(); poMove(id, e.key === 'ArrowUp' ? -1 : 1); } });
}
