/* =========================================================
   ART — процедурные SVG-изображения оружия и кейсов
   (без внешних файлов, работает офлайн)
   ========================================================= */
(function (global) {
'use strict';
const CS = global.CS;
let gid = 0;
function nid() { return 'g'+(++gid); }

function shapeFor(cat, weapon, grad, accent, dark) {
  const st = 'stroke="#0a0c0e" stroke-width="2" stroke-linejoin="round"';
  const a = 'fill="'+accent+'" opacity=".55"';
  if (cat === 'pistol') {
    return `
      <path d="M56 42 L196 40 Q204 40 204 48 L204 62 L56 64 Z" fill="url(#${grad})" ${st}/>
      <rect x="200" y="46" width="20" height="12" rx="2" fill="${dark}" ${st}/>
      <path d="M74 64 L188 64 L180 82 L146 82 L138 106 L104 104 L96 80 L74 78 Z" fill="url(#${grad})" ${st}/>
      <rect x="84" y="46" width="96" height="4" rx="2" ${a}/>
      <path d="M108 84 L132 84 L126 100 L110 99 Z" ${a}/>
      <rect x="100" y="57" width="8" height="6" rx="1" fill="#0a0c0e"/>
      <path d="M174 64 L174 78" stroke="#0a0c0e" stroke-width="3"/>`;
  }
  if (cat === 'knife') {
    const butterfly = weapon && weapon.indexOf('бабочка')>=0;
    const karambit = weapon && weapon.indexOf('Карамбит')>=0;
    if (butterfly) {
      return `
        <g transform="translate(150 60)">
          <path d="M-6 -4 L-92 -26 L-108 -12 L-40 6 Z" fill="url(#${grad})" ${st}/>
          <path d="M6 4 L92 26 L108 12 L40 -6 Z" fill="url(#${grad})" ${st}/>
          <rect x="-14" y="-10" width="28" height="20" rx="4" fill="${dark}" ${st}/>
        </g>`;
    }
    if (karambit) {
      return `<path d="M46 92 Q86 84 120 52 Q142 32 148 14 Q152 40 134 62 Q104 98 62 104 Z" fill="url(#${grad})" ${st}/>
        <path d="M40 88 L68 100 L60 112 L32 100 Z" fill="${dark}" ${st}/>
        <path d="M64 92 Q110 80 130 44" fill="none" ${a}/>`;
    }
    return `<path d="M56 78 L178 42 L216 36 L184 58 L70 92 Z" fill="url(#${grad})" ${st}/>
      <path d="M46 74 L70 66 L78 96 L52 100 Z" fill="${dark}" ${st}/>
      <rect x="70" y="76" width="92" height="5" rx="2" ${a} transform="rotate(-16 70 76)"/>`;
  }
  if (cat === 'glove') {
    const thumb = `<path d="M18 66 Q14 48 28 44 L40 46 L48 62 Z" fill="url(#${grad})" ${st}/>`;
    return `<g transform="translate(6 6)">${thumb}
      <path d="M28 58 Q26 34 48 30 L86 30 Q104 32 102 54 L100 92 Q98 104 82 104 L46 104 Q30 102 28 86 Z" fill="url(#${grad})" ${st}/>
      <path d="M46 32 L46 100 M64 31 L64 101 M82 32 L82 100" stroke="#0a0c0e" stroke-width="2" opacity=".5"/>
      </g>
      <g transform="translate(140 6)">${thumb}
      <path d="M28 58 Q26 34 48 30 L86 30 Q104 32 102 54 L100 92 Q98 104 82 104 L46 104 Q30 102 28 86 Z" fill="url(#${grad})" ${st}/>
      <path d="M46 32 L46 100 M64 31 L64 101 M82 32 L82 100" stroke="#0a0c0e" stroke-width="2" opacity=".5"/>
      </g>`;
  }
  if (cat === 'sniper') {
    return `
      <path d="M14 54 L58 50 L58 76 L14 82 Z" fill="url(#${grad})" ${st}/>
      <path d="M58 48 L164 48 L172 74 L58 76 Z" fill="url(#${grad})" ${st}/>
      <rect x="164" y="56" width="118" height="7" rx="2" fill="${dark}" ${st}/>
      <rect x="70" y="36" width="74" height="14" rx="5" fill="url(#${grad})" ${st}/>
      <rect x="58" y="40" width="14" height="7" fill="${dark}"/>
      <rect x="142" y="39" width="12" height="8" fill="${dark}"/>
      <path d="M100 76 L128 76 L120 102 L92 100 Z" fill="url(#${grad})" ${st}/>
      <path d="M60 76 L80 76 L74 98 L56 96 Z" fill="url(#${grad})" ${st}/>
      <rect x="226" y="52" width="16" height="14" fill="${dark}" ${st}/>
      <rect x="78" y="51" width="70" height="4" ${a}/>`;
  }
  if (cat === 'smg') {
    return `
      <path d="M48 58 L70 52 L70 80 L44 86 Z" fill="url(#${grad})" ${st}/>
      <path d="M70 50 L176 50 L184 74 L70 76 Z" fill="url(#${grad})" ${st}/>
      <rect x="176" y="56" width="74" height="6" rx="2" fill="${dark}" ${st}/>
      <path d="M112 76 L136 76 L128 104 L104 102 Z" fill="url(#${grad})" ${st}/>
      <path d="M80 76 L98 76 L92 96 L72 94 Z" fill="url(#${grad})" ${st}/>
      <rect x="84" y="44" width="66" height="5" rx="2" ${a}/>
      <rect x="168" y="62" width="60" height="3" ${a}/>`;
  }
  if (cat === 'shotgun') {
    return `
      <path d="M40 58 L60 52 L60 78 L36 84 Z" fill="url(#${grad})" ${st}/>
      <path d="M60 50 L164 50 L170 74 L60 76 Z" fill="url(#${grad})" ${st}/>
      <rect x="164" y="55" width="112" height="9" rx="3" fill="${dark}" ${st}/>
      <rect x="110" y="66" width="136" height="6" rx="3" fill="url(#${grad})" ${st}/>
      <path d="M88 76 L110 76 L104 100 L82 98 Z" fill="url(#${grad})" ${st}/>
      <rect x="76" y="50" width="66" height="4" ${a}/>`;
  }
  /* rifle default */
  const m4 = weapon && weapon.indexOf('M4')>=0;
  return `
    <path d="${m4?'M22 54 L62 50 L62 76 L30 82 L22 74 Z':'M16 58 L58 52 L58 78 L16 84 Z'}" fill="url(#${grad})" ${st}/>
    <path d="M58 48 L172 48 L180 76 L58 78 Z" fill="url(#${grad})" ${st}/>
    <path d="M172 52 L238 54 L240 70 L174 70 Z" fill="url(#${grad})" ${st}/>
    <rect x="238" y="57" width="44" height="7" rx="2" fill="${dark}" ${st}/>
    <path d="M112 76 L152 76 L140 110 L104 108 Z" fill="url(#${grad})" ${st}/>
    <path d="M70 76 L94 76 L88 100 L64 98 Z" fill="url(#${grad})" ${st}/>
    ${m4?'<path d="M84 48 L84 28 L104 28 L104 48 Z" fill="url(#'+grad+')" '+st+'/>':'<rect x="96" y="45" width="66" height="4" rx="2" '+a+'/>'}
    <rect x="180" y="56" width="50" height="4" ${a}/>
    <rect x="70" y="54" width="82" height="3" ${a}/>
    <circle cx="166" cy="62" r="4" fill="${dark}" opacity=".8"/>`;
}

function skinSvg(skin, opts) {
  opts = opts||{};
  const id = nid();
  const colors = skin.colors || ['#556','#99a'];
  let c1 = colors[0], c2 = colors[1];
  /* фазы меняют оттенок */
  if (opts.phase || skin.phase) {
    const ph = opts.phase || skin.phase;
    if (ph.indexOf('2')>=0) { c1='#1d4f9c'; c2='#8fd0ff'; }
    if (ph.indexOf('3')>=0) { c1='#8a1e4a'; c2='#ff9fc8'; }
    if (ph.indexOf('4')>=0) { c1='#127a68'; c2='#9fffe4'; }
  }
  const float = opts.float != null ? opts.float : 0.1;
  const dark = '#15191d';
  let scratches = '';
  if (float > 0.25 && skin.cat !== 'glove') {
    const n = Math.min(7, Math.floor(float*8));
    for (let i=0;i<n;i++) {
      const x = 40 + ((i*53)%190), y = 44 + ((i*29)%44);
      scratches += '<path d="M'+x+' '+y+' l'+(8+((i*7)%16))+' -3" stroke="#fff" stroke-width=".7" opacity="'+(0.06+float*0.16)+'"/>';
    }
  }
  return `<svg viewBox="0 0 300 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1">
        <stop offset="0" stop-color="${c2}"/><stop offset=".42" stop-color="${c1}"/><stop offset="1" stop-color="${dark}"/>
      </linearGradient>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".1"/>
      </linearGradient>
    </defs>
    <g>${shapeFor(skin.cat, skin.weapon, id, c2, dark)}</g>
    <rect x="8" y="26" width="284" height="86" fill="url(#${id}b)" opacity=".2" pointer-events="none"/>
    ${scratches}
  </svg>`;
}

function itemSvg(item) {
  if (!item) return '';
  return skinSvg({
    cat:item.cat, weapon:item.weapon, colors:item.colors,
    phase:item.phase, id:item.skinId
  }, { float:item.float, phase:item.phase });
}

function caseSvg(c) {
  const id = nid();
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.c2}"/><stop offset=".55" stop-color="${c.c1}"/><stop offset="1" stop-color="#0c0f12"/>
    </linearGradient></defs>
    <path d="M26 34 L60 20 L94 34 L94 86 L60 102 L26 86 Z" fill="#0a0d10" opacity=".7"/>
    <path d="M26 30 L60 16 L94 30 L94 82 L60 98 L26 82 Z" fill="url(#${id})" stroke="#0a0d10" stroke-width="2"/>
    <path d="M26 30 L60 44 L94 30 M60 44 L60 98" fill="none" stroke="#0a0d10" stroke-width="2" opacity=".6"/>
    <path d="M60 44 L94 30 L94 82 L60 98 Z" fill="#000" opacity=".18"/>
    <rect x="50" y="50" width="20" height="18" rx="3" fill="#0d1013" stroke="${c.c2}" stroke-width="2"/>
    <circle cx="60" cy="59" r="4" fill="${c.c2}"/>
    <path d="M36 38 L36 76 M84 38 L84 76" stroke="#fff" stroke-width="1.5" opacity=".25"/>
    <path d="M26 30 L60 16 L94 30" fill="none" stroke="#fff" stroke-width="1.5" opacity=".3"/>
  </svg>`;
}

CS.Art = { skinSvg, itemSvg, caseSvg };
})(window);
