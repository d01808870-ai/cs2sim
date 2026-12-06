/* =========================================================
   CORE — утилиты, шансы, звук, модалки, уведомления
   ========================================================= */
(function (global) {
'use strict';
const CS = global.CS, S = () => CS.State.s;

/* ---------- утилиты ---------- */
function esc(str) { return String(str==null?'':str).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function fmt(n) { return CS.State.fmt(n); }
function rand(min,max) { return min + Math.random()*(max-min); }
function randInt(min,max) { return Math.floor(rand(min,max+1)); }
function pick(arr) { return arr[Math.floor(Math.random()*arr.length)]; }
function shuffle(arr) { const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function weightedPick(list, weightFn) {
  const total = list.reduce((a,x)=>a+(weightFn?weightFn(x):x.weight||1),0);
  let r = Math.random()*total;
  for (const x of list) { r -= (weightFn?weightFn(x):x.weight||1); if (r<=0) return x; }
  return list[list.length-1];
}
function timeAgo(ts) {
  const d = Math.floor((Date.now()-ts)/1000);
  if (d<60) return 'только что';
  if (d<3600) return Math.floor(d/60)+' мин назад';
  if (d<86400) return Math.floor(d/3600)+' ч назад';
  return Math.floor(d/86400)+' дн назад';
}
function delay(ms) { return new Promise(r=>setTimeout(r,ms)); }
function animDelay(ms) { return delay(S().settings.anim==='instant' ? 0 : (S().settings.anim==='fast' ? Math.min(ms,160) : ms)); }

/* ---------- звук ---------- */
let audioCtx = null;
function beep(freq, dur, type, vol, slideTo) {
  if (!S().settings.sound) return;
  try {
    audioCtx = audioCtx || new (global.AudioContext||global.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type||'sine'; o.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime+dur);
    g.gain.setValueAtTime((vol||0.08), audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime+dur);
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime+dur);
  } catch(e) {}
}
const Sound = {
  click(){ beep(420,.05,'square',.035); },
  tick(){ beep(260,.035,'triangle',.03); },
  roll(){ beep(180,.06,'sawtooth',.015); },
  coin(){ beep(880,.09,'sine',.07); setTimeout(()=>beep(1320,.12,'sine',.05),70); },
  reveal(r){ if(r==='extra'||r==='covert'){ beep(330,.5,'sawtooth',.07,1200); setTimeout(()=>beep(880,.4,'sine',.06),150); } else { beep(540,.15,'sine',.05); } },
  win(){ [523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.22,'triangle',.07),i*110)); },
  fail(){ beep(300,.3,'sawtooth',.06,90); },
  open(){ beep(140,.18,'square',.04,60); }
};

/* ---------- уведомления ---------- */
function toast(icon, title, sub, kind) {
  const root = document.getElementById('toasts');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast ' + (kind||'');
  el.innerHTML = '<div class="ti">'+icon+'</div><div><b>'+esc(title)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div>';
  root.appendChild(el);
  Sound.click();
  setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(),300); }, 3600);
}

/* ---------- модалки ---------- */
function modal(title, body, foot, opts) {
  opts = opts||{};
  const root = document.getElementById('modalRoot');
  root.innerHTML = '<div class="modal-back" data-act="close-modal"><div class="modal '+(opts.wide?'wide':'')+'" data-stop="1">'+
    '<div class="modal-head"><h3>'+esc(title)+'</h3><button class="x" data-act="close-modal">✕</button></div>'+
    '<div class="modal-body">'+body+'</div>'+
    (foot?'<div class="modal-foot">'+foot+'</div>':'')+
    '</div></div>';
}
function closeModal() { const r=document.getElementById('modalRoot'); if(r) r.innerHTML=''; }
function confirmModal(title, text, onYes, yesLabel) {
  modal(title, '<p style="margin:0;color:var(--muted);line-height:1.6">'+esc(text)+'</p>',
    '<button class="btn" data-act="close-modal">Отмена</button><button class="btn primary" id="confirmYes">'+esc(yesLabel||'Подтвердить')+'</button>');
  const b = document.getElementById('confirmYes');
  if (b) b.onclick = ()=>{ closeModal(); onYes(); };
}

