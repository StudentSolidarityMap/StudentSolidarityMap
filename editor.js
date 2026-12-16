// Layout editor for the Solidarity Map.
// Normal visit: only applies layout.js.  Add #edit to the address to move and resize drawings.
(function () {
  const saved = typeof LAYOUT === 'undefined' ? {} : LAYOUT;
  const editing = location.hash === '#edit';
  const KEY = 'solidarity-layout-draft';
  let draft = {};
  if (editing) { try { draft = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} }

  const original = {}; // values from index.html, used by "Reset"
  places.forEach(p => {
    original[p.name] = { width: p.width, anchorX: p.anchorX ?? 0.5, anchorY: p.anchorY ?? 0.8 };
    Object.assign(p, saved[p.name], draft[p.name]);
  });

  // One drawing, several places: the Pierkespark drawing is cut into separate pieces (park, big building,
  // small house). Each piece lifts up on its own and opens its own balloon. A piece is only "hit" where it
  // has drawing on it, not on its transparent corners.
  const OWN_DRAWING = 'Pierkespark';
  const PARTS = [ // bottom piece first; "place" = the place whose balloon the piece opens
    { place: 'Pierkespark', file: 'buildings/pierkespark_park.png' },
    { place: 'Kringwinkel', file: 'buildings/pierkespark_kringwinkel.png' },
    { place: 'Trafiek vzw', file: 'buildings/pierkespark_trafiek.png' }
  ];
  const parts = [];
  const css = document.createElement('style');
  css.textContent = '.leaflet-marker-icon.part{transition:filter .2s,translate .2s}' +
    '.leaflet-marker-icon.part.lift{filter:drop-shadow(0 0 7px rgba(24,55,105,.6));translate:0 -4px}';
  document.head.appendChild(css);
  const byName = n => places.find(p => p.name === n);
  // These places have no drawing of their own, so no yellow fallback dot for them
  makeDot = function (p) {
    if (PARTS.some(x => x.place === p.name && p.name !== OWN_DRAWING)) return L.layerGroup();
    return L.circleMarker([p.lat, p.lng], { pane: 'dotsPane', radius: 7, color: '#183769', weight: 2,
      fillColor: '#EBC767', fillOpacity: 1 }).bindPopup(popupHtml(p), POPUP_OPTIONS);
  };
  function updateParts() {
    const base = drawn.find(x => x.place.name === OWN_DRAWING);
    if (!base) return;
    if (base.marker._icon) base.marker._icon.style.pointerEvents = 'none'; // the whole drawing is never clicked itself
    base.marker.setOpacity(editing ? 1 : 0); // hand editing: whole drawing; normal: the pieces
    parts.forEach(t => {
      t.marker.setIcon(drawingIcon(t.item)); t.marker.setOpacity(editing ? 0 : 1);
      t.marker._icon.classList.add('part'); t.marker._icon.style.pointerEvents = 'none';
      t.marker.setLatLng(base.marker.getLatLng());
    });
  }
  function hitPart(e) { // topmost piece with drawing under the pointer
    for (let i = parts.length - 1; i >= 0 && !editing; i--) {
      const t = parts[i], icon = t.marker._icon; if (!icon) continue;
      const r = icon.getBoundingClientRect(), ev = e.originalEvent;
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) continue;
      try {
        const x = Math.floor((ev.clientX - r.left) / r.width * t.canvas.width), y = Math.floor((ev.clientY - r.top) / r.height * t.canvas.height);
        if (t.canvas.getContext('2d').getImageData(x, y, 1, 1).data[3] > 30) return t;
      } catch (err) { return t; }
    }
    return null;
  }
  function setupParts() {
    const base = drawn.find(x => x.place.name === OWN_DRAWING);
    if (!base) return;
    let hover = null;
    PARTS.forEach(def => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas'); canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        canvas.getContext('2d').drawImage(img, 0, 0);
        const place = Object.create(base.place); place.image = def.file; // same size and position as the whole drawing
        const item = { place, aspect: base.aspect };
        const marker = L.marker(base.marker.getLatLng(), { icon: drawingIcon(item), interactive: false, keyboard: false }).addTo(map);
        parts.push({ def, item, marker, canvas });
        if (parts.length === PARTS.length) { parts.sort((a, b) => PARTS.indexOf(a.def) - PARTS.indexOf(b.def)); updateParts(); }
      };
      img.src = def.file;
    });
    map.on('mousemove', e => {
      const t = hitPart(e);
      if (t === hover) return;
      if (hover && hover.marker._icon) hover.marker._icon.classList.remove('lift');
      hover = t; if (t) t.marker._icon.classList.add('lift');
      map.getContainer().style.cursor = t ? 'pointer' : '';
    });
    map.on('click', e => {
      const t = hitPart(e); if (!t) return;
      L.popup(Object.assign({}, POPUP_OPTIONS, { offset: [0, -6] })).setLatLng(e.latlng).setContent(popupHtml(byName(t.def.place))).openOn(map);
    });
    map.on('zoomend', () => setTimeout(updateParts, 0));
  }

  // Same as the drawingIcon in index.html, but with an adjustable anchor
  drawingIcon = function (item) {
    const w = Math.round(item.place.width * drawingScale(map.getZoom()));
    const h = Math.round(w * item.aspect);
    const ax = item.place.anchorX ?? 0.5, ay = item.place.anchorY ?? 0.8;
    return L.icon({ iconUrl: item.place.image, iconSize: [w, h],
      iconAnchor: [w * ax, h * ay], popupAnchor: [w * (0.5 - ax), -h * ay] });
  };
  const redraw = item => { item.marker.setIcon(drawingIcon(item)); if (item.place.name === OWN_DRAWING && parts.length) updateParts(); };

  function start() {
    drawn.forEach(redraw);
    setupParts();
    if (!editing) return;

    let selected = null;
    const pin = L.circleMarker([0, 0], { pane: 'dotsPane', radius: 5, color: '#fff', weight: 2,
      fillColor: '#D9707E', fillOpacity: 1, interactive: false });

    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2000;width:270px;padding:12px;background:#fff;' +
      'border:2px solid #183769;border-radius:12px;font:13px Arial;color:#183769';
    panel.innerHTML = '<b id="ed-name">Click or drag a drawing</b>' +
      '<div style="margin:8px 0">Size <span id="ed-val"></span><input id="ed-size" type="range" min="40" max="3000" step="10" style="width:100%" disabled></div>' +
      '<button id="ed-reset" disabled>Reset this one</button> <button id="ed-save">Download layout.js</button>' +
      '<div style="margin-top:8px">Pink dot = real location. Zoom level: <span id="ed-zoom"></span></div>';
    document.body.appendChild(panel);
    L.DomEvent.disableClickPropagation(panel);
    L.DomEvent.disableScrollPropagation(panel);
    const el = id => document.getElementById(id);
    const showZoom = () => el('ed-zoom').textContent = map.getZoom();
    map.on('zoomend', showZoom); showZoom();

    function keep(p) {
      draft[p.name] = { width: p.width, anchorX: p.anchorX ?? 0.5, anchorY: p.anchorY ?? 0.8 };
      try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch (e) {}
    }
    function select(item) {
      selected = item;
      const p = item.place;
      el('ed-name').textContent = p.name;
      el('ed-size').value = p.width; el('ed-val').textContent = p.width;
      el('ed-size').disabled = el('ed-reset').disabled = false;
      pin.setLatLng([p.lat, p.lng]).addTo(map);
    }

    drawn.forEach(item => {
      const m = item.marker, p = item.place;
      m.unbindPopup();
      m.options.draggable = true; m.dragging.enable();
      m.on('click dragstart', () => select(item));
      m.on('dragend', () => {
        // Turn the dragged distance into an anchor; the coordinate itself never changes
        const moved = map.latLngToLayerPoint(m.getLatLng()).subtract(map.latLngToLayerPoint([p.lat, p.lng]));
        const size = m.options.icon.options.iconSize;
        p.anchorX = +((p.anchorX ?? 0.5) - moved.x / size[0]).toFixed(3);
        p.anchorY = +((p.anchorY ?? 0.8) - moved.y / size[1]).toFixed(3);
        m.setLatLng([p.lat, p.lng]);
        redraw(item); keep(p);
      });
    });

    el('ed-size').oninput = e => {
      selected.place.width = +e.target.value;
      el('ed-val').textContent = e.target.value;
      redraw(selected); keep(selected.place);
    };
    el('ed-reset').onclick = () => {
      Object.assign(selected.place, original[selected.place.name]);
      redraw(selected); keep(selected.place); select(selected);
    };
    el('ed-save').onclick = () => {
      const out = {};
      places.forEach(p => { out[p.name] = { width: p.width, anchorX: p.anchorX ?? 0.5, anchorY: p.anchorY ?? 0.8 }; });
      const text = '// Saved position and size of each drawing.\nconst LAYOUT = ' + JSON.stringify(out, null, 2) + ';\n';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
      a.download = 'layout.js'; a.click();
    };
  }

  // Wait until all drawings have loaded
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
