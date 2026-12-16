// The "Discover" walks: raspberry line, numbers and a small card.
// Change stops or words in the list below.
(function () {
  const ORANGE = '#FE8537', PINK = '#D9707E'; // PINK = colour of the walk
  const LINE_PINK = PINK;      // colour of the line: the same raspberry

  // The walks (add another one to this list and a choice menu appears by itself). stops: [number, name in Places.xlsx, what you do]
  // line: the walk along the streets [longitude, latitude], from OpenStreetMap (routing.openstreetmap.de)
  const WALKS = [
    { name: 'Brugse Poort', info: '3.1 km · 40 min walking',
      startAt: 'Sint-Lucas Leiekaai', start: 'Start: campus Leiekaai',
      stops: [
        [1, 'Trafiek vzw', 'Lunch at Trafiek, stroll through Pierkespark and shop at the Kringwinkel'],
        [2, 'De Meubelfabriek', 'Visit De Meubelfabriek'],
        [3, 'Akker en Ambacht', 'Shop at Akker en Ambacht'],
        [4, 'Morgen Bakkerij', 'Coffee at Morgen Bakkerij'],
        [5, 'street', 'Wander and shop your way down the street'],
        [6, 'Karoot', 'Dinner at Karoot'],
        [7, 'Come Back Café', 'End the night at Come Back Café, or at De Koer if there is an event or film']
      ],
      also: ['Kringwinkel', 'Pierkespark', 'De Koer'],
      line: [[3.705707,51.056974],[3.705042,51.056743],[3.704482,51.056549],[3.704405,51.056562],[3.704001,51.056932],[3.703335,51.057602],[3.703221,51.057764],[3.703036,51.057781],[3.702121,51.057883],[3.701499,51.057958],[3.702164,51.058357],[3.701497,51.058764],[3.701505,51.058661],[3.7016,51.058584],[3.701505,51.058661],[3.701497,51.058764],[3.702051,51.058426],[3.702142,51.058635],[3.702259,51.058731],[3.702142,51.058635],[3.702051,51.058426],[3.702164,51.058357],[3.701499,51.057958],[3.700543,51.058049],[3.699684,51.058114],[3.699194,51.058137],[3.698753,51.058151],[3.698718,51.058252],[3.69841,51.05843],[3.69893,51.058789],[3.699154,51.058718],[3.69893,51.058789],[3.69841,51.05843],[3.697452,51.058988],[3.69681,51.059373],[3.696305,51.059658],[3.695714,51.059878],[3.695866,51.060346],[3.69616,51.061195],[3.696292,51.061552],[3.695661,51.061776],[3.695963,51.061918],[3.696577,51.062311],[3.697561,51.062962],[3.697729,51.062955],[3.697737,51.062902],[3.698211,51.062742],[3.698844,51.062428],[3.699515,51.062096],[3.699981,51.061855],[3.700482,51.061531],[3.701178,51.061047],[3.701695,51.060693],[3.702503,51.060077],[3.702671,51.059959],[3.703378,51.05955],[3.703504,51.059589],[3.703514,51.059549],[3.704129,51.059197],[3.704071,51.05916],[3.704195,51.05907],[3.704367,51.058857],[3.704611,51.058683],[3.705125,51.05841],[3.705764,51.058171],[3.706701,51.057831],[3.706934,51.057763],[3.706037,51.058077],[3.705458,51.058276],[3.70545,51.05828],[3.70487,51.05853],[3.70437,51.05886],[3.70432,51.05891],[3.70454,51.059],[3.70417,51.05949],[3.70392,51.05966],[3.70387,51.05964],[3.70396,51.05976]] }
  ];
  const flip = l => (l || []).map(c => [c[1], c[0]]);
  WALKS.forEach(w => { w.line = flip(w.line); w.branch = flip(w.branch); });
  let walk = WALKS[0]; // the walk that is chosen

  // the same hand-drawn circle as on the map, for the list in the card
  const dot = (fill, edge) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30"><path fill="' + fill + '" stroke="' + edge + '" stroke-width="2.5" d="M15 2.5C22 2 28 7 27.5 14.5C28.5 22 22 28 14.5 27.5C7 28.5 2 22 2.5 15.5C1.5 8 8 3 15 2.5Z"/></svg>') + '")';

  const css = document.createElement('style');
  css.textContent = `
    #walk { position: fixed; left: 14px; bottom: 100px; z-index: 950; width: min(330px, calc(100vw - 28px)); box-sizing: border-box;
      background: #F8E6E0; color: #2c3e6b; border: 0; border-radius: 20px 26px 20px 24px / 24px 18px 22px 20px;
      padding: 12px 16px; font: 13px/17px 'Open Sans', Arial, sans-serif; box-shadow: 0 2px 12px rgba(60,40,40,.22); display: none; }
    #walk.open { display: block; }
    #walk h2 { margin: 0 30px 3px 0; font-size: 15px; line-height: 19px; }
    #walk .note { margin: 6px 0 2px; }
    #walk .x { position: absolute; right: 10px; top: 8px; border: 0; background: none; color: #2c3e6b; font: 700 24px/24px Arial; cursor: pointer; }
    #walk .more { border: 0; background: none; padding: 4px 0 0; color: #2c3e6b; font: 700 13px 'Open Sans', Arial, sans-serif; cursor: pointer; }
    #walk ol { list-style: none; margin: 8px 0 0; padding: 0; max-height: 46vh; overflow-y: auto; }
    #walk li { display: flex; gap: 10px; position: relative; padding-bottom: 10px; line-height: 18px; cursor: pointer; }
    #walk li:last-child { padding-bottom: 0; }
    #walk li:not(:last-child)::before { content: ''; position: absolute; left: 11px; top: 23px; bottom: 1px; border-left: 2px dashed ${PINK}; opacity: .6; } /* little path linking the stops */
    #walk li b { flex: none; width: 24px; height: 24px; color: #fff; text-align: center; font: 17px/24px 'Patrick Hand', 'Comic Sans MS', cursive; background: ${dot(PINK, 'none')} center / contain no-repeat; }
    #walk li b.start { background-image: ${dot('#FFFDF8', PINK)}; }
    #walk li b.start::after { content: ''; display: block; width: 8px; height: 8px; margin: 8px auto; border-radius: 50%; background: ${PINK}; }
    #walk li.begin span { font-weight: 700; align-self: center; }
    #walk.folded ol { display: none; }
    #walk .back { display: block; border: 0; background: none; padding: 0 0 4px; color: #2c3e6b; font: 12px 'Open Sans', Arial, sans-serif; text-decoration: underline; cursor: pointer; }
    #walk .pick { display: block; width: 100%; margin-top: 10px; padding: 0; text-align: left; background: none; border: 0; color: #2c3e6b; font: 12px/16px 'Open Sans', Arial, sans-serif; cursor: pointer; }
    #walk .pick b { display: block; font-size: 13px; }
    #walk .pick:hover b { text-decoration: underline; }
    .walk-num { position: relative; width: 30px; height: 30px; animation: pop .35s ease-out both; }
    .walk-num svg { position: absolute; left: 0; top: 0; overflow: visible; }
    .walk-num span { position: relative; z-index: 300; display: block; text-align: center; color: #fff; font: 20px/30px 'Patrick Hand', 'Comic Sans MS', cursive; }
    @keyframes pop { from { transform-origin: center; opacity: 0; } to { opacity: 1; } }`;
  document.head.appendChild(css);
  const font = document.createElement('link'); font.rel = 'stylesheet'; // handwritten numbers
  font.href = 'lib/fonts/fonts.css';
  document.head.appendChild(font);

  // A circle that looks coloured in by hand: uneven fill plus a loose pen line that overshoots
  const BLOB = '<svg width="30" height="30" viewBox="0 0 30 30"><path fill="${ORANGE}" d="M15 2.5C22 2 28 7 27.5 14.5C28.5 22 22 28 14.5 27.5C7 28.5 2 22 2.5 15.5C1.5 8 8 3 15 2.5Z"/>' +
    '</svg>';

  const START = '<svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="#FFFDF8" stroke="' + PINK + '" stroke-width="2.5"/><circle cx="15" cy="15" r="4.5" fill="' + PINK + '"/></svg>';

  // Makes the street line look drawn by hand: soft corners and a slow, uneven wave (in screen pixels)
  function sketch(line) {
    const z = map.getZoom(), pts = line.map(c => map.project(c, z)), even = [];
    for (let i = 0; i < pts.length - 1; i++) {          // a point every 9 pixels
      const a = pts[i], d = pts[i + 1].subtract(a), len = Math.hypot(d.x, d.y);
      for (let k = 0; k < len; k += 9) even.push(a.add(d.multiplyBy(k / len)));
    }
    even.push(pts[pts.length - 1]);
    return even.map((p, i) => {
      const r = Math.min(1, i, even.length - 1 - i);     // round off the sharp corners
      let q = L.point(0, 0);
      for (let k = i - r; k <= i + r; k++) q = q.add(even[k]);
      q = q.divideBy(2 * r + 1);
      const d = even[Math.min(i + 1, even.length - 1)].subtract(even[Math.max(i - 1, 0)]);
      const n = Math.hypot(d.x, d.y) || 1, t = i * 9;
      const w = 0.6 * Math.sin(t / 37) + 0.25 * Math.sin(t / 17 + 2); // bigger numbers = more wobble
      return map.unproject(q.add(L.point(-d.y / n * w, d.x / n * w)), z);
    });
  }

  map.createPane('walkLine').style.zIndex = 450;   // above the basemap, below the drawings
  map.createPane('walkNum').style.zIndex = 680;    // above drawings and dots

  const find = name => name === 'street' ? places.find(p => p.street) : places.find(p => p.name === name || p.title === name);

  const card = document.createElement('div'); card.id = 'walk';
  document.body.appendChild(card);
  L.DomEvent.disableClickPropagation(card); L.DomEvent.disableScrollPropagation(card);
  const close = '<button class="x" aria-label="Close">×</button>';
  const fold = f => { card.classList.toggle('folded', f); const m = card.querySelector('.more'); if (m) m.textContent = f ? 'Stops ▾' : 'Stops ▴'; };

  function showChoice() { // first view: pick one of the walks
    card.classList.remove('folded');
    card.innerHTML = close + '<h2>Discover these places on foot</h2><div>Choose a walk</div>' +
      WALKS.map((w, i) => '<button class="pick" data-i="' + i + '"><b>' + esc(w.name) + '</b><span>' + w.info.replace(' walking', '') + '</span></button>').join('');
    card.querySelector('.x').onclick = () => setWalk(false);
    card.querySelectorAll('.pick').forEach(b => b.onclick = () => showWalk(WALKS[+b.dataset.i]));
  }

  function showWalk(w) {
    walk = w;
    card.innerHTML = close + (WALKS.length > 1 ? '<button class="back">← All walks</button>' : '') + '<h2>Discover ' + esc(w.name) + '</h2><div>' + w.info + '</div>' +
      '<p class="note">One of many ways to explore. Every place on the map is worth a visit.</p>' +
      '<button class="more"></button><ol>' +
      (w.start ? '<li class="begin" data-p="' + esc(w.startAt) + '"><b class="start"></b><span>' + esc(w.start) + '</span></li>' : '') +
      w.stops.map(s => '<li data-p="' + esc(s[1]) + '"><b>' + s[0] + '</b><span>' + esc(s[2]) + '</span></li>').join('') + '</ol>';
    card.querySelector('.x').onclick = () => setWalk(false);
    const back = card.querySelector('.back'); if (back) back.onclick = () => { clearWalk(); showChoice(); };
    const more = card.querySelector('.more');
    more.onclick = () => fold(!card.classList.contains('folded'));
    card.querySelectorAll('li').forEach(li => li.onclick = () => {
      const p = find(li.dataset.p); if (p) map.panTo([p.lat, p.lng]);
    });
    const phone = window.innerWidth < 700;
    fold(phone);
    clearWalk(); fade(true);
    map.once('moveend', () => { if (on && walk === w) draw(); });
    map.fitBounds(L.latLngBounds(w.line.concat(w.branch)), { paddingTopLeft: [phone ? 30 : 360, phone ? 110 : 60],
      paddingBottomRight: [phone ? 30 : 60, phone ? 190 : 110], maxZoom: 16, animate: false });
  }

  function clearWalk() {
    timers.forEach(clearTimeout); timers = [];
    layers.forEach(l => map.removeLayer(l)); layers = [];
    map.off('moveend', pending); fade(false);
  }
  function pending() {}

  let on = false, layers = [], timers = [];

  function fade(active) {
    const names = walk.stops.concat(walk.extra || []).map(s => s[1]).concat(walk.also || [], walk.startAt || []);
    const keep = new Set(names.map(find).filter(Boolean));
    drawn.forEach(d => d.marker.setOpacity(active && !keep.has(d.place) && d.place.name !== 'Pijl winkelstraat' ? 0.3 : 1));
    map.eachLayer(l => { if (l instanceof L.CircleMarker && l.options.pane === 'dotsPane')
      l.setStyle({ opacity: active ? 0.3 : 1, fillOpacity: active ? 0.3 : 1 }); });
  }

  function numberIcon(p, html, cls, size) { // sits just above the drawing
    const d = p.street ? null : drawn.find(x => x.place === p);
    const up = d ? p.width * drawingScale(map.getZoom()) * d.aspect * 0.8 : p.street ? 0 : 8;
    return L.divIcon({ className: '', iconSize: [size, size], iconAnchor: [size / 2 + (p.title === 'De Koer' && walk.extra ? 36 : 0), up + size / 2],
      html: '<div class="' + (cls === 'walk-num start' ? 'walk-num' : cls) + '">' + (cls === 'walk-num' ? BLOB.replaceAll('${ORANGE}', PINK) + '<span>' + html + '</span>' : cls === 'walk-num start' ? START : html) + '</div>' });
  }

  function addNumber(p, html, cls) {
    if (!p) return;
    // the shopping street has no building: put its number on the line
    const at = p.street ? [51.06112, 3.70104] : [p.lat, p.lng]; // on the street, next to the yellow arrow
    const m = L.marker(at, { pane: 'walkNum', icon: numberIcon(p, html, cls, 30), title: p.title || p.name }).addTo(map);
    m.bindPopup(popupHtml(p), POPUP_OPTIONS);
    m.walk = { p, html, cls };
    layers.push(m);
  }

  function draw() {
    const w = walk;
    if (w.branch.length) { // dashed side step to the other choice for the last stop
      const side = L.polyline(sketch(w.branch), { pane: 'walkLine', color: LINE_PINK, weight: 3, dashArray: '2 8', interactive: false, smoothFactor: 0 }).addTo(map);
      side.pen = w.branch; layers.push(side);
    }
    const line = L.polyline(sketch(w.line), { pane: 'walkLine', color: LINE_PINK, weight: 3.5, opacity: 1, interactive: false, smoothFactor: 0 }).addTo(map);
    line._updatePath = function () { // draw flowing curves instead of little straight pieces
      this._renderer._setPath(this, this._rings.map(r => r.reduce((d, p, i) => {
        if (!i) return "M" + p.x + " " + p.y;
        const next = r[i + 1];
        return next ? d + "Q" + p.x + " " + p.y + " " + (p.x + next.x) / 2 + " " + (p.y + next.y) / 2 : d + "L" + p.x + " " + p.y;
      }, "")).join("") || "M0 0");
    };
    line.redraw();
    line.pen = w.line;
    layers.push(line);
    const paths = [line._path];
    paths.forEach(path => { const n = path.getTotalLength(); path.style.strokeDasharray = n; path.style.strokeDashoffset = n; });
    line._path.getBoundingClientRect(); // make the browser notice the start position
    paths.forEach(path => { path.style.transition = 'stroke-dashoffset 3s ease-in-out'; path.style.strokeDashoffset = 0; });
    const done = () => paths.forEach(path => { path.style.transition = 'none'; path.style.strokeDasharray = 'none'; });
    map.once('zoomstart', done);
    timers.push(setTimeout(done, 3100));
    if (w.startAt) { // the start marker sits where the line begins
      const m = L.marker(w.line[0], { pane: 'walkNum', interactive: false,
        icon: L.divIcon({ className: '', iconSize: [30, 30], html: '<div class="walk-num">' + START + '</div>' }) }).addTo(map);
      layers.push(m);
    }
    w.stops.concat(w.extra || []).forEach((s, i) => timers.push(setTimeout(() => addNumber(find(s[1]), s[0], 'walk-num'), 350 + i * 380)));
  }

  function setWalk(state) {
    if (state === on) return;
    on = state;
    button.classList.toggle('on', on);
    card.classList.toggle('open', on);
    clearWalk();
    if (on) WALKS.length > 1 ? showChoice() : showWalk(WALKS[0]); // with one walk, open it straight away
  }

  map.on('zoomend', () => layers.forEach(m => { if (m.pen) m.setLatLngs(sketch(m.pen)); if (m.walk) m.setIcon(numberIcon(m.walk.p, m.walk.html, m.walk.cls, 30)); }));

  // Take over the middle button: "Route" becomes "Discover"
  const old = document.querySelector('#bar button[data-p="route"]');
  const button = old.cloneNode(true);
  button.innerHTML = '<span>Discover</span>';
  old.replaceWith(button);
  button.onclick = () => {
    const other = document.querySelector('#bar button.on:not([data-p="route"])');
    if (other) other.click(); // close Legend or About
    setWalk(!on);
  };
  document.querySelectorAll('#bar button:not([data-p="route"])').forEach(b => b.addEventListener('click', () => setWalk(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setWalk(false); });
})();
