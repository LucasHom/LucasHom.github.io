// Mural editor (dev server only). Press the "edit mural" button on the home
// page, then drag sprites around. Save writes src/data/site.yaml.
// Served by src/dev/mural-editor.mjs; never part of the live site.

const splash = document.querySelector('.splash');
const mural = document.querySelector('.mural');
const nameEl = document.querySelector('.splash .name');
if (splash && mural && !window.__muralEditor) {
  window.__muralEditor = true;
  init();
}

async function init() {
  const cid = [...(mural.attributes)].find((a) => a.name.startsWith('data-astro-cid'))?.name;
  const SCALES = [0.5, 1, 2, 3, 4, 5, 6];
  let data = [], nameY = 38, sel = -1, on = false, dirty = false, history = [], sprites = null;
  const sizes = {}; // src -> [w, h]

  // ---------- styles for the editor UI ----------
  const css = document.createElement('style');
  css.textContent = `
    .me-btn{position:fixed;top:10px;left:10px;z-index:1000;font:12px/1 Consolas,monospace;padding:8px 10px;border-radius:8px;border:0;background:#1d2830;color:#fff;cursor:pointer}
    .me-on .bob{animation:none!important}
    .me-on .piece{cursor:grab;outline:1px dashed rgb(29 40 48/.25)}
    .me-on .piece.me-sel{outline:2px solid #f26d21;outline-offset:1px}
    .me-on .name{cursor:ns-resize;outline:1px dashed rgb(29 40 48/.35)}
    .me-panel{position:fixed;left:10px;bottom:10px;z-index:1000;width:250px;background:#1d2830;color:#fff;border-radius:10px;padding:10px;font:12px/1.4 Consolas,monospace;display:grid;gap:6px}
    .me-panel[hidden]{display:none}
    .me-panel h4{margin:0;font-size:12px;word-break:break-all;color:#ffd21f}
    .me-panel label{display:flex;justify-content:space-between;align-items:center;gap:6px}
    .me-panel input[type=number]{width:70px;font:inherit}
    .me-panel .row{display:flex;gap:4px;flex-wrap:wrap}
    .me-panel button{font:inherit;padding:4px 7px;border-radius:5px;border:0;cursor:pointer}
    .me-panel .save{background:#3fb34f;color:#fff;font-weight:700}
    .me-panel .help{color:#9fb0bb;font-size:11px}
    .me-pick{position:fixed;inset:5vh 5vw;z-index:1001;background:#eef1f1;border-radius:12px;padding:12px;overflow:auto;font:12px Consolas,monospace;box-shadow:0 10px 40px rgb(0 0 0/.3)}
    .me-pick .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}
    .me-pick .s{background:#fff;border-radius:6px;padding:4px;text-align:center;cursor:pointer;border:2px solid transparent}
    .me-pick .s:hover{border-color:#f26d21}
    .me-pick .s div{height:72px;display:grid;place-items:center}
    .me-pick img{image-rendering:pixelated;max-width:88px;max-height:68px}
    .me-pick h3{margin:12px 0 6px}
  `;
  document.head.append(css);

  const btn = el('button', 'me-btn', 'edit mural');
  document.body.append(btn);
  const panel = el('div', 'me-panel');
  panel.hidden = true;
  document.body.append(panel);
  btn.onclick = () => toggle(!on);

  // ---------- data ----------
  async function load() {
    const r = await fetch('/__mural/data').then((r) => r.json());
    data = r.mural.map((p) => ({ tilt: 0, scale: 1, ...p }));
    nameY = r.nameY;
    await Promise.all(data.map((p) => size(p.src)));
  }
  function size(src) {
    if (sizes[src]) return sizes[src];
    return new Promise((ok) => {
      const im = new Image();
      im.onload = () => ok((sizes[src] = [im.naturalWidth, im.naturalHeight]));
      im.onerror = () => ok((sizes[src] = [16, 16]));
      im.src = src;
    });
  }
  const pxPerArt = () => mural.getBoundingClientRect().width / 240;
  function snapshot() { history.push(JSON.stringify({ data, nameY })); if (history.length > 100) history.shift(); }
  function changed() { dirty = true; render(); }

  // ---------- drawing (same markup as Splash.astro) ----------
  function render() {
    mural.querySelectorAll('.piece').forEach((n) => n.remove());
    data.forEach((p, i) => {
      const [w, h] = sizes[p.src] || [16, 16];
      const span = el('span', 'piece');
      if (cid) span.setAttribute(cid, '');
      span.dataset.i = i;
      span.style.cssText = `--x:${p.x}; --y:${p.y}; --w:${w * p.scale}; --h:${h * p.scale}; rotate:${p.tilt}deg`;
      if (i === sel) span.classList.add('me-sel');
      const img = el('img');
      if (cid) img.setAttribute(cid, '');
      img.src = p.src; img.alt = p.alt || ''; img.draggable = false;
      span.append(img);
      if (p.tint) {
        const t = el('span', 'tint' + (p.tintMode === 'bright' ? ' bright' : ' multiply'));
        if (cid) t.setAttribute(cid, '');
        t.style.cssText = `--tint:${p.tint}; --src:url(${p.src})`;
        span.append(t);
      }
      mural.append(span);
    });
    nameEl.style.setProperty('--name-y', nameY);
    drawPanel();
  }

  function drawPanel() {
    const p = data[sel];
    const file = p ? p.src.split('/').pop() : '';
    panel.innerHTML = `
      ${p ? `<h4>${file}</h4>
      <label>x <input type=number data-k=x value=${p.x}></label>
      <label>y (feet) <input type=number data-k=y value=${p.y}></label>
      <label>scale <input type=number data-k=scale step=0.5 min=0.5 value=${p.scale}></label>
      <label>tilt ° <input type=number data-k=tilt value=${p.tilt}></label>
      <label>tint <span><input type=checkbox data-k=hasTint ${p.tint ? 'checked' : ''}>
        <input type=color data-k=tint value=${p.tint || '#ffffff'}></span></label>
      <label>tint mode <select data-k=tintMode>
        <option ${p.tintMode !== 'bright' ? 'selected' : ''}>multiply</option>
        <option ${p.tintMode === 'bright' ? 'selected' : ''}>bright</option></select></label>
      <div class=row><button data-a=back>send back</button><button data-a=front>bring front</button>
        <button data-a=dup>duplicate</button><button data-a=del>delete</button></div>`
      : `<h4>click a sprite to edit it</h4><div>drag your name up/down to move it</div>`}
      <div class=row><button data-a=add>+ add sprite</button><button data-a=undo>undo</button>
        <button class=save data-a=save>${dirty ? 'save*' : 'saved'}</button></div>
      <div class=help>drag: move · arrows: nudge (shift = 5) · Q/E: tilt · +/-: scale ·
        [ ]: layer · D: duplicate · Del: delete · Ctrl+Z: undo · Ctrl+S: save</div>`;
  }

  panel.addEventListener('change', (e) => {
    const k = e.target.dataset.k, p = data[sel];
    if (!k || !p) return;
    snapshot();
    if (k === 'hasTint') p.tint = e.target.checked ? panel.querySelector('[data-k=tint]').value : null;
    else if (k === 'tint') p.tint = e.target.value;
    else if (k === 'tintMode') p.tintMode = e.target.value;
    else p[k] = Number(e.target.value);
    changed();
  });
  panel.addEventListener('click', async (e) => {
    const a = e.target.dataset.a;
    if (!a) return;
    if (a === 'save') return save();
    if (a === 'undo') return undo();
    if (a === 'add') return pick();
    act(a);
  });

  function act(a) {
    const p = data[sel];
    if (!p) return;
    snapshot();
    if (a === 'back' && sel > 0) { [data[sel - 1], data[sel]] = [data[sel], data[sel - 1]]; sel--; }
    if (a === 'front' && sel < data.length - 1) { [data[sel + 1], data[sel]] = [data[sel], data[sel + 1]]; sel++; }
    if (a === 'dup') { data.splice(sel + 1, 0, { ...p, x: p.x + 6, y: p.y - 6 }); sel++; }
    if (a === 'del') { data.splice(sel, 1); sel = -1; }
    changed();
  }
  function undo() {
    const last = history.pop();
    if (!last) return;
    ({ data, nameY } = JSON.parse(last));
    if (sel >= data.length) sel = -1;
    changed();
  }
  async function save() {
    const r = await fetch('/__mural/save', { method: 'POST', body: JSON.stringify({ mural: data, nameY }) });
    if (!r.ok) return alert('save failed: ' + (await r.text()));
    dirty = false;
    sessionStorage.setItem('mural-editing', '1'); // stay in edit mode after the page reloads
    drawPanel();
  }

  // ---------- adding sprites from the catalog ----------
  async function pick() {
    sprites ??= await fetch('/__mural/sprites').then((r) => r.json());
    const box = el('div', 'me-pick');
    box.innerHTML = `<b>pick a sprite to add</b> (Esc to close)`;
    for (const g of [...new Set(sprites.map((s) => s.game))]) {
      box.insertAdjacentHTML('beforeend', `<h3>${g}</h3>`);
      const grid = el('div', 'grid');
      for (const s of sprites.filter((x) => x.game === g)) {
        const c = el('div', 's');
        c.innerHTML = `<div><img src="/__mural/sprite/${s.file}"></div>${s.file.split('/')[1]}`;
        c.onclick = async () => {
          const r = await fetch('/__mural/add', { method: 'POST', body: JSON.stringify({ file: s.file }) }).then((r) => r.json());
          if (!r.src) return alert('could not add: ' + r.error);
          await size(r.src);
          snapshot();
          data.push({ src: r.src, alt: s.file.split('/')[1].replace('.png', ''), x: 120, y: 80, scale: 1, tilt: 0 });
          sel = data.length - 1;
          box.remove();
          changed();
        };
        grid.append(c);
      }
      box.append(grid);
    }
    document.body.append(box);
  }

  // ---------- mouse: drag sprites and the name ----------
  mural.addEventListener('pointerdown', (e) => {
    if (!on) return;
    const piece = e.target.closest('.piece');
    if (!piece) return;
    e.preventDefault();
    sel = Number(piece.dataset.i);
    const p = data[sel], start = { x: p.x, y: p.y, mx: e.clientX, my: e.clientY };
    let moved = false;
    render();
    const move = (ev) => {
      const k = pxPerArt();
      const nx = start.x + Math.round((ev.clientX - start.mx) / k);
      const ny = start.y + Math.round((ev.clientY - start.my) / k);
      if (nx === p.x && ny === p.y) return;
      if (!moved) { snapshot(); moved = true; }
      p.x = nx; p.y = ny; dirty = true;
      const n = mural.querySelector(`.piece[data-i="${sel}"]`);
      n.style.setProperty('--x', nx); n.style.setProperty('--y', ny);
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); drawPanel(); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
  });
  nameEl.addEventListener('pointerdown', (e) => {
    if (!on) return;
    e.preventDefault();
    const start = { y: nameY, my: e.clientY };
    snapshot();
    const move = (ev) => {
      nameY = start.y + Math.round((ev.clientY - start.my) / pxPerArt());
      nameEl.style.setProperty('--name-y', nameY); dirty = true;
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); drawPanel(); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
  });
  splash.addEventListener('pointerdown', (e) => {
    if (on && !e.target.closest('.piece') && !e.target.closest('.name')) { sel = -1; render(); }
  });

  // ---------- keyboard ----------
  addEventListener('keydown', (e) => {
    if (!on || e.target.matches('input, select')) return;
    if (e.key === 'Escape') { document.querySelector('.me-pick')?.remove(); sel = -1; return render(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); return save(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return undo(); }
    const p = data[sel];
    if (!p) return;
    const step = e.shiftKey ? 5 : 1;
    const keys = {
      ArrowLeft: () => (p.x -= step), ArrowRight: () => (p.x += step),
      ArrowUp: () => (p.y -= step), ArrowDown: () => (p.y += step),
      q: () => (p.tilt -= step), e: () => (p.tilt += step),
      '+': () => (p.scale = SCALES.find((s) => s > p.scale) ?? p.scale),
      '=': () => (p.scale = SCALES.find((s) => s > p.scale) ?? p.scale),
      '-': () => (p.scale = [...SCALES].reverse().find((s) => s < p.scale) ?? p.scale),
    };
    const k = keys[e.key] || keys[e.key.toLowerCase()];
    if (k) { e.preventDefault(); snapshot(); k(); return changed(); }
    const acts = { '[': 'back', ']': 'front', d: 'dup', Delete: 'del', Backspace: 'del' };
    if (acts[e.key]) { e.preventDefault(); act(acts[e.key]); }
  });
  addEventListener('beforeunload', (e) => { if (on && dirty) e.preventDefault(); });

  async function toggle(v) {
    on = v;
    if (on) { await load(); history = []; dirty = false; sel = -1; render(); }
    else { sessionStorage.removeItem('mural-editing'); location.reload(); return; }
    document.documentElement.classList.toggle('me-on', on);
    panel.hidden = !on;
    btn.textContent = on ? 'done editing' : 'edit mural';
  }
  if (sessionStorage.getItem('mural-editing')) toggle(true);

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
}
