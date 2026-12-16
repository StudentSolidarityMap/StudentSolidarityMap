// The three buttons (Legend, Route, About) and the logo.
// Colours: cream button, orange outline, orange text.  Change them here:
(function () {
  const ORANGE = '#FE8537', CREAM = '#FFFDF8', PINK = '#F8E6E0';

  const css = document.createElement('style');
  css.textContent = `
    ${location.hash === '#edit' ? '' : '#coords { display: none !important; }'} /* coordinate box: mapmakers only */
    #logo { position: fixed; left: 12px; top: 10px; z-index: 900; width: clamp(90px, 11.5vw, 144px); height: auto; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,.18); pointer-events: none;
            filter: drop-shadow(0 1px 3px rgba(0,0,0,.12)); }
    #bar { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 900; display: flex; gap: 10px; }
    #bar button { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 104px; padding: 10px 14px 9px;
      background: #F0CFC6; color: ${ORANGE}; border: 2.5px solid ${ORANGE}; border-radius: 16px 20px 16px 19px / 19px 15px 18px 16px;
      font: 700 15px 'Open Sans', Arial, sans-serif; letter-spacing: .06em; text-transform: uppercase; cursor: pointer; }
    #bar button svg { width: 24px; height: 24px; stroke: ${ORANGE}; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    #bar button:hover, #bar button.on { background: ${ORANGE}; color: ${CREAM}; }
    #bar button:hover svg, #bar button.on svg { stroke: ${CREAM}; }
    #sheet { position: fixed; left: 50%; bottom: 112px; transform: translateX(-50%); z-index: 900; width: min(440px, calc(100vw - 24px));
      max-height: calc(100vh - 150px); overflow: hidden; box-sizing: border-box; padding: 14px 6px 12px 16px; display: none;
      background: ${PINK}; color: #2c3e6b; border: 0; box-shadow: 0 2px 12px rgba(60,40,40,.22); border-radius: 22px 28px 22px 26px / 26px 18px 24px 22px;
      font: 13px/18px 'Open Sans', Arial, sans-serif; }
    #sheet.open { display: block; }
    #sheet .sb { overflow-y: auto; max-height: var(--sbmax, calc(100vh - 190px)); padding-right: 10px; scrollbar-width: thin; scrollbar-color: #8b8b8b transparent; }
    #sheet h2 { margin: 0 34px 4px 0; font: 700 20px/24px 'Open Sans', Arial, sans-serif; color: #2c3e6b; text-transform: uppercase; letter-spacing: .04em; }
    #sheet .x { position: absolute; right: 12px; top: 8px; width: 28px; height: 28px; border: 0; background: none; color: #2c3e6b;
      font: 700 26px/26px 'Open Sans', Arial; cursor: pointer; }
    #sheet .group { margin: 8px 0 0; line-height: 18px; font-weight: 700; color: #2c3e6b; }
    #sheet .legend { display: grid; grid-template-columns: 1fr 1fr; column-gap: 14px; }
    #sheet .legend .g .g { margin: 0; }
    #sheet .legend .note { margin: -4px 0 0; padding-left: 38px; line-height: 18px; }
    #sheet .legend .note a { color: #2c3e6b; text-decoration: underline; white-space: nowrap; }
    #sheet.wide.xl { width: min(900px, calc(100vw - 24px)); }
    #sheet .tabs { display: flex; gap: 8px; margin: 2px 0 10px; }
    #sheet .tabs button { font: 14px/25px 'Open Sans', Arial, sans-serif; color: #2c3e6b; background: transparent; box-sizing: border-box; height: 28px; padding: 0 9px;
      border: 1.5px solid #2c3e6b; border-radius: 14px; cursor: pointer; }
    #sheet .tabs button.on, #sheet .tabs button:hover { background: #2c3e6b; color: var(--white, ${CREAM}); }
    #sheet .tabpane { display: none; } #sheet .tabpane.on { display: block; }
    #sheet .q { font: 700 17px/22px 'Open Sans', Arial, sans-serif; color: #2c3e6b; margin: 0 0 10px; }
    #sheet .yrs { display: grid; grid-template-columns: 233fr 250fr; column-gap: 26px; }
    #sheet .yr h3 { text-align: center; margin: 0 0 8px; font: 700 15px/18px 'Open Sans', Arial, sans-serif; color: #2c3e6b; letter-spacing: .06em; }
    #sheet .pair { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; }
    #sheet .pair.a { grid-template-columns: 113fr 120fr; } #sheet .pair.b { grid-template-columns: 127fr 123fr; }
    #sheet .maker { margin-bottom: 8px; }
    #sheet .maker .ph { height: 170px; display: flex; align-items: flex-end; justify-content: center; }
    #sheet .maker .ph img { max-width: 100%; max-height: 100%; object-fit: contain; }
    #sheet .maker h4 { margin: 4px 0 4px; font: 700 14px/18px 'Open Sans', Arial, sans-serif; color: #2c3e6b; text-align: center; }
    #sheet .maker p { margin: 0 0 8px; font-size: 12px; line-height: 17px; }
    #sheet .maker p.sig { font-style: italic; }
    #sheet .maker p.sig { margin-bottom: 0; }
    #sheet .maker .txt { display: flow-root; }
    #sheet .mapp p { margin: 0 0 9px; max-width: 62ch; }
    #sheet.wide { width: min(480px, calc(100vw - 24px)); }
    #sheet .row { display: flex; align-items: center; gap: 4px; margin: 0; }
    #sheet .row img { width: 34px; height: 32px; flex: none; }


    /* ---- pop-ups: light pink, no outline ---- */
    .solidarity .leaflet-popup-content-wrapper { background: ${PINK}; border: 0; box-shadow: 0 2px 12px rgba(60,40,40,.22); }
    .solidarity .leaflet-popup-tip { background: ${PINK}; border: 0; box-shadow: 0 2px 6px rgba(60,40,40,.15); }
    .solidarity .leaflet-popup-tip-container { margin-top: 0; }
    /* ---- Filter: round button top right + side panel ---- */
    #fbtn { position: fixed; right: 12px; top: 12px; z-index: 900; width: 52px; height: 52px; padding: 0; display: flex; align-items: center; justify-content: center;
      background: #F0CFC6; border: 2.5px solid ${ORANGE}; border-radius: 50%; cursor: pointer; }
    #fbtn svg { width: 24px; height: 24px; stroke: ${ORANGE}; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    #fbtn:hover, #fbtn.on { background: ${ORANGE}; } #fbtn:hover svg, #fbtn.on svg { stroke: var(--white, ${CREAM}); }
    #fbtn .n { position: absolute; right: -4px; top: -4px; min-width: 20px; height: 20px; border-radius: 10px; box-sizing: border-box; padding: 0 5px;
      background: #2c3e6b; color: var(--white, ${CREAM}); font: 700 12px/20px 'Open Sans', Arial, sans-serif; text-align: center; display: none; }
    #fbtn.active .n { display: block; }
    #fpanel { position: fixed; right: 12px; top: 74px; bottom: 96px; z-index: 900; width: min(340px, calc(100vw - 24px)); display: none; flex-direction: column;
      box-sizing: border-box; padding: 14px 6px 12px 16px; background: ${PINK}; color: #2c3e6b; border: 0; box-shadow: 0 2px 12px rgba(60,40,40,.22);
      border-radius: 22px 28px 22px 26px / 26px 18px 24px 22px; font: 13px/18px 'Open Sans', Arial, sans-serif; }
    #fpanel.open { display: flex; }
    #fpanel h2 { margin: 0 34px 6px 0; font: 700 20px/24px 'Open Sans', Arial, sans-serif; color: #2c3e6b; text-transform: uppercase; letter-spacing: .04em; display: flex; align-items: center; gap: 8px; }
    #fpanel h2 svg { width: 20px; height: 20px; stroke: #2c3e6b; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    #fpanel .x { position: absolute; right: 12px; top: 8px; width: 28px; height: 28px; border: 0; background: none; color: #2c3e6b; font: 700 26px/26px 'Open Sans', Arial; cursor: pointer; }
    #fpanel .fb { flex: 1; overflow-y: auto; padding-right: 10px; scrollbar-width: thin; scrollbar-color: #8b8b8b transparent; }
    #fpanel .hint { margin: 0 0 4px; }
    #fpanel .group { margin: 10px 0 5px; font-weight: 700; line-height: 18px; color: #2c3e6b; }
    #fpanel .tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
    #fpanel .tile { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 1px; padding: 5px 1px 4px; min-height: 76px; box-sizing: border-box;
      background: transparent; color: #2c3e6b; border: 2.5px solid transparent; border-radius: 14px 16px 14px 15px / 15px 13px 14px 14px; cursor: pointer;
      font: 12px/14px 'Open Sans', Arial, sans-serif; text-align: center; }
    #fpanel .tile img { width: 40px; height: 38px; }
    #fpanel .tile:hover { background: rgba(240,207,198,.45); }
    #fpanel .tile.sel { background: #F0CFC6; border-color: ${ORANGE}; font-weight: 700; }
    #fpanel .foot { display: flex; gap: 8px; margin-top: 10px; padding-right: 10px; }
    #fpanel .pill { height: 32px; box-sizing: border-box; padding: 0 12px; border: 1.5px solid #2c3e6b; border-radius: 16px; background: transparent; color: #2c3e6b; font: 14px/29px 'Open Sans', Arial, sans-serif; cursor: pointer; }
    #fpanel .pill:hover, #fpanel .pill.go { background: #2c3e6b; color: var(--white, ${CREAM}); }
    #fpanel .pill.go { flex: 1; font-weight: 700; } #fpanel .pill.go:hover { background: #1f2d52; }
    @media (max-width: 480px) {
      #bar { gap: 6px; bottom: 14px; } #bar button { min-width: 0; padding: 8px 10px 7px; font-size: 12px; } #bar button svg { width: 20px; height: 20px; }
      #sheet .legend, #sheet .pair, #sheet .pair.a, #sheet .pair.b { grid-template-columns: 1fr; } #sheet .yrs { grid-template-columns: 1fr; } #sheet { bottom: 92px; max-height: calc(100vh - 130px); }
      .leaflet-control-zoom, #coords { display: none; }
    }`;
  document.head.appendChild(css);

  if (map.zoomControl) map.zoomControl.setPosition('bottomright'); // the logo takes the top left

  const logo = document.createElement('img');
  logo.id = 'logo'; logo.src = 'logo_small.png'; logo.alt = 'Student Solidarity Map Ghent';
  logo.srcset = 'logo_small.png 1x, logo.png 2x';
  document.body.appendChild(logo);

  const ICON = {
    legend: '<svg viewBox="0 0 24 24"><circle cx="5" cy="6" r="1.5"/><circle cx="5" cy="12" r="1.5"/><circle cx="5" cy="18" r="1.5"/><path d="M10 6h10M10 12h10M10 18h10"/></svg>',
    route: '<svg viewBox="0 0 24 24"><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M6 16c0-5 12-3 12-8" stroke-dasharray="2 3"/></svg>',
    about: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".6"/></svg>'
  };
  const bar = document.createElement('div'); bar.id = 'bar';
  const sheet = document.createElement('div'); sheet.id = 'sheet';
  document.body.append(bar, sheet);
  L.DomEvent.disableClickPropagation(bar); L.DomEvent.disableClickPropagation(sheet);
  L.DomEvent.disableScrollPropagation(sheet);

  // The content of each panel. Replace the text when you have it.
  const PANELS = {
    legend: { title: 'Legend', html: legendHtml },
    route:  { title: 'Route',  html: () => '<p>The walking route comes here.</p>' },
    about:  { title: 'About',  html: aboutHtml }
  };

  function aboutHtml() {
    const maker = (img, name, paras) => '<div class="maker"><div class="ph"><img src="makers/' + img + '.png" alt="' + name + '"></div><h4>' + name + '</h4>' +
      '<div class="txt">' + paras.filter(p => p[0] !== '~').map(p => '<p>' + p + '</p>').join('') + '</div>' +
      paras.filter(p => p[0] === '~').map(p => '<p class="sig">' + p.replace(/^~/, '') + '</p>').join('') + '</div>';
    return '<div class="tabs"><button data-t="map" class="on">The map</button><button data-t="makers">The makers</button></div>' +
      '<div class="tabpane mapp on" data-t="map">' +
        '<p>This map was made as part of the Socio-Spatial Design Agency course. It shows the social layer of Ghent as we see it: the spaces, people and experiences that bring the city to life. Many of these local places are right next to us, yet they often go unnoticed.</p>' +
        '<p>Last year, students drew the first version of this map on paper. This year, it has been digitalised, so that function and creativity can live side by side. And this is not the end: the map will keep evolving. Who knows what the future will bring?</p>' +
        '<p>For now, there are plenty of solidarity places waiting for you. Don\u2019t just walk past. Step in, say hello, and discover them. They are worth it.</p>' +
      '</div>' +
      '<div class="tabpane" data-t="makers"><p class="q">A city changes depending on who is looking at it. So, who are we?</p><div class="yrs">' +
        '<div class="yr"><h3>2025</h3><div class="pair a">' +
          maker('izaro', 'Izaro Goikuria', [
            'Hi! My name is Izaro Goikuria, and I am a fourth-year architecture student at the University of the Basque Country School of Architecture in San Sebasti\u00e1n. This year, I am on Erasmus at KU Leuven, studying the first year of my Master\u2019s degree.',
            'I come from a small town called Usansolo in the Basque Country. In cities, I love lively spaces with local businesses, places where you can see people out in the streets, where everyone knows each other, it makes me feel at home.',
            'My favorite place in Brugse Poort is Pierkespark, and in Rabot it is Wondelgemstraat, a street full of local shops and people.',
            '~Mapa honekin<br>Hiria gosatu lagunekin!']) +
          maker('juri', 'Juri Ichinose', [
            'Hi! My name is Juri Ichinose, and I am a first-year Master\u2019s student at Kyushu University in Japan, where I study urban design. Like Izaro, I am spending this year on Erasmus at KU Leuven.',
            'My home university is in Fukuoka, one of Japan\u2019s major cities, currently undergoing rapid redevelopment. In contrast, here in Ghent, many buildings are carefully repaired and reused in flexible ways. I love the way people care for these buildings and make them part of everyday life.',
            'My favorite place in Brugse Poort is Trafiek vzw. It feels open and easy-going. As the weather gets warmer, I love seeing how people in Belgium all move outside and spend time together in the city.',
            '~\u30b2\u30f3\u30c8\u306e\u3053\u3068\u3092\u3001<br>\u3082\u3063\u3068\u597d\u304d\u306b\u306a\u3063\u3066\u3082\u3089\u3048\u307e\u3059\u3088\u3046\u306b\uff01']) +
        '</div></div>' +
        '<div class="yr"><h3>2026</h3><div class="pair b">' +
          maker('lena', 'Lena Buck', [
            'Hi! My name is Lena Buck and I’m in my first year of my master’s in architecture here in Ghent. I studied my bachelor’s in at HTWG Konstanz in Germany, moved to the Netherlands after and now started my master’s in Belgium.',
            'Whenever I moved solidary and third spaces always were something I was looking for because knowing these is what makes a place feel like home to me. Working on this map and talking to people in these places made Ghent feel like more of a home to me and I hope it will help you arrive here too!',
            'I really recommend visiting the Kringwinkel in Brugse Poort to find furniture and decoration to make your room more cozy. I Or go to an event at De Koer, people there are so friendly!',
            '~Viel Spaß beim Stöbern und Entdecken!']) + maker('sofie', 'Sofie Blanckaert', [
            'Hi! I’m Sofie Blanckaert, a bioscience engineer, and right now I’m doing the postgraduate in Innovation and Entrepreneurship for Engineers at KU Leuven.',
            'When I travel to a new city, I’d rather visit local, social places: they show you the real city and introduce you to the people behind them. But they can be surprisingly hard to spot. That’s why I loved working on this map. I got to discover these places myself and create something that helps others find them too. I hope it makes you curious enough to head out and explore them yourself!',
            'Not sure where to start? I’d say go have a look at Akker&amp;Ambacht, where you can find delicious things made with real, local products.',
            '~Veel plezier met het (her)ontdekken van Gent!']) +
        '</div></div>' +
      '</div></div>';
  }

  function legendHtml() {
    if (typeof ICONS === 'undefined') return '';
    const grp = (t, a, b) => '<div class="g"><div class="group">' + t + '</div>' + ICONS.slice(a, b).map(i =>
      '<p class="row"><img src="icons_updated/' + i[1] + '.png" alt=""><span>' + i[2] + '</span></p>').join('') + '</div>';
    return '<div class="legend">' + grp('Food & drink', 0, 3) + grp('Good to know', 3, 6) + grp('Activities', 6, 12) +
      '<div class="g">' + grp('Shop', 12, 14) + grp('Solidarity', 14, 16) +
      // short explanation under "Hartelijke plek"
      '<p class="note">' +
      '<a href="https://enchantevzw.be/nl/hartelijke-plekken/" target="_blank" rel="noopener">Learn more \u2197</a></p></div></div>';
  }

  // Keep logo, buttons and panel inside the part of the window you can actually see
  // (also when the page is zoomed in or the window is partly off screen).
  let fbtn, fpanel;
  function place() {
    const v = window.visualViewport; if (!v) return;
    const lw = document.documentElement.clientWidth, lh = document.documentElement.clientHeight;
    const right = lw - (v.offsetLeft + v.width), below = lh - (v.offsetTop + v.height);
    logo.style.left = (v.offsetLeft + 12) + 'px'; logo.style.top = (v.offsetTop + 10) + 'px';
    bar.style.left = (v.offsetLeft + v.width / 2) + 'px'; bar.style.bottom = (Math.max(0, below) + 22) + 'px';
    sheet.style.left = bar.style.left; sheet.style.bottom = (Math.max(0, below) + 112) + 'px';
    if (fbtn) { fbtn.style.right = (Math.max(0, right) + 12) + 'px'; fbtn.style.top = (v.offsetTop + 12) + 'px';
    fpanel.style.right = fbtn.style.right; fpanel.style.top = (v.offsetTop + 74) + 'px'; fpanel.style.bottom = (Math.max(0, below) + 96) + 'px'; }
    sheet.style.maxHeight = Math.max(160, v.height - 150) + 'px'; sheet.style.setProperty('--sbmax', Math.max(120, v.height - 190) + 'px');
  }
  if (window.visualViewport) { visualViewport.addEventListener('resize', place); visualViewport.addEventListener('scroll', place); }
  window.addEventListener('resize', place); place();

  // Make the four texts equally tall so the closing lines sit at the same height.
  function equalize() {
    const t = sheet.querySelectorAll('.maker .txt'); if (!t.length) return;
    t.forEach(x => x.style.minHeight = '');
    if (window.innerWidth <= 480) return;
    let m = 0; t.forEach(x => { m = Math.max(m, x.offsetHeight); });
    if (m) t.forEach(x => x.style.minHeight = m + 'px');
  }
  window.addEventListener('resize', () => { if (current === 'about') equalize(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (current === 'about') equalize(); });

  let current = null;
  function show(name) {
    current = name;
    bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.p === name));
    if (!name) { sheet.classList.remove('open'); return; }
    map.closePopup(); closeFilter();
    sheet.innerHTML = '<button class="x" aria-label="Close">×</button><div class="sb"><h2>' + PANELS[name].title + '</h2>' + PANELS[name].html() + '</div>';
    sheet.querySelector('.x').onclick = () => show(null);
    sheet.classList.toggle('wide', name === 'legend' || name === 'about'); sheet.classList.remove('xl');
    sheet.querySelectorAll('.tabs button').forEach(t => t.onclick = () => {
      sheet.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === t));
      sheet.querySelectorAll('.tabpane').forEach(p => p.classList.toggle('on', p.dataset.t === t.dataset.t));
      sheet.classList.toggle('xl', t.dataset.t === 'makers'); sheet.querySelector('.sb').scrollTop = 0;
      if (t.dataset.t === 'makers') { equalize(); requestAnimationFrame(equalize); }
    });
    sheet.classList.add('open'); sheet.querySelector('.sb').scrollTop = 0;
  }
  [['legend', 'Legend'], ['route', 'Route'], ['about', 'About']].forEach(([id, label]) => {
    const b = document.createElement('button');
    b.dataset.p = id; b.innerHTML = '<span>' + label + '</span>';
    b.onclick = () => show(current === id ? null : id);
    bar.appendChild(b);
  });
  map.on('click popupopen', () => { if (current) show(null); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && current) show(null); });
  // ---------------------------------------------------------------
  // FILTER: choose icons -> only places with at least one of them stay on the map
  // ---------------------------------------------------------------
  const FUNNEL = '<svg viewBox="0 0 24 24"><path d="M3 4h18l-7 8.5V20l-4-2v-5.5z"/></svg>';
  const FGROUPS = [['Food & drink', 0, 3], ['Good to know', 3, 6], ['Activities', 6, 12], ['Shop', 12, 14], ['Solidarity', 14, 16]];
  fbtn = document.createElement('button'); fbtn.id = 'fbtn'; fbtn.setAttribute('aria-label', 'Filter places'); fbtn.title = 'Filter';
  fbtn.innerHTML = FUNNEL + '<span class="n"></span>';
  fpanel = document.createElement('div'); fpanel.id = 'fpanel';
  document.body.append(fbtn, fpanel); place();
  L.DomEvent.disableClickPropagation(fbtn); L.DomEvent.disableClickPropagation(fpanel); L.DomEvent.disableScrollPropagation(fpanel);

  let picked = new Set();   // chosen in the panel (not yet applied)
  let applied = new Set();  // what the map currently shows
  const known = new Map();  // layer -> place (so hidden layers are never lost)

  const wordsOf = p => String(p.icons || '').toLowerCase().split(',').map(w => w.trim()
    .replace(/^hartel+ijke plek$/, 'hartelijke plek').replace(/^solidarity place$/, 'solidarity'));
  const matches = (p, set) => !set.size || wordsOf(p).some(w => set.has(w));

  function collect() { // find every building drawing, yellow dot and the street picture, and remember them
    (typeof drawn !== 'undefined' ? drawn : []).forEach(it => it.marker && known.set(it.marker, it.place));
    map.eachLayer(l => {
      if (l instanceof L.CircleMarker && l.options.pane === 'dotsPane') {
        const ll = l.getLatLng(), p = places.find(q => Math.abs(q.lat - ll.lat) < 1e-9 && Math.abs(q.lng - ll.lng) < 1e-9);
        if (p) known.set(l, p);
      } else if (l instanceof L.ImageOverlay && /bevrijdingslaan/.test(l._url || '')) {
        const p = places.find(q => q.street === true); if (p) known.set(l, p);
      }
    });
  }
  function countFor(set) { return places.filter(p => matches(p, set)).length; }
  function applyFilter() {
    collect(); map.closePopup();
    applied = new Set(picked);
    known.forEach((p, layer) => {
      const show = matches(p, applied);
      if (show && !map.hasLayer(layer)) layer.addTo(map);
      if (!show && map.hasLayer(layer)) map.removeLayer(layer);
    });
    fbtn.classList.toggle('active', applied.size > 0);
    fbtn.querySelector('.n').textContent = applied.size;
  }
  function renderFilter() {
    fpanel.innerHTML = '<button class="x" aria-label="Close">×</button><h2>' + FUNNEL + 'Filters</h2><div class="fb">' +
      '<p class="hint">Choose what you are looking for. Places with at least one of these icons stay on the map.</p>' +
      FGROUPS.map(g => '<div class="group">' + g[0] + '</div><div class="tiles">' + ICONS.slice(g[1], g[2]).map(i =>
        '<button class="tile' + (picked.has(i[0]) ? ' sel' : '') + '" data-k="' + i[0] + '" aria-pressed="' + picked.has(i[0]) + '"><img src="icons_updated/' + i[1] + '.png" alt=""><span>' + i[2] + '</span></button>').join('') + '</div>').join('') +
      '</div><div class="foot"><button class="pill" data-a="clear">Clear all</button><button class="pill go" data-a="go"></button></div>';
    fpanel.querySelector('.x').onclick = () => openFilter(false);
    fpanel.querySelectorAll('.tile').forEach(t => t.onclick = () => {
      const k = t.dataset.k; picked.has(k) ? picked.delete(k) : picked.add(k);
      t.classList.toggle('sel', picked.has(k)); t.setAttribute('aria-pressed', picked.has(k)); updateGo();
    });
    fpanel.querySelector('[data-a=clear]').onclick = () => { picked = new Set(); applyFilter(); renderFilter(); };
    fpanel.querySelector('[data-a=go]').onclick = () => { applyFilter(); openFilter(false); };
    updateGo();
  }
  function updateGo() { fpanel.querySelector('[data-a=go]').textContent = picked.size ? 'Show results (' + countFor(picked) + ')' : 'Show all places'; }
  function openFilter(on) {
    if (on) { show(null); picked = new Set(applied); renderFilter(); }
    fpanel.classList.toggle('open', on); fbtn.classList.toggle('on', on);
  }
  function closeFilter() { if (fpanel.classList.contains('open')) openFilter(false); }
  fbtn.onclick = () => openFilter(!fpanel.classList.contains('open'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeFilter(); });

})();