/* ---------- конфетти ---------- */
function confetti(count) {
  if (S().settings.anim==='instant') return;
  const root = document.getElementById('fxRoot');
  if (!root) return;
  const colors = ['#ff7a18','#ffc542','#5fd38d','#4f9dff','#d32ce6','#fff'];
  for (let i=0;i<(count||60);i++) {
    const el = document.createElement('i');
    el.className='confetti';
    el.style.left = Math.random()*100+'vw';
    el.style.background = pick(colors);
    el.style.animationDuration = (1.8+Math.random()*2)+'s';
    el.style.animationDelay = (Math.random()*.5)+'s';
    el.style.transform = 'rotate('+randInt(0,360)+'deg)';
    root.appendChild(el);
    setTimeout(()=>el.remove(), 4600);
  }
}

/* ---------- кейсы: пул и шансы ---------- */
const poolCache = {};
function casePool(caseId) {
  if (poolCache[caseId]) return poolCache[caseId];
  const c = CS.CASE_MAP[caseId];
  if (!c) return { items:[], total:0, odds:{} };
  const odds = Object.assign({}, CS.BASE_ODDS, c.odds||{});
  const items = [];
  CS.RARITY_ORDER.forEach(r => {
    let skins = CS.SKINS.filter(s => s.rarity===r && s.tags.some(t=>c.tags.indexOf(t)>=0));
    if (skins.length < 3) {
      const extra = CS.SKINS.filter(s=>s.rarity===r && skins.indexOf(s)<0);
      skins = skins.concat(shuffle(extra).slice(0, Math.min(6, 3-skins.length)));
    }
    if (!skins.length) skins = CS.SKINS.filter(s=>s.rarity===r);
    const w = odds[r] / Math.max(1,skins.length);
    skins.forEach(skin=>items.push({ skin, rarity:r, weight:w }));
  });
  const total = items.reduce((a,x)=>a+x.weight,0);
  const byRarity = {};
  CS.RARITY_ORDER.forEach(r => {
    const wt = items.filter(x=>x.rarity===r).reduce((a,x)=>a+x.weight,0);
    byRarity[r] = total ? +(wt/total*100).toFixed(2) : 0;
  });
  const result = { items, total, odds:byRarity, caseDef:c };
  poolCache[caseId] = result;
  return result;
}
function rollCase(caseId) {
  const pool = casePool(caseId);
  if (!pool.items.length) return null;
  const boost = S().stats.luckBoost > 0 ? 1.7 : 1;
  const lucky = { extra:boost, covert:boost, classified:1+ (boost-1)*0.4 };
  const skin = weightedPick(pool.items, x=>x.weight*(lucky[x.rarity]||1)).skin;
  if (S().stats.luckBoost > 0) S().stats.luckBoost--;
  return skin;
}
function oddsTable(caseId) {
  const p = casePool(caseId);
  return CS.RARITY_ORDER.map(r => ({ rarity:r, pct:p.odds[r]||0, skins:p.items.filter(x=>x.rarity===r).map(x=>x.skin) }));
}

/* ---------- рейтинговый цвет / rarity class ---------- */
function rarityClass(r) { return (CS.RARITIES[r]||CS.RARITIES.common).cls; }
function rarityName(r) { return (CS.RARITIES[r]||CS.RARITIES.common).name; }
function rarityColor(r) { return (CS.RARITIES[r]||CS.RARITIES.common).color; }

CS.Core = {
  esc, fmt, rand, randInt, pick, shuffle, weightedPick, timeAgo, delay, animDelay,
  Sound, toast, modal, closeModal, confirmModal, confetti,
  casePool, rollCase, oddsTable, rarityClass, rarityName, rarityColor
};
})(window);
