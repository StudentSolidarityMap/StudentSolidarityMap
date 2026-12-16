// Little drawings on the map (people, cyclists, trees).
// Normal visit: only shows what is in decor-data.js.  Add #edit to the address to place, move and delete them.
(function () {
  const editing = location.hash === '#edit';
  const KEY = 'solidarity-decor-draft';
  let items = (typeof DECOR === 'undefined' ? [] : DECOR).map(d => Object.assign({}, d));
  if (editing) { try { items = JSON.parse(localStorage.getItem(KEY)) || items; } catch (e) {} }

  // The drawings to choose from: file, height in pixels at zoom level 17, how often it is offered in the panel
  const DRAWINGS = [["people/cyclist_01.png", 36, 2], ["people/cyclist_02.png", 36, 2], ["people/cyclist_03.png", 34, 2], ["people/cyclist_04.png", 40, 2], ["people/cyclist_05.png", 37, 2], ["people/cyclist_06.png", 34, 2], ["people/cyclist_07.png", 36, 2], ["trees/tree_01.png", 57, 3], ["trees/tree_02.png", 58, 3], ["trees/tree_03.png", 55, 3], ["trees/tree_04.png", 51, 3], ["trees/tree_05.png", 61, 3], ["trees/tree_06.png", 61, 3], ["trees/tree_07.png", 52, 3], ["people/walker_01.png", 46, 2], ["people/walker_02.png", 44, 2], ["people/walker_03.png", 48, 2], ["people/walker_04.png", 48, 2], ["people/walker_05.png", 49, 2], ["people/walker_06.png", 54, 2], ["people/walker_07.png", 51, 2], ["people/walker_08.png", 55, 2], ["people/walker_09.png", 45, 2], ["people/walker_10.png", 45, 2], ["people/walker_11.png", 39, 2], ["people/walker_12.png", 45, 2], ["people/walker_13.png", 61, 2]];
  const STOCK = [];
  DRAWINGS.forEach(([img, h, copies]) => { for (let i = 0; i < copies; i++) STOCK.push({ img: img, h: h }); });

  map.createPane('decorPane').style.zIndex = editing ? 650 : 450; // behind the buildings; on top while editing
  if (!editing) map.getPane('decorPane').style.pointerEvents = 'none'; // never blocks a click on a place

  const ratio = {}; // width / height of each drawing
  const load = src => new Promise(done => {
    const i = new Image();
    i.onload = () => { ratio[src] = i.naturalWidth / i.naturalHeight; done(); };
    i.onerror = done;
    i.src = src;
  });

  let selected = null, stamp = null, panel = null;
  const marks = new Map(); // item -> marker
  function icon(d) {
    const h = Math.max(2, d.h * drawingScale(map.getZoom())), w = h * (ratio[d.img] || 0.6);
    const r = d.rot || 0; // rotation in degrees, around the feet of the drawing
    return L.divIcon({ html: '<img src="' + d.img + '" alt="" draggable="false" style="width:100%;height:100%;display:block;pointer-events:none;transform:rotate(' + r + 'deg);transform-origin:50% 100%">',
      iconSize: [w, h], iconAnchor: [w / 2, h], className: 'decor-icon' + (d === selected ? ' decor-selected' : '') });
  }
  const redraw = () => marks.forEach((m, d) => m.setIcon(icon(d)));
  function add(d) {
    const m = L.marker([d.lat, d.lng], { pane: 'decorPane', icon: icon(d), interactive: editing, draggable: editing, keyboard: false }).addTo(map);
    marks.set(d, m);
    if (!editing) return;
    m.on('click dragstart', () => select(d));
    m.on('dragend', () => { const at = m.getLatLng(); d.lat = +at.lat.toFixed(6); d.lng = +at.lng.toFixed(6); redraw(); keep(); });
  }
  function keep() {
    items = [...marks.keys()];
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    if (panel) panel.querySelector('#dc-count').textContent = items.length;
  }
  function select(d) {
    selected = d;
    const m = d && marks.get(d);
    // Only swap the class, so a drag that is just starting is not interrupted
    marks.forEach(x => x._icon && x._icon.classList.toggle('decor-selected', x === m));
    panel.querySelector('#dc-size').disabled = panel.querySelector('#dc-rot').disabled = panel.querySelector('#dc-del').disabled = !d;
    if (d) { panel.querySelector('#dc-size').value = d.h; panel.querySelector('#dc-rot').value = d.rot || 0; panel.querySelector('#dc-rotv').textContent = (d.rot || 0) + '°'; }
  }
  function remove() {
    if (!selected) return;
    marks.get(selected).remove(); marks.delete(selected); select(null); keep();
  }

  function buildPanel() {
    const css = document.createElement('style');
    css.textContent = '.decor-icon{background:none;border:none}.decor-selected{outline:2px dashed #D9707E}' +
      '#dc-stock button{width:44px;height:44px;padding:3px;background:#F9F7EA;border:1px solid #ccc;border-radius:6px;cursor:pointer}' +
      '#dc-stock button.on{border:2px solid #D9707E}#dc-stock img{max-width:100%;max-height:100%}';
    document.head.appendChild(css);
    panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;right:12px;top:12px;z-index:2000;width:270px;max-height:calc(100vh - 90px);overflow-y:auto;' +
      'padding:12px;background:#fff;border:2px solid #183769;border-radius:12px;font:13px Arial;color:#183769';
    panel.innerHTML = '<b>Little drawings</b> (<span id="dc-count"></span> placed)' +
      '<div style="margin:6px 0">Click a drawing, then click the map. Esc = stop. Click a placed drawing to resize or rotate it.</div>' +
      '<div id="dc-stock" style="display:flex;flex-wrap:wrap;gap:4px;max-height:230px;overflow-y:auto"></div>' +
      '<div style="margin:8px 0">Size of selected<input id="dc-size" type="range" min="10" max="200" style="width:100%" disabled></div>' +
      '<div style="margin:8px 0">Rotate selected <span id="dc-rotv">0°</span> <button id="dc-rot0" style="float:right">0°</button><input id="dc-rot" type="range" min="-180" max="180" step="1" style="width:100%" disabled></div>' +
      '<button id="dc-del" disabled>Delete selected</button> <button id="dc-save">Download decor-data.js</button>';
    document.body.appendChild(panel);
    L.DomEvent.disableClickPropagation(panel);
    L.DomEvent.disableScrollPropagation(panel);
    const arm = (s, b) => {
      stamp = s;
      panel.querySelectorAll('#dc-stock button').forEach(x => x.classList.toggle('on', x === b));
      map.getContainer().style.cursor = s ? 'crosshair' : '';
    };
    STOCK.forEach(s => {
      const b = document.createElement('button');
      b.innerHTML = '<img src="' + s.img + '" alt="">';
      b.onclick = () => arm(stamp === s ? null : s, stamp === s ? null : b);
      panel.querySelector('#dc-stock').appendChild(b);
    });
    map.on('click', e => {
      if (!stamp) { select(null); return; }
      const d = { img: stamp.img, h: stamp.h, lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) };
      add(d); select(d); keep();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') arm(null, null);
      if (e.key === 'Delete' || e.key === 'Backspace') remove();
    });
    panel.querySelector('#dc-size').oninput = e => { selected.h = +e.target.value; marks.get(selected).setIcon(icon(selected)); keep(); };
    const turn = v => { selected.rot = +v; panel.querySelector('#dc-rot').value = v; panel.querySelector('#dc-rotv').textContent = v + '°'; marks.get(selected).setIcon(icon(selected)); keep(); };
    panel.querySelector('#dc-rot').oninput = e => turn(e.target.value);
    panel.querySelector('#dc-rot0').onclick = () => selected && turn(0);
    panel.querySelector('#dc-del').onclick = remove;
    panel.querySelector('#dc-save').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['// Little drawings on the map.\nconst DECOR = ' + JSON.stringify(items, null, 1) + ';\n'], { type: 'text/javascript' }));
      a.download = 'decor-data.js'; a.click();
    };
    keep();
  }

  Promise.all([...new Set((editing ? STOCK : []).concat(items).map(d => d.img))].map(load)).then(() => {
    items.forEach(add);
    if (editing) buildPanel();
    map.on('zoomend', redraw);
  });
})();
