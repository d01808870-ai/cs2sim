/* =========================================================
   MECHANICS — все игровые механики
   ========================================================= */
(function (global) {
'use strict';
const CS = global.CS;
const C = () => CS.Core, S = () => CS.State.s;
const $ = id => document.getElementById(id);

function canPay(caseDef, count, useStock) {
  const st = S();
  const stock = (st.caseStock && st.caseStock[caseDef.id]) || 0;
  const fromStock = useStock ? Math.min(count, stock) : 0;
  const keys = useStock ? 0 : Math.min(count, st.keys || 0);
  const coinCost = Math.max(0, count - fromStock - keys) * caseDef.price;
  return { fromStock, keys, coinCost, ok: st.coins >= coinCost };
}
function payFor(caseDef, count, useStock) {
  const st = S();
  const p = canPay(caseDef, count, useStock);
  if (!p.ok) { C().toast('✖','Недостаточно монет','Нужно '+C().fmt(p.coinCost)+', есть '+C().fmt(st.coins),'err'); return null; }
  if (p.coinCost) CS.State.spendCoins(p.coinCost, 'Открытие '+caseDef.name+' ×'+count);
  st.keys = Math.max(0,(st.keys||0)-p.keys);
  if (p.fromStock) st.caseStock[caseDef.id] -= p.fromStock;
  CS.State.save();
  return p;
}

/* ---------------- ОТКРЫТИЕ КЕЙСОВ ---------------- */
async function openCases(caseId, count, opts) {
  opts = opts||{};
  const caseDef = CS.CASE_MAP[caseId];
  if (!caseDef) return false;
  count = Math.max(1, Math.min(10, count||1));
  const paid = payFor(caseDef, count, opts.useStock !== false);
  if (!paid) return false;

  C().Sound.open();
  const items = [];
  for (let i=0;i<count;i++) {
    const skin = C().rollCase(caseId);
    if (!skin) continue;
    items.push(CS.State.addItem(skin, 'case:'+caseId));
  }
  const st = S();
  st.stats.opened += count;
  st.lastOpen = { caseId, count, at:Date.now() };
  CS.State.updateMissions('opened', count);
  CS.State.addXP(22*count);
  /* случайное событие */
  if (Math.random() < 0.07) {
    const ev = C().pick(CS.RANDOM_EVENTS);
    const txt = ev.apply(st);
    C().toast(ev.icon, ev.text, txt, 'gold');
  }
  /* авто-продажа дешёвых предметов (настройка) */
  let shown = items;
  if (S().settings.autoSellCommon) {
    const junk = items.filter(i=>i.rarity==='common'||i.rarity==='industrial');
    if (junk.length) {
      const val = junk.reduce((a,i)=>a+CS.State.itemValue(i),0);
      CS.State.removeItems(junk.map(i=>i.uid));
      CS.State.addCoins(val,'Автопродажа '+junk.length+' предмета(ов)');
      st.stats.sold += junk.length;
      CS.State.updateMissions('sold', junk.length);
      shown = items.filter(i=>junk.indexOf(i)<0);
      C().toast('💸','Автопродажа','+'+C().fmt(val)+' ◈','ok');
    }
  }
  CS.State.save();
  await showOpening(shown, caseDef, opts);
  refresh();
  return true;
}

function rItemHtml(skin, extraClass) {
  const r = C().rarityClass(skin.rarity);
  return `<div class="r-item ${r} ${extraClass||''}">
    ${skin.statTrak?'<span class="st">ST</span>':''}
    <div class="art">${CS.Art.skinSvg(skin,{float:skin.float})}</div>
    <div class="nm">${C().esc(skin.name)}</div>
    <div class="rb"></div></div>`;
}
function revealCardHtml(item) {
  const r = C().rarityClass(item.rarity);
  const glow = item.rarity==='extra'||item.rarity==='covert'||item.rarity==='classified' ? 'glow-'+item.rarity : '';
  return `<div class="reveal-card ${glow}">
    ${(item.rarity==='extra'||item.rarity==='covert')?'<div class="rays"></div>':''}
    ${item.statTrak?'<span class="st">STATTRAK™</span>':''}
    <div class="art">${CS.Art.itemSvg(item)}</div>
    <div class="rar-line ${r}">${C().rarityName(item.rarity)}${item.phase?' · '+C().esc(item.phase):''}</div>
    <h2>${C().esc(item.name)}</h2>
    <div class="val">${C().fmt(item.price)} ◈</div>
    <div class="small muted">Float ${item.float.toFixed(4)} · Seed ${item.seed}</div>
  </div>`;
}

async function showOpening(items, caseDef, opts) {
  if (!items.length) return;
  const root = $('openRoot');
  if (!root) return;
  const inst = S().settings.anim === 'instant';
  const fast = opts.fast || S().settings.fastOpen || S().settings.anim === 'fast';
  root.classList.add('on');
  root.innerHTML = '<div class="open-back"></div><div class="open-wrap"><div class="open-title">'+C().esc(caseDef.name)+'</div><div id="openStage"></div></div>';
  const stage = $('openStage');

  if (items.length === 1) {
    const item = items[0];
    const fakePool = CS.Core.casePool(caseDef.id).items.map(x=>x.skin);
    const strip = [];
    const count = 42, winIndex = 36;
    for (let i=0;i<count;i++) {
      strip.push(i===winIndex ? {skin:item, rarity:item.rarity} : {skin:C().pick(fakePool.length?fakePool:CS.SKINS), rarity:'common'});
    }
    stage.innerHTML = '<div class="roulette"><div class="roulette-pointer"></div><div class="roulette-strip" id="strip">'+
      strip.map(x=>rItemHtml(x.skin)).join('')+'</div></div><div class="open-actions" id="openActions"></div>';
    const stripEl = $('strip');
    if (inst) {
      finish();
      return;
    }
    const cardW = 160;
    const target = -(winIndex*cardW + 76 - (stripEl.parentElement.clientWidth/2));
    let ticks = 0;
    const timer = setInterval(()=>{ C().Sound.tick(); if (++ticks>40) clearInterval(timer); }, 90);
    requestAnimationFrame(()=>{
      stripEl.style.transition = 'transform '+(fast?'.18s':'3.1s')+' cubic-bezier(.12,.72,.12,1)';
      stripEl.style.transform = 'translateX('+target+'px)';
    });
    setTimeout(()=>{ clearInterval(timer); finish(); }, fast?180:3220);
    function finish() {
      stage.innerHTML = revealCardHtml(item)+'<div class="open-summary" id="openSummary"></div><div class="open-actions" id="openActions"></div>';
      C().Sound.reveal(item.rarity);
      if (item.rarity==='extra'||item.rarity==='covert') C().confetti(item.rarity==='extra'?110:60);
      buildActions();
    }
  } else {
    const total = items.reduce((a,i)=>a+i.price,0);
    stage.innerHTML = '<div class="multi-results" id="multiResults">'+items.map((it,i)=>
      '<div style="animation-delay:'+(i*90)+'ms">'+rItemHtml(it,'win')+'</div>').join('')+
      '</div><div class="open-summary">Общая стоимость: <b>'+C().fmt(total)+' ◈</b></div><div class="open-actions" id="openActions"></div>';
    C().Sound.reveal(items.some(i=>i.rarity==='covert'||i.rarity==='extra')?'covert':'milspec');
    if (items.some(i=>i.rarity==='extra')) C().confetti(120);
    buildActions();
  }

  function buildActions() {
    const acts = $('openActions');
    if (!acts) return;
    acts.innerHTML = '<button class="btn primary" data-act="repeat-open">↻ Повторить</button>'+
      '<button class="btn" data-act="open-case-again">Открыть ещё</button>'+
      '<button class="btn ghost" data-act="close-open">Закрыть</button>';
  }
}

function closeOpening() {
  const root = $('openRoot');
  if (root) { root.classList.remove('on'); root.innerHTML=''; }
}
function repeatOpen() {
  const last = S().lastOpen;
  closeOpening();
  if (last) openCases(last.caseId, last.count||1);
  else C().toast('✖','Нет последнего открытия','Сначала откройте кейс','err');
}
function openCaseAgain() {
  const last = S().lastOpen;
  closeOpening();
  if (last) openCases(last.caseId, last.count||1);
  else CS.App.go('cases');
}

function showCaseContents(caseId) {
  const c = CS.CASE_MAP[caseId];
  if (!c) return;
  const pool = C().casePool(caseId);
  const rows = C().oddsTable(caseId).map(row=>{
    const names = row.skins.slice(0,8).map(s=>C().esc(s.name)).join(', ')+(row.skins.length>8?' и ещё '+ (row.skins.length-8):'');
    return `<tr><td><span class="rarity-tag ${C().rarityClass(row.rarity)}"><i></i>${C().rarityName(row.rarity)}</span></td>
      <td class="num"><b>${row.pct}%</b></td><td class="small muted">${names||'—'}</td></tr>`;
  }).join('');
  C().modal(c.name+' — содержимое',
    '<div class="row" style="margin-bottom:14px">'+CS.Art.caseSvg(c).replace('viewBox','style="width:80px;height:80px" viewBox')+
    '<div><div style="font-weight:800;font-size:15px">'+C().esc(c.name)+'</div><div class="small muted">'+C().esc(c.desc)+'</div><div class="small gold" style="margin-top:6px">'+C().fmt(c.price)+' ◈ за открытие · '+pool.items.length+' предметов в пуле</div></div></div>'+
    '<table class="tbl"><thead><tr><th>Редкость</th><th class="num">Шанс</th><th>Предметы</th></tr></thead><tbody>'+rows+'</tbody></table>'+
    '<div class="small dim" style="margin-top:12px">Шансы прозрачные и рассчитываются из весов редкостей. Бонус удачи временно повышает шансы редких предметов.</div>',
    '<button class="btn" data-act="close-modal">Закрыть</button><button class="btn primary" data-act="open-single" data-id="'+c.id+'">Открыть за '+C().fmt(c.price)+' ◈</button>', {wide:true});
}

/* ---------------- АПГРЕЙД ---------------- */
function upgradeChance(from, to) {
  from = Math.max(1,from); to = Math.max(1,to);
  return Math.max(3, Math.min(95, Math.round(from/to*82)));
}
function doUpgrade(sourceUid, targetSkinId, targetPrice) {
  const st = S();
  const item = st.inventory.find(x=>x.uid===sourceUid);
  const target = CS.SKIN_MAP[targetSkinId];
  if (!item || !target) { C().toast('✖','Выберите предмет и цель','','err'); return false; }
  const from = CS.State.itemValue(item);
  targetPrice = Math.max(10, Math.round(targetPrice || target.price));
  const chance = upgradeChance(from, targetPrice);
  const fee = Math.max(20, Math.round(targetPrice*0.04));
  if (!CS.State.spendCoins(fee, 'Комиссия апгрейда')) { C().toast('✖','Недостаточно монет','Комиссия '+C().fmt(fee),'err'); return false; }
  CS.State.removeItem(sourceUid);
  st.stats.upgrades++;
  CS.State.updateMissions('upgrades',1);
  C().Sound.roll();
  const win = Math.random()*100 < chance;
  let result = null;
  if (win) {
    result = CS.State.addItem(target,'upgrade');
    result.price = targetPrice;
    st.stats.upgradeWins++;
    CS.State.save();
  }
  showUpgradeStage(item, target, chance, win, result, fee);
  CS.State.addXP(35);
  refresh();
  return true;
}
function showUpgradeStage(source, target, chance, win, result, fee) {
  const root = $('modalRoot');
  root.innerHTML = '<div class="modal-back"><div class="modal" data-stop="1">'+
    '<div class="modal-head"><h3>Апгрейд скина</h3><button class="x" data-act="close-modal">✕</button></div>'+
    '<div class="modal-body"><div class="stage"><div class="up-arena">'+
      '<div class="up-node">'+skinCardHtml(source)+'<div class="center small muted" style="margin-top:8px">'+C().fmt(CS.State.itemValue(source))+' ◈</div></div>'+
      '<div class="up-arrow">➜</div>'+
      '<div class="up-node">'+(win&&result?skinCardHtml(result):'<div class="skin-card" style="opacity:.35">'+skinCardHtml({...source,name:'???',colors:['#333','#555'],rarity:'common',price:0})+'</div>')+'<div class="center small muted" style="margin-top:8px">'+(win?'Получено':'Потеряно')+'</div></div>'+
    '</div><div class="up-bar"><i id="upBar"></i></div><div class="small muted">Шанс был <b class="orange">'+chance+'%</b> · комиссия '+C().fmt(fee)+' ◈</div>'+
    '<div id="upResult" class="up-result" style="margin-top:14px"></div></div></div>'+
    '<div class="modal-foot"><button class="btn primary" data-act="close-modal">Готово</button></div></div></div>';
  requestAnimationFrame(()=>{ const b=$('upBar'); if(b) b.style.width='100%'; if(!win&&b) b.classList.add('fail'); });
  setTimeout(()=>{
    const el = $('upResult'); if (!el) return;
    el.className = 'up-result '+(win?'green':'red');
    el.textContent = win ? 'УСПЕХ! +'+C().fmt(result.price)+' ◈' : 'НЕУДАЧА — предмет потерян';
    if (win) { C().Sound.win(); C().confetti(50); } else C().Sound.fail();
  }, S().settings.anim==='instant'?0:2400);
}
function skinCardHtml(item) {
  const r = C().rarityClass(item.rarity);
  return `<div class="skin-card ${r} glow-${item.rarity}">
    <div class="art">${CS.Art.itemSvg(item)}</div>
    <div class="info"><div class="nm">${C().esc(item.name||'???')}</div>
    <div class="sub"><span class="rarity-tag ${r}"><i></i>${C().rarityName(item.rarity)}</span><span class="price">${C().fmt(item.price||0)} ◈</span></div>
    <div class="rarity-bar"></div></div></div>`;
}

/* ---------------- ТРЕЙД АП ---------------- */
function tradeupPreview(uids) {
  const items = uids.map(u=>S().inventory.find(x=>x.uid===u)).filter(Boolean);
  if (items.length<3 || items.length>10) return { ok:false, reason:'Нужно от 3 до 10 предметов' };
  const tags = [];
  items.forEach(i=>(CS.State.getSkin(i).tags||[]).forEach(t=>{ if(tags.indexOf(t)<0) tags.push(t); }));
  const minRarity = CS.RARITY_ORDER.indexOf(items.reduce((a,i)=>CS.RARITY_ORDER.indexOf(i.rarity)>CS.RARITY_ORDER.indexOf(a)?i.rarity:a,'common'));
  const resultRarity = CS.RARITY_ORDER[Math.min(6,minRarity+1)];
  let candidates = CS.SKINS.filter(s=>s.rarity===resultRarity && s.tags.some(t=>tags.indexOf(t)>=0));
  if (!candidates.length) candidates = CS.SKINS.filter(s=>s.rarity===resultRarity);
  if (!candidates.length) candidates = CS.SKINS.filter(s=>s.rarity==='milspec');
  const avg = Math.round(items.reduce((a,i)=>a+CS.State.itemValue(i),0)/items.length);
  const results = candidates.slice(0,20).map(s=>({ skin:s, pct: +(100/Math.min(candidates.length,20)).toFixed(1), price:Math.round(s.price*(0.9+avg/Math.max(1,s.price)*0.1)) }));
  return { ok:true, items, tags, resultRarity, avg, results };
}
function doTradeup(uids) {
  const pv = tradeupPreview(uids);
  if (!pv.ok) { C().toast('✖',pv.reason,'','err'); return false; }
  const removed = CS.State.removeItems(uids);
  const st = S();
  st.stats.tradeups++;
  CS.State.updateMissions('tradeups',1);
  const winner = C().weightedPick(pv.results).skin;
  const result = CS.State.addItem(winner,'tradeup');
  st.tradeupHistory.unshift({ at:Date.now(), inputs:removed.map(i=>({name:i.name,price:i.price})), result:result.name, rarity:result.rarity, price:result.price });
  if (st.tradeupHistory.length>50) st.tradeupHistory.length=50;
  CS.State.addXP(45);
  CS.State.save();
  showTradeupStage(removed, result, pv);
  refresh();
  return true;
}
function showTradeupStage(inputs, result, pv) {
  const root = $('modalRoot');
  root.innerHTML = '<div class="modal-back"><div class="modal" data-stop="1"><div class="modal-head"><h3>Контракт обмена</h3>'+
    '<button class="x" data-act="close-modal">✕</button></div><div class="modal-body"><div class="stage">'+
    '<div class="small muted" style="margin-bottom:12px">'+inputs.length+' предметов → результат</div>'+
    '<div class="row" style="justify-content:center;gap:5px">'+inputs.map(i=>'<div style="width:96px">'+rItemHtml(i)+'</div>').join('')+'</div>'+
    '<div class="up-arrow" style="margin:12px 0">⇩</div><div id="tuResult"></div></div></div>'+
    '<div class="modal-foot"><button class="btn primary" data-act="close-modal">Забрать</button></div></div></div>';
  C().Sound.roll();
  setTimeout(()=>{
    const el = $('tuResult'); if(!el) return;
    el.innerHTML = revealCardHtml(result);
    C().Sound.reveal(result.rarity);
    if (result.rarity==='covert'||result.rarity==='extra') C().confetti(70);
  }, S().settings.anim==='instant'?0:1800);
}

/* ---------------- CASE BATTLE ---------------- */
function doBattle(caseIds, rounds, names, mode) {
  const st = S();
  caseIds = caseIds.filter(id=>CS.CASE_MAP[id]).slice(0,4);
  rounds = Math.max(1,Math.min(5,rounds||1));
  names = (names&&names.length?names:['Вы','Бот Neo','Бот Vex']).slice(0,4);
  const cost = caseIds.reduce((a,id)=>a+CS.CASE_MAP[id].price,0)*rounds;
  if (!CS.State.spendCoins(cost,'Case Battle')) { C().toast('✖','Недостаточно монет','Нужно '+C().fmt(cost),'err'); return false; }
  st.stats.battles++;
  CS.State.updateMissions('battles',1);
  const totals = names.map(()=>0);
  const log = [];
  for (let r=0;r<rounds;r++) {
    const round = { round:r+1, players:[] };
    names.forEach((name,pi)=>{
      const caseId = C().pick(caseIds);
      const skin = C().rollCase(caseId);
      const val = Math.round(skin.price*(0.9+Math.random()*0.25));
      totals[pi]+=val;
      round.players.push({ name, caseName:CS.CASE_MAP[caseId].name, skin, val, me:pi===0 });
      if (pi===0) CS.State.addItem(skin,'battle');
    });
    log.push(round);
  }
  const max = Math.max(...totals);
  const winners = totals.map((v,i)=>v===max?i:-1).filter(i=>i>=0);
  const won = winners.indexOf(0)>=0;
  if (won) { st.stats.battleWins++; CS.State.addCoins(Math.round(cost*1.6),'Победа в Case Battle'); C().confetti(80); C().Sound.win(); }
  st.battleHistory.unshift({ at:Date.now(), mode, names, totals, log, won });
  if (st.battleHistory.length>30) st.battleHistory.length=30;
  CS.State.addXP(50+rounds*15);
  CS.State.save();
  showBattleStage(log, totals, names, winners);
  refresh();
  return true;
}
function showBattleStage(log, totals, names, winners) {
  const root = $('modalRoot');
  root.innerHTML = '<div class="modal-back"><div class="modal wide" data-stop="1"><div class="modal-head"><h3>Case Battle — результаты</h3>'+
    '<button class="x" data-act="close-modal">✕</button></div><div class="modal-body"><div id="battleLog"></div><div id="battleWinner"></div></div>'+
    '<div class="modal-foot"><button class="btn primary" data-act="close-modal">Готово</button></div></div></div>';
  log.forEach((round,i)=>{
    setTimeout(()=>{
      const el=$('battleLog'); if(!el) return;
      el.insertAdjacentHTML('beforeend','<div class="section-title" style="margin-top:10px">Раунд '+(i+1)+'</div><div class="grid g4">'+
        round.players.map(p=>'<div class="round-col '+(p.me?'':'')+'"><div class="small '+(p.me?'orange':'')+'" style="font-weight:800">'+C().esc(p.name)+'</div>'+
        '<div class="small dim">'+C().esc(p.caseName)+'</div><div class="mini-art">'+CS.Art.skinSvg(p.skin)+'</div>'+
        '<div class="small">'+C().esc(p.skin.name)+'</div><div class="round-total">+'+C().fmt(p.val)+' ◈</div></div>').join('')+'</div>');
      C().Sound.tick();
    }, S().settings.anim==='instant'?0:i*700);
  });
  setTimeout(()=>{
    const el=$('battleWinner'); if(!el) return;
    el.innerHTML = '<div class="winner-banner" style="margin-top:18px">🏆 '+(winners.indexOf(0)>=0?'ВЫ ПОБЕДИЛИ!':C().esc(names[winners[0]])+' ПОБЕДИЛ')+'</div>'+
      '<div class="grid g4" style="margin-top:10px">'+names.map((n,i)=>'<div class="stat-tile"><div class="k">'+C().esc(n)+'</div><div class="v '+(winners.indexOf(i)>=0?'green':'')+'">'+C().fmt(totals[i])+'</div><div class="sub">◈ итог</div></div>').join('')+'</div>';
  }, S().settings.anim==='instant'?0:log.length*700+300);
}

/* ---------------- ДЖЕКПОТ ---------------- */
function doJackpot(uids, botCount) {
  const st = S();
  const mine = uids.map(u=>st.inventory.find(x=>x.uid===u)).filter(Boolean);
  if (!mine.length) { C().toast('✖','Внесите предметы','','err'); return false; }
  botCount = Math.max(1,Math.min(5,botCount||2));
  CS.State.removeItems(mine.map(i=>i.uid));
  const seats = [{ name:'Вы', me:true, items:mine, value:mine.reduce((a,i)=>a+CS.State.itemValue(i),0), avatar:'P' }];
  const botNames = ['Neo','Frozen','Vex','RushB','Clutch'];
  for (let i=0;i<botCount;i++) {
    const val = Math.round(seats[0].value*(0.4+Math.random()*1.3));
    const skins = [];
    let left = val;
    while (left>0 && skins.length<6) {
      const s = C().pick(CS.SKINS.filter(x=>x.price<=Math.max(300,left)));
      const v = Math.min(left, Math.max(100,Math.round(s.price)));
      skins.push({ skin:s, value:v }); left-=v;
    }
    seats.push({ name:botNames[i], me:false, items:skins, value:val, avatar:botNames[i][0] });
  }
  const total = seats.reduce((a,s)=>a+s.value,0);
  let r = Math.random()*total, winnerIdx=0;
  for (let i=0;i<seats.length;i++){ r-=seats[i].value; if(r<=0){winnerIdx=i;break;} }
  const win = winnerIdx===0;
  const potItems = [];
  seats.forEach(s=>s.items.forEach(it=>{
    const skin = it.skin ? it.skin : CS.State.getSkin(it);
    const added = CS.State.addItem(skin,'jackpot');
    added.price = it.value;
    potItems.push(added);
  }));
  if (!win) {
    /* проигравшие предметы игрока уже удалены; выигравший бот забирает банк */
    potItems.forEach(it=>CS.State.removeItem(it.uid));
  }
  st.stats.jackpots++;
  if (win) { st.stats.jackpotWins++; CS.State.addCoins(Math.round(total*0.12),'Комиссия банка'); C().confetti(90); C().Sound.win(); }
  st.jackpotHistory.unshift({ at:Date.now(), total, winner:seats[winnerIdx].name, win });
  if (st.jackpotHistory.length>30) st.jackpotHistory.length=30;
  CS.State.addXP(30);
  CS.State.save();
  showJackpotStage(seats, winnerIdx, total, win);
  refresh();
  return true;
}
function showJackpotStage(seats, winnerIdx, total, winner, win) {
  const root = $('modalRoot');
  root.innerHTML = '<div class="modal-back"><div class="modal" data-stop="1"><div class="modal-head"><h3>Джекпот</h3>'+
    '<button class="x" data-act="close-modal">✕</button></div><div class="modal-body"><div class="stage">'+
    '<div class="jackpot-arena"><div class="jackpot-needle">▼</div><div class="jackpot-circle" id="jpCircle" style="display:grid;place-items:center;font-size:48px">◈</div></div>'+
    '<div class="grid g3" style="margin-top:18px">'+seats.map((s,i)=>'<div class="seat '+(s.me?'me':'')+'" id="seat'+i+'"><div class="av">'+s.avatar+'</div><div><div class="nm">'+C().esc(s.name)+'</div><div class="small muted">'+C().fmt(s.value)+' ◈ · '+Math.round(s.value/total*100)+'%</div></div></div>').join('')+'</div>'+
    '<div id="jpResult" style="margin-top:14px"></div></div></div><div class="modal-foot"><button class="btn primary" data-act="close-modal">Готово</button></div></div></div>';
  C().Sound.roll();
  const deg = 360*5 + (360 - (winnerIdx/seats.length*360+180))%360;
  requestAnimationFrame(()=>{ const el=$('jpCircle'); if(el) el.style.transform='rotate('+deg+'deg)'; });
  setTimeout(()=>{
    const el=$('jpResult'), seat=$('seat'+winnerIdx);
    if(seat) seat.style.boxShadow='0 0 24px rgba(255,197,66,.55)';
    if(el) el.innerHTML = '<div class="winner-banner">'+(win?'🎉 ВЫ ВЫИГРАЛИ БАНК '+C().fmt(total)+' ◈':'😔 Победил '+C().esc(seats[winnerIdx].name))+'</div>';
    C().Sound.reveal(win?'extra':'common');
  }, S().settings.anim==='instant'?0:5100);
}

/* ---------------- КОЛЕСО УДАЧИ ---------------- */
function spinWheel() {
  const st = S();
  let free = (st.freeSpins||0)>0;
  if (!free) {
    if (!CS.State.spendCoins(300,'Колесо удачи')) { C().toast('✖','Недостаточно монет','Нужно 300 ◈','err'); return false; }
  } else st.freeSpins--;
  st.stats.wheelSpins++;
  const prize = C().weightedPick(CS.WHEEL_PRIZES);
  const idx = CS.WHEEL_PRIZES.indexOf(prize);
  const seg = 360/CS.WHEEL_PRIZES.length;
  const deg = 360*6 + (360 - (idx*seg+seg/2))%360;
  showWheelStage(prize, deg);
  setTimeout(()=>{
    applyPrize(prize);
    CS.State.addXP(20);
    CS.State.updateMissions('wheelSpins',1);
    CS.State.save();
    const res=$('wheelResult');
    if(res) res.innerHTML='<div class="winner-banner">'+prize.icon+' '+C().esc(prize.name)+'</div>';
    C().Sound.reveal(prize.value>=6000?'extra':'milspec');
    if(prize.value>=6000) C().confetti(80);
    refresh();
  }, S().settings.anim==='instant'?0:5400);
  return true;
}
function applyPrize(p) {
  if (p.type==='coins') CS.State.addCoins(p.value,'Колесо удачи: '+p.name);
  if (p.type==='xp') CS.State.addXP(p.value);
  if (p.type==='key') { S().keys=(S().keys||0)+p.value; CS.State.save(); }
  if (p.type==='case') { const id=C().pick(CS.CASES.filter(c=>!c.id.includes('secret'))).id; S().caseStock[id]=(S().caseStock[id]||0)+1; CS.State.save(); }
  if (p.type==='secretcase') { S().caseStock.secret=(S().caseStock.secret||0)+1; CS.State.save(); }
}
function showWheelStage(prize, deg) {
  const n = CS.WHEEL_PRIZES.length, seg=360/n;
  const conic = CS.WHEEL_PRIZES.map((p,i)=>p.color+' '+(i*seg)+'deg '+((i+1)*seg)+'deg').join(',');
  $('modalRoot').innerHTML = '<div class="modal-back"><div class="modal" data-stop="1"><div class="modal-head"><h3>Колесо удачи</h3>'+
    '<button class="x" data-act="close-modal">✕</button></div><div class="modal-body" style="text-align:center">'+
    '<div class="jackpot-arena"><div class="wheel-pointer">▼</div><div class="wheel-disc" id="wheelDisc" style="background:conic-gradient('+conic+')"></div></div>'+
    '<div id="wheelResult" class="small muted" style="margin-top:18px">Крутим...</div></div>'+
    '<div class="modal-foot"><button class="btn primary" data-act="close-modal">Готово</button></div></div></div>';
  const disc=$('wheelDisc');
  /* подписи */
  CS.WHEEL_PRIZES.forEach((p,i)=>{
    const label=document.createElement('div');
    label.className='wheel-label';
    label.style.setProperty('--a',(i*seg+seg/2)+'deg');
    label.style.transform='rotate('+(i*seg+seg/2)+'deg) translateY(-42%) rotate(-'+(i*seg+seg/2)+'deg)';
    label.textContent=p.name;
    disc.appendChild(label);
  });
  requestAnimationFrame(()=>{ if(disc) disc.style.transform='rotate('+deg+'deg)'; });
  C().Sound.roll();
}

/* ---------------- СЕКРЕТНЫЙ КЕЙС ---------------- */
function openSecretCase() {
  const st=S();
  const cost=1500;
  if (!CS.State.spendCoins(cost,'Секретный кейс')) { C().toast('✖','Недостаточно монет','Нужно 1 500 ◈','err'); return false; }
  let skin;
  const r=Math.random();
  if (r<0.12) skin=C().pick(CS.SKINS.filter(s=>s.rarity==='extra'));
  else if (r<0.55) skin=C().pick(CS.SKINS.filter(s=>s.rarity==='covert'));
  else if (r<0.85) skin=C().pick(CS.SKINS.filter(s=>s.rarity==='classified'));
  else skin=C().rollCase('secret');
  const item=CS.State.addItem(skin,'secret');
  st.stats.opened++;
  CS.State.addXP(80);
  CS.State.updateMissions('opened',1);
  CS.State.save();
  showOpening([item], CS.CASE_MAP.secret, {});
  refresh();
  return true;
}

/* ---------------- МАГАЗИН / ПРОДАЖА ---------------- */
function buyCase(id) {
  const c=CS.CASE_MAP[id];
  if(!c) return false;
  if (!CS.State.spendCoins(c.price,'Покупка кейса: '+c.name)) { C().toast('✖','Недостаточно монет','','err'); return false; }
  S().caseStock[id]=(S().caseStock[id]||0)+1;
  S().stats.casesBought++;
  CS.State.updateMissions('casesBought',1);
  CS.State.addXP(8);
  CS.State.save();
  C().toast('📦','Кейс куплен',c.name+' — в инвентаре кейсов','ok');
  refresh();
  return true;
}
function buyKey() {
  if (!CS.State.spendCoins(350,'Покупка ключа')) { C().toast('✖','Недостаточно монет','Ключ стоит 350 ◈','err'); return false; }
  S().keys=(S().keys||0)+1;
  CS.State.save();
  C().toast('🔑','Ключ куплен','Используйте его при открытии','ok');
  refresh();
  return true;
}
function buySkin(skinId) {
  const skin=CS.SKIN_MAP[skinId];
  if(!skin) return false;
  const price=Math.round(skin.price*1.1);
  if (!CS.State.spendCoins(price,'Покупка скина: '+skin.name)) { C().toast('✖','Недостаточно монет','','err'); return false; }
  const item=CS.State.addItem(skin,'shop');
  item.price=price; item.bought=true;
  CS.State.save();
  C().toast('🛍️','Скин куплен',skin.name,'ok');
  refresh();
  return true;
}
function sellItems(uids) {
  const items=uids.map(u=>S().inventory.find(x=>x.uid===u)).filter(Boolean);
  if(!items.length) { C().toast('✖','Выберите предметы','','err'); return false; }
  const total=items.reduce((a,i)=>a+CS.State.itemValue(i),0);
  CS.State.removeItems(uids);
  CS.State.addCoins(total,'Продажа '+items.length+' предмета(ов)');
  S().stats.sold+=items.length;
  S().stats.totalValueSold+=total;
  CS.State.updateMissions('sold',items.length);
  CS.State.addXP(10*items.length);
  CS.State.save();
  C().toast('💸','Продано '+items.length+' пред.', '+'+C().fmt(total)+' ◈','ok');
  C().Sound.coin();
  refresh();
  return true;
}
function sellAllCommon() {
  const ids=S().inventory.filter(i=>i.rarity==='common'||i.rarity==='industrial').map(i=>i.uid);
  if(!ids.length){C().toast('ℹ','Нет предметов','Обычных и промышленных нет','err');return;}
  sellItems(ids);
}

/* ---------------- ПРОМО / ЕЖЕДНЕВНОЕ ---------------- */
function applyPromo(code) {
  code=(code||'').trim().toUpperCase();
  const p=CS.PROMOS[code];
  if(!p){C().toast('✖','Промокод не найден','Попробуйте SIM2026','err');return false;}
  if(S().promosUsed.indexOf(code)>=0){C().toast('✖','Промокод уже использован','','err');return false;}
  S().promosUsed.push(code);
  if(p.coins) CS.State.addCoins(p.coins,'Промокод '+code);
  if(p.keys) S().keys=(S().keys||0)+p.keys;
  if(p.xp) CS.State.addXP(p.xp);
  if(p.caseId) S().caseStock[p.caseId]=(S().caseStock[p.caseId]||0)+1;
  if(p.spins) S().freeSpins=(S().freeSpins||0)+p.spins;
  CS.State.save();
  C().toast('✅','Промокод принят',p.text,'gold');
  refresh();
  return true;
}
function claimDaily() {
  const r=CS.State.claimDaily();
  if(!r.ok){C().toast('ℹ','Уже получено','Возвращайтесь завтра','err');return false;}
  C().toast('🎁','Ежедневная награда','+'+C().fmt(r.reward)+' ◈ · серия '+r.streak+' дн.','gold');
  C().Sound.coin();C().confetti(35);
  refresh();
  return true;
}
function claimMission(id) {
  if(!CS.State.claimMission(id)){C().toast('✖','Миссия не готова','','err');return false;}
  const m=CS.MISSION_TEMPLATES.find(x=>x.id===id);
  C().toast('✅','Миссия выполнена',m.name,'gold');
  C().Sound.coin();
  refresh();
  return true;
}

function refresh() { if (CS.App && CS.App.refresh) CS.App.refresh(); }

CS.Mech = {
  canPay, payFor, openCases, closeOpening, repeatOpen, openCaseAgain, showCaseContents,
  upgradeChance, doUpgrade,
  tradeupPreview, doTradeup,
  doBattle, doJackpot, spinWheel, openSecretCase,
  buyCase, buyKey, buySkin, sellItems, sellAllCommon,
  applyPromo, claimDaily, claimMission,
  skinCardHtml, rItemHtml, revealCardHtml, refresh
};
})(window);
