/* =========================================================
   STATE — прогресс игрока, LocalStorage, экономика, XP
   ========================================================= */
(function (global) {
'use strict';
const CS = global.CS;
const KEY = 'cs2_case_simulator_v1';

function defaultState() {
  return {
    coins: 10000,
    keys: 1,
    caseStock: {},
    xp: 0,
    level: 1,
    inventory: [],
    favoriteSkins: [],
    favoriteCases: [],
    freeSpins: 2,
    stats: {
      opened:0, spent:0, earned:0, bestDrop:0, knives:0, gloves:0, covert:0, rares:0,
      sold:0, upgrades:0, upgradeWins:0, tradeups:0, battles:0, battleWins:0,
      jackpots:0, jackpotWins:0, wheelSpins:0, casesBought:0, missionsDone:0,
      collectionsDone:0, xpBoost:0, luckBoost:0, totalValueSold:0
    },
    transactions: [],
    drops: [],
    history: [],
    achievements: [],
    missions: { date:'', list:[] },
    daily: { last:'', streak:0, claimed:0 },
    collections: {},
    tradeupHistory: [],
    battleHistory: [],
    jackpotHistory: [],
    promosUsed: [],
    settings: { sound:true, anim:'normal', fastOpen:false, autoSellCommon:false },
    lastOpen: null,
    createdAt: Date.now()
  };
}

let state = defaultState();

function load() {
  try {
    const raw = global.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = Object.assign(defaultState(), parsed);
      state.stats = Object.assign(defaultState().stats, parsed.stats || {});
      state.settings = Object.assign(defaultState().settings, parsed.settings || {});
      state.daily = Object.assign(defaultState().daily, parsed.daily || {});
      state.missions = Object.assign(defaultState().missions, parsed.missions || {});
    }
  } catch (e) { console.warn('Не удалось загрузить сохранение', e); }
  return state;
}
function save() {
  try { global.localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { console.warn('Не удалось сохранить', e); }
}
function reset() { state = defaultState(); save(); }

function uid() { return 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function fmt(n) { return Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g,' '); }

/* ---- предмет ---- */
function makeItem(skin, source, opts) {
  opts = opts || {};
  const float = opts.float != null ? opts.float : +(Math.random()*0.99).toFixed(6);
  const seed = opts.seed != null ? opts.seed : Math.floor(Math.random()*1000000);
  const statTrak = opts.statTrak != null ? opts.statTrak : Math.random() < 0.1;
  const phase = skin.phase ? (opts.phase || skin.phase) : null;
  let price = skin.price;
  /* износ влияет на цену: 0.00 = +35%, 1.00 = -25% */
  price *= (1.35 - float*0.5);
  if (statTrak) price *= 1.22;
  if (phase) price *= 1.06;
  price = Math.max(5, Math.round(price));
  return {
    uid: uid(), skinId: skin.id, name:skin.name, weapon:skin.weapon, cat:skin.cat,
    rarity:skin.rarity, colors:skin.colors.slice(), phase, statTrak, float, seed,
    price, acquired:Date.now(), source:source||'open', bought:false
  };
}
function getSkin(item) { return CS.SKIN_MAP[item.skinId] || { colors:item.colors||['#555','#888'], name:item.name, weapon:item.weapon, cat:item.cat, rarity:item.rarity }; }
function itemValue(item) { return Math.round(item.price || getSkin(item).price || 0); }
function inventoryValue() { return state.inventory.reduce((a,i)=>a+itemValue(i),0); }

function addItem(skin, source, opts) {
  const item = makeItem(skin, source, opts);
  state.inventory.push(item);
  state.history.unshift({ uid:item.uid, name:item.name, rarity:item.rarity, price:item.price, source:source||'open', at:Date.now() });
  if (state.history.length > 300) state.history.length = 300;
  state.drops.unshift({ uid:item.uid, name:item.name, rarity:item.rarity, price:item.price, colors:item.colors, at:Date.now(), cat:item.cat, phase:item.phase, statTrak:item.statTrak });
  if (state.drops.length > 40) state.drops.length = 40;
  if (item.price > state.stats.bestDrop) state.stats.bestDrop = item.price;
  if (item.cat === 'knife') state.stats.knives++;
  if (item.cat === 'glove') state.stats.gloves++;
  if (item.rarity === 'covert' || item.rarity === 'extra') state.stats.coverts++;
  if (['classified','covert','extra'].indexOf(item.rarity) >= 0) state.stats.rares++;
  /* коллекции */
  (getSkin(item).tags || []).forEach(t => {
    if (!CS.COLLECTIONS.some(c=>c.id===t)) return;
    if (!state.collections[t]) state.collections[t] = [];
    if (state.collections[t].indexOf(item.skinId) < 0) state.collections[t].push(item.skinId);
  });
  checkCollections();
  checkAchievements();
  save();
  return item;
}
function removeItem(uid) {
  const i = state.inventory.findIndex(x=>x.uid===uid);
  if (i < 0) return null;
  return state.inventory.splice(i,1)[0];
}
function removeItems(uids) {
  const removed = [];
  uids.forEach(u => { const it = removeItem(u); if (it) removed.push(it); });
  save();
  return removed;
}
function grantSkin(skinId, source) {
  const skin = CS.SKIN_MAP[skinId];
  if (!skin) return null;
  return addItem(skin, source||'grant');
}

/* ---- валюта ---- */
function logTx(type, amount, desc) {
  state.transactions.unshift({ id:uid(), type, amount, desc, at:Date.now(), balance:state.coins });
  if (state.transactions.length > 250) state.transactions.length = 250;
}
function addCoins(v, desc) {
  v = Math.round(v);
  state.coins += v;
  if (v > 0) state.stats.earned += v;
  logTx(v>0?'income':'expense', Math.abs(v), desc);
  checkAchievements(); save();
  return state.coins;
}
function spendCoins(v, desc) {
  if (state.coins < v) return false;
  state.coins -= v;
  state.stats.spent += v;
  logTx('expense', v, desc);
  save();
  return true;
}
function addXP(v) {
  const mult = state.stats.xpBoost > 0 ? 2 : 1;
  state.xp += Math.round(v*mult);
  if (state.stats.xpBoost > 0) state.stats.xpBoost--;
  const old = state.level;
  state.level = levelFromXP(state.xp);
  if (state.level > old) {
    const bonus = state.level*150;
    state.coins += bonus;
    logTx('income', bonus, 'Бонус за уровень '+state.level);
    global.CS.Core && CS.Core.toast('⬆️','Новый уровень ' + state.level, '+'+fmt(bonus)+' монет','gold');
  }
  checkAchievements(); save();
}
function levelFromXP(xp) { return Math.max(1, Math.floor(Math.sqrt(Math.max(0,xp)/85)) + 1); }
function xpForLevel(l) { return Math.pow(Math.max(0,l-1),2)*85; }
function levelProgress() {
  const cur = xpForLevel(state.level), next = xpForLevel(state.level+1);
  return Math.min(100, Math.round((state.xp-cur)/(next-cur)*100));
}

/* ---- достижения ---- */
function checkAchievements() {
  CS.ACHIEVEMENTS.forEach(a => {
    if (state.achievements.indexOf(a.id) >= 0) return;
    let ok = false;
    try { ok = !!a.check(state); } catch(e) {}
    if (ok) {
      state.achievements.push(a.id);
      if (a.reward) { state.coins += a.reward; logTx('income', a.reward, 'Достижение: '+a.name); }
      state.xp += 150;
      global.CS.Core && CS.Core.toast('🏆', 'Достижение: ' + a.name, a.reward ? '+'+fmt(a.reward)+' монет' : '+150 XP', 'gold');
    }
  });
}
function checkCollections() {
  CS.COLLECTIONS.forEach(c => {
    const skins = CS.SKINS.filter(s=>s.tags.indexOf(c.id)>=0);
    if (!skins.length || state.collections[c.id+'_done']) return;
    const have = state.collections[c.id] || [];
    if (skins.every(s=>have.indexOf(s.id)>=0)) {
      state.collections[c.id+'_done'] = true;
      state.stats.collectionsDone++;
      state.coins += c.reward;
      logTx('income', c.reward, 'Коллекция: '+c.name);
      global.CS.Core && CS.Core.toast('🗂️','Коллекция «'+c.name+'» завершена!','+'+fmt(c.reward)+' монет','gold');
      checkAchievements();
    }
  });
}

/* ---- ежедневные ---- */
function today() { return new Date().toISOString().slice(0,10); }
function initDaily() {
  const t = today();
  if (state.daily.last !== t) {
    state.daily.claimed = 0;
  }
  if (state.missions.date !== t) rollMissions();
  save();
}
function claimDaily() {
  const t = today();
  if (state.daily.last === t) return { ok:false, reason:'Награда уже получена сегодня' };
  const yest = new Date(Date.now()-86400000).toISOString().slice(0,10);
  state.daily.streak = state.daily.last === yest ? state.daily.streak+1 : 1;
  state.daily.last = t;
  const reward = CS.DAILY_REWARDS[Math.min(state.daily.streak-1, CS.DAILY_REWARDS.length-1)];
  addCoins(reward, 'Ежедневная награда (день '+state.daily.streak+')');
  addXP(60);
  checkAchievements(); save();
  return { ok:true, reward, streak:state.daily.streak };
}
function rollMissions() {
  const pool = CS.MISSION_TEMPLATES.slice();
  const picked = [];
  for (let i=0;i<4 && pool.length;i++) {
    picked.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  }
  state.missions = { date:today(), list:picked.map(m=>({ id:m.id, progress:0, done:false, claimed:false })) };
  save();
}
function updateMissions(stat, amount) {
  if (!state.missions.list) return;
  let changed = false;
  state.missions.list.forEach(m => {
    const tpl = CS.MISSION_TEMPLATES.find(x=>x.id===m.id);
    if (!tpl || tpl.stat !== stat || m.claimed) return;
    const before = m.progress;
    m.progress = Math.min(tpl.target, m.progress + amount);
    if (m.progress >= tpl.target) { m.done = true; }
    if (m.progress !== before) changed = true;
  });
  if (changed) save();
}
function claimMission(id) {
  const m = state.missions.list.find(x=>x.id===id);
  if (!m || !m.done || m.claimed) return false;
  const tpl = CS.MISSION_TEMPLATES.find(x=>x.id===id);
  m.claimed = true;
  addCoins(tpl.reward, 'Миссия: '+tpl.name);
  addXP(tpl.xp);
  state.stats.missionsDone++;
  checkAchievements(); save();
  return true;
}

/* ---- статистика ---- */
function totalLuck() {
  const s = state.stats;
  const gross = s.earned + s.spent;
  return gross ? Math.min(99, Math.round((s.bestDrop/Math.max(1,s.opened*1200))*10)) : 0;
}
function leaderboard() {
  const list = CS.BOTS.map(b=>({ ...b, me:false }));
  list.push({ name:'Вы', avatar:'P', level:state.level, xp:state.xp, value:inventoryValue()+state.coins, me:true });
  return list.sort((a,b)=>(b.level*25000+b.xp+b.value/3)-(a.level*25000+a.xp+a.value/3));
}

CS.State = {
  KEY, load, save, reset, defaultState, uid, fmt,
  makeItem, addItem, removeItem, removeItems, getSkin, itemValue, inventoryValue, grantSkin,
  logTx, addCoins, spendCoins, addXP, levelFromXP, xpForLevel, levelProgress,
  checkAchievements, checkCollections, today, initDaily, claimDaily, rollMissions, updateMissions, claimMission,
  totalLuck, leaderboard,
  get s(){ return state; }
};
})(window);
