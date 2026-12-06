/* =========================================================
   PAGES — рендер всех разделов
   ========================================================= */
(function (global) {
'use strict';
const CS = global.CS;
const C = () => CS.Core, S = () => CS.State.s;
const ui = {
  caseFilter:'all', caseSearch:'', caseFavOnly:false, openCount:1, useKey:true,
  invSort:'price_desc', invRarity:'all', invWeapon:'all', invFavOnly:false, invSelected:[],
  upSource:null, upTarget:null, upPrice:0,
  tuSelected:[], battleMode:'bots', battleCases:['classic','horizon'], battleRounds:1,
  battleNames:['Вы','Бот Neo','Бот Vex'], jpSelected:[], jpBots:2,
  galleryCat:'all', gallerySearch:'', compare:[null,null], shopTab:'cases', dropsTab:'all'
};
CS.ui = ui;

function head(title, sub, actions) {
  return '<div class="page-head"><div><h1>'+title+'</h1><p>'+sub+'</p></div>'+(actions?'<div class="head-actions">'+actions+'</div>':'')+'</div>';
}
function tile(k,v,sub,cls) {
  return '<div class="stat-tile"><div class="k">'+k+'</div><div class="v '+(cls||'')+'">'+v+'</div><div class="sub">'+sub+'</div></div>';
}
function caseCard(c) {
  const st=S();
  const fav=(st.favoriteCases||[]).indexOf(c.id)>=0;
  const stock=(st.caseStock&&st.caseStock[c.id])||0;
  return `<div class="case-card ${fav?'fav':''}" data-act="case-info" data-id="${c.id}">
    <div class="case-cover" style="background:linear-gradient(145deg,${c.c1},${c.c2} 55%,#0d1013)">
      ${c.badge?'<span class="tag '+(c.id==='secret'?'secret':'')+'">'+C().esc(c.badge)+'</span>':''}
      <button class="case-fav" data-act="case-fav" data-id="${c.id}" title="В избранное">${fav?'★':'☆'}</button>
      <span class="glow" style="background:${c.c2}"></span>${CS.Art.caseSvg(c)}
    </div>
    <div class="case-body"><div class="nm">${C().esc(c.name)}</div><div class="desc">${C().esc(c.desc)}</div>
      <div class="row small"><span class="chip">${stock?'В наличии: '+stock:'Ключи: '+(st.keys||0)}</span><span class="chip orange">${C().casePool(c.id).items.length} предметов</span></div>
      <div class="case-foot"><span class="case-price">${C().fmt(c.price)} ◈</span>
        <span class="btn-group"><button class="btn xs" data-act="case-info" data-id="${c.id}">Состав</button>
        <button class="btn xs primary" data-act="open-single" data-id="${c.id}">Открыть</button></span></div>
    </div></div>`;
}
function skinCard(item, opts) {
  opts=opts||{};
  const st=S();
  const fav=(st.favoriteSkins||[]).indexOf(item.skinId)>=0;
  const r=C().rarityClass(item.rarity);
  const sel=opts.selected?'selected':'';
  return `<div class="skin-card ${r} glow-${item.rarity} ${fav?'fav':''} ${sel}" data-act="${opts.act||'item-detail'}" data-uid="${item.uid||''}" data-id="${item.skinId||''}">
    ${item.statTrak?'<span class="st">ST</span>':''}<span class="edge"></span>
    <div class="art">${CS.Art.itemSvg(item)}</div>
    <div class="info"><div class="nm" title="${C().esc(item.name)}">${C().esc(item.name)}</div>
      <div class="sub"><span class="rarity-tag ${r}"><i></i>${C().rarityName(item.rarity).replace('Ножи / Перчатки','Кож')}</span>
      <span class="price">${C().fmt(item.price||0)} ◈</span></div>
      ${item.float!=null?'<div class="fl">Float '+Number(item.float).toFixed(4)+(item.phase?' · '+C().esc(item.phase):'')+'</div>':''}
      <div class="rarity-bar"></div></div>
    ${opts.badge?'<div style="position:absolute;top:6px;left:8px;z-index:2" class="chip '+(opts.badgeCls||'')+'">'+opts.badge+'</div>':''}
    ${opts.selectable?'<button class="card-check '+(opts.selected?'on':'')+'" data-act="inv-toggle" data-uid="'+item.uid+'" title="Выбрать для продажи">'+(opts.selected?'✔':'')+'</button>':''}
  </div>`;
}
function skinAsItem(skin) {
  return { skinId:skin.id, name:skin.name, rarity:skin.rarity, price:skin.price, colors:skin.colors,
    cat:skin.cat, weapon:skin.weapon, phase:skin.phase, float:0.15, seed:123456, statTrak:false };
}

/* ---------------- ГЛАВНАЯ ---------------- */
function home() {
  const st=S();
  const feed=st.drops.slice(0,7).map(d=>`<div class="feed-row"><div class="feed-art">${CS.Art.skinSvg({cat:d.cat,weapon:'',colors:d.colors,phase:d.phase},{float:.15})}</div>
    <span class="rarity-tag ${C().rarityClass(d.rarity)}"><i></i></span><span class="feed-name">${C().esc(d.name)}</span>
    <b class="gold">${C().fmt(d.price)} ◈</b><span class="feed-time">${C().timeAgo(d.at)}</span></div>`).join('');
  const recent=CS.CASES.slice(0,6);
  return `<div class="hero">
      <div class="hero-deco">${CS.Art.caseSvg({c1:'#ff7a18',c2:'#ffc542'})}</div>
      <h1>Открывай кейсы.<br><span>Копи коллекцию.</span></h1>
      <p>Полноценный симулятор CS2: ${CS.CASES.length} кейсов, ${CS.SKINS.length} скинов, апгрейды, контракты, баттлы, джекпот и виртуальная экономика. Всё сохраняется в браузере.</p>
      <div class="hero-stats">
        <div class="hero-stat"><b>${C().fmt(st.coins)} ◈</b><span>Баланс</span></div>
        <div class="hero-stat"><b>${st.level}</b><span>Уровень · ${st.xp} XP</span></div>
        <div class="hero-stat"><b>${st.inventory.length}</b><span>Предметов</span></div>
        <div class="hero-stat"><b>${C().fmt(CS.State.inventoryValue())} ◈</b><span>Стоимость инвентаря</span></div>
        <div class="hero-stat"><b>${st.stats.opened}</b><span>Открыто кейсов</span></div>
      </div>
    </div>
    <div class="grid g4" style="margin-bottom:20px">
      ${tile('Открытий',st.stats.opened,'всего кейсов')}
      ${tile('Лучший дроп',C().fmt(st.stats.bestDrop)+' ◈',st.stats.bestDrop>50000?'легендарный':'продолжайте','gold')}
      ${tile('Ножи / Перчатки',st.stats.knives+' / '+st.stats.gloves,'редкие предметы','orange')}
      ${tile('Удача',CS.State.totalLuck()+'%','индекс удачи','green')}
    </div>
    <div class="grid g2" style="grid-template-columns:1.15fr .85fr">
      <div class="card"><div class="section-title">Популярные кейсы</div><div class="case-grid">${recent.map(caseCard).join('')}</div></div>
      <div class="card"><div class="section-title">Последние выпадения <button class="btn xs ghost right" data-page="drops">Все →</button></div>${feed||'<div class="empty small">Пока нет выпадений. Откройте кейс!</div>'}</div>
    </div>
    <div class="grid g3" style="margin-top:16px">
      <div class="card flat"><div style="font-size:26px">⬆️</div><b>Апгрейд скинов</b><p class="small muted">Рискуйте предметом ради более дорогого.</p><button class="btn sm primary" data-page="upgrade">Перейти</button></div>
      <div class="card flat"><div style="font-size:26px">⚔️</div><b>Case Battle</b><p class="small muted">Сразитесь с ботами за стоимость дропов.</p><button class="btn sm primary" data-page="battle">Перейти</button></div>
      <div class="card flat"><div style="font-size:26px">◎</div><b>Колесо удачи</b><p class="small muted">${st.freeSpins||0} бесплатных вращений доступно.</p><button class="btn sm primary" data-page="wheel">Крутить</button></div>
    </div>`;
}

/* ---------------- КЕЙСЫ ---------------- */
function cases() {
  const st=S();
  let list=CS.CASES.slice();
  if(ui.caseFilter==='fav') list=list.filter(c=>(st.favoriteCases||[]).indexOf(c.id)>=0);
  if(ui.caseFilter==='cheap') list=list.filter(c=>c.price<=600);
  if(ui.caseFilter==='epic') list=list.filter(c=>c.price>=750);
  if(ui.caseFavOnly) list=list.filter(c=>(st.favoriteCases||[]).indexOf(c.id)>=0);
  if(ui.caseSearch) list=list.filter(c=>c.name.toLowerCase().indexOf(ui.caseSearch.toLowerCase())>=0);
  return head('Кейсы <em>'+CS.CASES.length+'</em>','Каждый кейс имеет свой пул предметов и прозрачные шансы. Выберите количество и открывайте.',
    '<button class="btn" data-act="sell-all-common">Продать мусор</button><button class="btn primary" data-act="open-selected">Открыть выбранный</button>')+
    `<div class="card" style="margin-bottom:16px"><div class="row">
      <div class="seg"><button data-act="case-filter" data-v="all" class="${ui.caseFilter==='all'?'on':''}">Все</button>
      <button data-act="case-filter" data-v="cheap" class="${ui.caseFilter==='cheap'?'on':''}">До 600 ◈</button>
      <button data-act="case-filter" data-v="epic" class="${ui.caseFilter==='epic'?'on':''}">Премиум</button>
      <button data-act="case-filter" data-v="fav" class="${ui.caseFilter==='fav'?'on':''}">Избранное ★</button></div>
      <input type="text" id="caseSearch" placeholder="Поиск кейса..." value="${C().esc(ui.caseSearch)}" style="max-width:240px">
      <div class="spacer"></div>
      <span class="small muted">Количество:</span>
      <div class="seg">${[1,2,3,5,10].map(n=>`<button data-act="open-count" data-v="${n}" class="${ui.openCount===n?'on':''}">${n}</button>`).join('')}</div>
      <button class="btn sm ${ui.useKey?'primary':''}" data-act="toggle-usekey">${ui.useKey?'🔑 Ключи вкл':'💰 Только монеты'}</button>
    </div></div>
    ${list.length?'<div class="case-grid">'+list.map(caseCard).join('')+'</div>':'<div class="empty">Ничего не найдено</div>'}`;
}

/* ---------------- ИНВЕНТАРЬ ---------------- */
function inventory() {
  const st=S();
  let list=st.inventory.slice();
  if(ui.invRarity!=='all') list=list.filter(i=>i.rarity===ui.invRarity);
  if(ui.invWeapon!=='all') list=list.filter(i=>i.cat===ui.invWeapon);
  if(ui.invFavOnly) list=list.filter(i=>(st.favoriteSkins||[]).indexOf(i.skinId)>=0);
  const sorters={
    price_desc:(a,b)=>CS.State.itemValue(b)-CS.State.itemValue(a),
    price_asc:(a,b)=>CS.State.itemValue(a)-CS.State.itemValue(b),
    name:(a,b)=>a.name.localeCompare(b.name,'ru'),
    rarity:(a,b)=>CS.RARITY_ORDER.indexOf(b.rarity)-CS.RARITY_ORDER.indexOf(a.rarity),
    date:(a,b)=>b.acquired-a.acquired
  };
  list.sort(sorters[ui.invSort]||sorters.price_desc);
  const total=CS.State.inventoryValue();
  const selTotal=ui.invSelected.reduce((a,u)=>{const i=st.inventory.find(x=>x.uid===u);return a+(i?CS.State.itemValue(i):0)},0);
  const cats=[['all','Все'],['rifle','Винтовки'],['pistol','Пистолеты'],['sniper','Снайперки'],['smg','ПП'],['shotgun','Дробовики'],['knife','Ножи'],['glove','Перчатки']];
  return head('Инвентарь','Все ваши предметы. Выбирайте, сортируйте, продавайте и сравнивайте.',
    '<button class="btn" data-act="inv-select-all">Выбрать видимые</button><button class="btn" data-act="inv-clear">Сбросить</button>'+
    '<button class="btn danger" data-act="inv-sell" '+(ui.invSelected.length?'':'disabled')+'>Продать ('+ui.invSelected.length+') · '+C().fmt(selTotal)+' ◈</button>')+
    `<div class="grid g4" style="margin-bottom:16px">
      ${tile('Предметов',st.inventory.length,'в инвентаре')}
      ${tile('Стоимость',C().fmt(total)+' ◈','рыночная оценка','gold')}
      ${tile('Избранных',(st.favoriteSkins||[]).length,'скинов','orange')}
      ${tile('Продано',st.stats.sold,'предметов','green')}
    </div>
    <div class="card" style="margin-bottom:14px"><div class="row">
      <select id="invSort" style="max-width:190px">
        ${[['price_desc','Цена ↓'],['price_asc','Цена ↑'],['name','Название'],['rarity','Редкость'],['date','Дата']].map(x=>`<option value="${x[0]}" ${ui.invSort===x[0]?'selected':''}>${x[1]}</option>`).join('')}
      </select>
      <select id="invWeapon" style="max-width:150px">${cats.map(x=>`<option value="${x[0]}" ${ui.invWeapon===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select>
      <select id="invRarity" style="max-width:160px"><option value="all">Все редкости</option>${CS.RARITY_ORDER.map(r=>`<option value="${r}" ${ui.invRarity===r?'selected':''}>${C().rarityName(r)}</option>`).join('')}</select>
      <button class="btn sm ${ui.invFavOnly?'primary':''}" data-act="inv-fav-toggle">★ Избранное</button>
      <div class="spacer"></div><span class="small muted">Найдено: ${list.length}</span>
    </div></div>
    ${list.length?'<div class="grid g5">'+list.map(i=>skinCard(i,{act:'item-detail',selectable:true,selected:ui.invSelected.indexOf(i.uid)>=0,badge:ui.invSelected.indexOf(i.uid)>=0?'✔ В продаже':'',badgeCls:ui.invSelected.indexOf(i.uid)>=0?'orange':''})).join('')+'</div>'
      :'<div class="empty"><div class="big">▤</div>Инвентарь пуст — откройте кейс</div>'}
    <div style="margin-top:14px" class="row"><button class="btn sm" data-act="inv-history">История предметов</button><button class="btn sm" data-act="inv-compare">Сравнить предметы</button></div>`;
}

/* ---------------- МАГАЗИН ---------------- */
function shop() {
  const st=S();
  const deals=CS.CASES.slice(0,3);
  let body='';
  if(ui.shopTab==='cases') {
    body='<div class="case-grid">'+CS.CASES.map(c=>`<div class="case-card"><div class="case-cover" style="background:linear-gradient(145deg,${c.c1},${c.c2} 55%,#0d1013)">${CS.Art.caseSvg(c)}</div>
      <div class="case-body"><div class="nm">${C().esc(c.name)}</div><div class="desc">Купить кейс в запас</div>
      <div class="case-foot"><span class="case-price">${C().fmt(c.price)} ◈</span><button class="btn xs primary" data-act="shop-buy-case" data-id="${c.id}">Купить</button></div></div></div>`).join('')+'</div>';
  } else if(ui.shopTab==='keys') {
    body='<div class="grid g3"><div class="card" style="text-align:center"><div style="font-size:48px">🔑</div><h3>Ключ</h3><p class="small muted">Позволяет открыть кейс без списания монет.</p><div class="val gold" style="font-size:22px;font-weight:900">350 ◈</div><div class="small muted" style="margin:6px 0 14px">У вас: '+(st.keys||0)+'</div><button class="btn primary block" data-act="shop-buy-key">Купить ключ</button></div></div>';
  } else if(ui.shopTab==='skins') {
    const skins=CS.SKINS.filter(s=>s.rarity==='milspec'||s.rarity==='restricted'||s.rarity==='classified').slice(0,60);
    body='<div class="grid g5">'+skins.map(s=>skinCard(skinAsItem(s),{act:'shop-buy-skin',badge:'Купить за '+C().fmt(Math.round(s.price*1.1)),badgeCls:'orange'})).join('')+'</div>';
  } else {
    body='<div class="grid g3">'+deals.map((c,i)=>`<div class="card" style="border-color:rgba(255,197,66,.35)"><div class="chip orange">-${[25,30,20][i]}% СЕГОДНЯ</div>
      <div style="margin:12px 0">${CS.Art.caseSvg(c)}</div><h3>${C().esc(c.name)}</h3><div class="small muted">Скидка действует только сегодня</div>
      <div style="font-size:24px;font-weight:900;color:var(--gold);margin:10px 0">${C().fmt(Math.round(c.price*[.75,.7,.8][i]))} ◈ <s class="small dim">${C().fmt(c.price)}</s></div>
      <button class="btn primary block" data-act="shop-buy-case-deal" data-id="${c.id}" data-discount="${[.75,.7,.8][i]}">Купить со скидкой</button></div>`).join('')+'</div>';
  }
  return head('Магазин','Покупайте кейсы, ключи и отдельные скины за виртуальную валюту.',
    '<button class="btn" data-act="promo-open">Ввести промокод</button>')+
    `<div class="grid g3" style="margin-bottom:16px">
      ${tile('Баланс',C().fmt(st.coins)+' ◈','доступно','gold')}
      ${tile('Ключей',st.keys||0,'для открытия')}
      ${tile('Кейсов в запасе',Object.values(st.caseStock||{}).reduce((a,b)=>a+b,0),'куплено','orange')}
    </div>
    <div class="seg" style="margin-bottom:14px">
      ${[['cases','Кейсы'],['keys','Ключи'],['skins','Скины'],['deals','Предложения дня']].map(x=>`<button data-act="shop-tab" data-v="${x[0]}" class="${ui.shopTab===x[0]?'on':''}">${x[1]}</button>`).join('')}
    </div>${body}`;
}

/* ---------------- АПГРЕЙД ---------------- */
function upgrade() {
  const st=S();
  const source=st.inventory.find(i=>i.uid===ui.upSource);
  const eligible=st.inventory.slice().sort((a,b)=>CS.State.itemValue(b)-CS.State.itemValue(a)).slice(0,40);
  const targets=CS.SKINS.filter(s=>s.rarity!=='common'&&s.rarity!=='industrial').slice(0,60);
  const target=CS.SKIN_MAP[ui.upTarget];
  const price=ui.upPrice|| (target?Math.round(target.price*1.5):0);
  const chance=source?CS.Mech.upgradeChance(CS.State.itemValue(source),price):0;
  return head('Апгрейд скинов','Выберите предмет, установите целевую стоимость и рискните. При неудаче предмет теряется.',
    '<button class="btn" data-page="inventory">Из инвентаря</button>')+
    `<div class="grid g2" style="grid-template-columns:.9fr 1.1fr">
      <div class="card"><div class="section-title">1. Исходный предмет</div>
        ${source?'<div style="max-width:230px">'+skinCard(source,{act:'item-detail'})+'</div>':'<div class="empty small">Предмет не выбран</div>'}
        <div class="divider"></div><div class="section-title">Выберите из инвентаря</div>
        <div style="max-height:320px;overflow:auto" class="grid g3">${eligible.length?eligible.map(i=>skinCard(i,{act:'up-pick-source',selected:i.uid===ui.upSource})).join(''):'<div class="small muted">Инвентарь пуст</div>'}</div>
      </div>
      <div class="card"><div class="section-title">2. Целевой скин</div>
        <div class="row" style="margin-bottom:12px">
          <select id="upTarget" style="max-width:280px"><option value="">— выберите скин —</option>${targets.map(s=>`<option value="${s.id}" ${ui.upTarget===s.id?'selected':''}>${C().esc(s.name)} · ${C().fmt(s.price)} ◈</option>`).join('')}</select>
          <label class="field" style="max-width:140px">Целевая стоимость<input type="number" id="upPrice" min="10" value="${price||100}"></label>
        </div>
        ${target?'<div style="max-width:230px">'+skinCard(skinAsItem(target),{act:'none'})+'</div>':'<div class="empty small">Цель не выбрана</div>'}
        <div class="divider"></div>
        <div class="grid g3">
          ${tile('Шанс успеха',chance+'%','','green')}
          ${tile('Комиссия',C().fmt(Math.max(20,Math.round(price*.04)))+' ◈','4% от цели')}
          ${tile('Потенциал',target?'+'+C().fmt(Math.max(0,price-(source?CS.State.itemValue(source):0)))+' ◈':'—','','gold')}
        </div>
        <div class="progress" style="margin:14px 0"><i style="width:${chance}%"></i></div>
        <button class="btn primary block" data-act="up-do" ${source&&target?'':'disabled'}>Начать апгрейд · шанс ${chance}%</button>
        <div class="small dim" style="margin-top:10px">Множитель риска: чем дороже цель относительно предмета, тем ниже шанс. Формула: цена предмета / цена цели × 82%.</div>
      </div>
    </div>
    <div class="card" style="margin-top:16px"><div class="section-title">История апгрейдов</div>
      <div class="small muted">Успешно: ${st.stats.upgradeWins} из ${st.stats.upgrades} · общий шанс ${st.stats.upgrades?Math.round(st.stats.upgradeWins/st.stats.upgrades*100):0}%</div></div>`;
}

/* ---------------- КОНТРАКТЫ ---------------- */
function tradeup() {
  const st=S();
  const items=st.inventory.filter(i=>ui.tuSelected.indexOf(i.uid)>=0);
  const pv=items.length>=3?CS.Mech.tradeupPreview(ui.tuSelected):null;
  return head('Контракты обмена','Объедините от 3 до 10 скинов и получите предмет более высокой редкости. Шансы видны заранее.',
    '<button class="btn" data-page="tradeup" data-act="tu-clear">Очистить</button>')+
    `<div class="grid g2" style="grid-template-columns:1.1fr .9fr">
      <div class="card"><div class="section-title">Выберите предметы (${items.length}/10)</div>
        <div style="max-height:430px;overflow:auto" class="grid g4">${st.inventory.length?st.inventory.map(i=>skinCard(i,{act:'tu-toggle',selected:ui.tuSelected.indexOf(i.uid)>=0,badge:ui.tuSelected.indexOf(i.uid)>=0?'✔':'',badgeCls:'orange'})).join(''):'<div class="empty small">Инвентарь пуст</div>'}</div>
      </div>
      <div class="card"><div class="section-title">Результат контракта</div>
        ${pv?`<div class="grid g2">${tile('Предметов',pv.items.length,'в контракте')}${tile('Средняя цена',C().fmt(pv.avg)+' ◈','','gold')}</div>
          <div class="small muted" style="margin:10px 0">Редкость результата: <b class="${C().rarityClass(pv.resultRarity)}">${C().rarityName(pv.resultRarity)}</b></div>
          <div style="max-height:250px;overflow:auto"><table class="tbl"><thead><tr><th>Возможный результат</th><th class="num">Шанс</th><th class="num">Цена</th></tr></thead><tbody>
          ${pv.results.map(r=>`<tr><td><span class="rarity-tag ${C().rarityClass(r.skin.rarity)}"><i></i></span> ${C().esc(r.skin.name)}</td><td class="num">${r.pct}%</td><td class="num gold">${C().fmt(r.price)}</td></tr>`).join('')}
          </tbody></table></div>
          <button class="btn primary block" style="margin-top:12px" data-act="tu-do">Заключить контракт</button>`
        :'<div class="empty small">Выберите минимум 3 предмета, чтобы увидеть результаты</div>'}
        <div class="divider"></div><div class="section-title">История контрактов</div>
        ${st.tradeupHistory.length?st.tradeupHistory.slice(0,8).map(h=>`<div class="feed-row"><span class="muted small">${C().timeAgo(h.at)}</span><span class="feed-name">${h.inputs.length} предметов → <b class="${C().rarityClass(h.rarity)}">${C().esc(h.result)}</b></span><b class="gold">${C().fmt(h.price)} ◈</b></div>`).join(''):'<div class="small dim">Контрактов пока нет</div>'}
      </div>
    </div>`;
}

/* ---------------- CASE BATTLE ---------------- */
function battle() {
  const st=S();
  const names=ui.battleNames;
  const cost=ui.battleCases.reduce((a,id)=>a+(CS.CASE_MAP[id]?CS.CASE_MAP[id].price:0),0)*ui.battleRounds;
  return head('Case Battle','Сражайтесь с ботами или игроками локально. Побеждает тот, кто наберёт больше стоимости.',
    '<button class="btn" data-page="battle">История баттлов</button>')+
    `<div class="grid g2">
      <div class="card"><div class="section-title">Настройка боя</div>
        <div class="seg" style="margin-bottom:14px"><button data-act="battle-mode" data-v="bots" class="${ui.battleMode==='bots'?'on':''}">Против ботов</button><button data-act="battle-mode" data-v="local" class="${ui.battleMode==='local'?'on':''}">Локальный режим</button></div>
        <div class="section-title">Кейсы (макс. 4)</div><div class="row" style="margin-bottom:14px">${CS.CASES.slice(0,12).map(c=>`<button class="btn xs ${ui.battleCases.indexOf(c.id)>=0?'primary':''}" data-act="battle-case" data-id="${c.id}">${C().esc(c.name)}</button>`).join('')}</div>
        <div class="section-title">Раунды</div><div class="seg" style="margin-bottom:14px">${[1,2,3,5].map(n=>`<button data-act="battle-rounds" data-v="${n}" class="${ui.battleRounds===n?'on':''}">${n}</button>`).join('')}</div>
        <div class="section-title">Участники</div>
        ${names.map((n,i)=>`<div class="row" style="margin-bottom:6px"><span class="chip">${i+1}</span><input type="text" data-battle-name="${i}" value="${C().esc(n)}" ${i===0?'disabled':''}></div>`).join('')}
        <div class="divider"></div>
        <div class="row"><span class="small muted">Стоимость входа:</span><b class="gold" style="font-size:18px">${C().fmt(cost)} ◈</b><div class="spacer"></div>
        <button class="btn primary" data-act="battle-do" ${ui.battleCases.length?'':'disabled'}>Начать бой ⚔</button></div>
      </div>
      <div class="card"><div class="section-title">История баттлов</div>
        ${st.battleHistory.length?st.battleHistory.slice(0,10).map(h=>`<div class="feed-row"><span class="small muted">${C().timeAgo(h.at)}</span><span class="feed-name">${C().esc(h.names.join(' vs '))}</span><b class="${h.won?'green':'red'}">${h.won?'ПОБЕДА':'ПОРАЖЕНИЕ'}</b></div>`).join(''):'<div class="empty small">Баттлов пока нет</div>'}
        <div class="divider"></div><div class="grid g2">${tile('Побед',st.stats.battleWins,'','green')}${tile('Всего баттлов',st.stats.battles,'')}</div>
      </div>
    </div>`;
}

/* ---------------- ДЖЕКПОТ ---------------- */
function jackpot() {
  const st=S();
  const selected=st.inventory.filter(i=>ui.jpSelected.indexOf(i.uid)>=0);
  const myVal=selected.reduce((a,i)=>a+CS.State.itemValue(i),0);
  const pot=myVal*(1+ui.jpBots*0.85);
  return head('Джекпот','Внесите предметы в общий банк. Шанс победы пропорционален вашему вкладу.',
    '<button class="btn" data-page="jackpot">История</button>')+
    `<div class="grid g2">
      <div class="card"><div class="section-title">Ваш вклад (${selected.length})</div>
        <div style="max-height:330px;overflow:auto" class="grid g4">${st.inventory.length?st.inventory.slice(0,60).map(i=>skinCard(i,{act:'jp-toggle',selected:ui.jpSelected.indexOf(i.uid)>=0,badge:ui.jpSelected.indexOf(i.uid)>=0?'✔':'',badgeCls:'orange'})).join(''):'<div class="empty small">Инвентарь пуст</div>'}</div>
        <div class="divider"></div><div class="row"><span class="small muted">Ботов:</span>
          <div class="seg">${[1,2,3,4,5].map(n=>`<button data-act="jp-bots" data-v="${n}" class="${ui.jpBots===n?'on':''}">${n}</button>`).join('')}</div></div>
        <button class="btn primary block" style="margin-top:12px" data-act="jp-do" ${selected.length?'':'disabled'}>Войти в джекпот</button>
      </div>
      <div class="card"><div class="section-title">Информация о банке</div>
        <div class="jackpot-arena" style="width:min(300px,80vw)"><div class="jackpot-needle">▼</div><div class="jackpot-circle" style="display:grid;place-items:center;font-size:46px">◈</div></div>
        <div class="grid g3" style="margin-top:14px">${tile('Ваш вклад',C().fmt(myVal)+' ◈','','gold')}${tile('Примерный банк',C().fmt(pot)+' ◈','')}${tile('Ваш шанс',myVal?Math.round(myVal/pot*100)+'%':'0%','','green')}</div>
        <div class="divider"></div><div class="section-title">История розыгрышей</div>
        ${st.jackpotHistory.length?st.jackpotHistory.slice(0,8).map(h=>`<div class="feed-row"><span class="small muted">${C().timeAgo(h.at)}</span><span class="feed-name">Банк ${C().fmt(h.total)} ◈ · ${C().esc(h.winner)}</span><b class="${h.win?'green':'red'}">${h.win?'ВЫИГРЫШ':'ПОТЕРЯ'}</b></div>`).join(''):'<div class="small dim">Розыгрышей пока нет</div>'}
      </div>
    </div>`;
}

/* ---------------- КОЛЕСО ---------------- */
function wheel() {
  const st=S();
  const conic=CS.WHEEL_PRIZES.map((p,i)=>p.color+' '+(i*360/CS.WHEEL_PRIZES.length)+'deg '+((i+1)*360/CS.WHEEL_PRIZES.length)+'deg').join(',');
  return head('Колесо удачи','Бесплатные вращения и призы за виртуальные монеты.',
    '<button class="btn primary" data-act="wheel-spin">Крутить '+(st.freeSpins?'· бесплатно':'· 300 ◈')+'</button>')+
    `<div class="grid g2" style="grid-template-columns:.9fr 1.1fr">
      <div class="card" style="text-align:center"><div class="section-title">Колесо</div>
        <div class="jackpot-arena"><div class="wheel-pointer">▼</div><div class="wheel-disc" style="background:conic-gradient(${conic})"></div></div>
      </div>
      <div class="card"><div class="section-title">Призы и шансы</div>
        <table class="tbl"><thead><tr><th>Приз</th><th class="num">Шанс</th></tr></thead><tbody>${CS.WHEEL_PRIZES.map(p=>`<tr><td><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${p.color};margin-right:8px"></span>${C().esc(p.name)}</td><td class="num">${(p.weight/CS.WHEEL_PRIZES.reduce((a,x)=>a+x.weight,0)*100).toFixed(1)}%</td></tr>`).join('')}</tbody></table>
        <div class="divider"></div><div class="grid g3">${tile('Бесплатных',st.freeSpins||0,'вращений','gold')}${tile('Вращений',st.stats.wheelSpins,'всего')}${tile('Лучший приз','6 000 ◈','джекпот','green')}</div>
      </div>
    </div>`;
}

/* ---------------- СЕКРЕТНЫЙ КЕЙС ---------------- */
function secret() {
  const st=S();
  return head('✦ Секретный кейс','Особый кейс с повышенным шансом редких предметов. Только за виртуальные монеты.',
    '<button class="btn primary" data-act="secret-open">Открыть за 1 500 ◈</button>')+
    `<div class="grid g2" style="grid-template-columns:.8fr 1.2fr">
      <div class="card" style="text-align:center;background:radial-gradient(ellipse at 50% 30%,rgba(168,85,247,.2),var(--panel))">
        <div style="width:220px;margin:0 auto">${CS.Art.caseSvg(CS.CASE_MAP.secret)}</div>
        <h2 style="margin:10px 0">✦ Секретный</h2><p class="small muted">Шанс ножа/перчаток ~12%, Тайного ~43%, Засекреченного ~30%.</p>
        <div style="font-size:26px;font-weight:900;color:var(--gold)">1 500 ◈</div>
      </div>
      <div class="card"><div class="section-title">Шансы</div>
        <table class="tbl"><tbody>
        <tr><td><span class="rarity-tag r-extra"><i></i>Ножи / Перчатки</span></td><td class="num">~12%</td></tr>
        <tr><td><span class="rarity-tag r-covert"><i></i>Тайное</span></td><td class="num">~43%</td></tr>
        <tr><td><span class="rarity-tag r-classified"><i></i>Засекреченное</span></td><td class="num">~30%</td></tr>
        <tr><td><span class="rarity-tag r-restricted"><i></i>Запрещённое и ниже</span></td><td class="num">~15%</td></tr>
        </tbody></table>
        <div class="divider"></div><div class="grid g3">${tile('Баланс',C().fmt(st.coins)+' ◈','')}${tile('Ключей',st.keys||0,'')}${tile('Открыто',st.stats.opened,'')}</div>
      </div>
    </div>`;
}

/* ---------------- ЕЖЕДНЕВНЫЕ ---------------- */
function daily() {
  const st=S();
  const claimed=st.daily.last===CS.State.today();
  const streak=st.daily.streak||0;
  return head('Ежедневные награды','Заходите каждый день, чтобы получать бонусы и увеличивать серию.',
    '<button class="btn primary" data-act="daily-claim" '+(claimed?'disabled':'')+'>'+(claimed?'Уже получено':'Забрать награду')+'</button>')+
    `<div class="grid g3" style="margin-bottom:16px">${tile('Серия',streak+' дн.','','orange')}${tile('Награда дня',C().fmt(CS.DAILY_REWARDS[Math.min(streak,6)])+' ◈','','gold')}${tile('Заданий выполнено',st.stats.missionsDone,'')}</div>
    <div class="card"><div class="section-title">Награды за посещения</div>
      <div class="grid g4">${CS.DAILY_REWARDS.map((v,i)=>`<div class="stat-tile" style="${i<streak?'border-color:var(--orange)':''}"><div class="k">День ${i+1}</div><div class="v">${C().fmt(v)} ◈</div><div class="sub">${i<streak?'✅ получено':i===streak?'сегодня':'вперёд'}</div></div>`).join('')}</div>
    </div>
    <div class="card" style="margin-top:16px"><div class="section-title">Промокоды (демонстрация)</div>
      <div class="promo-row"><input type="text" id="promoInput" placeholder="Введите промокод" maxlength="24"><button class="btn primary" data-act="promo-apply">Применить</button></div>
      <div class="small dim" style="margin-top:8px">Доступные для примера: SIM2026, FREELUCK, CASEKING, NEONDROP, WHEELSPIN. Каждый можно использовать один раз.</div>
      ${st.promosUsed.length?'<div class="small muted" style="margin-top:8px">Использовано: '+st.promosUsed.map(C().esc).join(', ')+'</div>':''}
    </div>`;
}

/* ---------------- МИССИИ ---------------- */
function missions() {
  const st=S();
  return head('Миссии','Задания обновляются каждый день. Выполняйте их за дополнительные монеты и XP.',
    '<button class="btn" data-act="mission-refresh">Обновить список</button>')+
    `<div class="grid g2">${(st.missions.list||[]).map(m=>{
      const t=CS.MISSION_TEMPLATES.find(x=>x.id===m.id)||{name:'Задание',target:1,reward:0,xp:0,icon:'✓'};
      const pct=Math.min(100,Math.round(m.progress/t.target*100));
      return `<div class="mission ${m.claimed?'done':''}"><div class="top"><span>${t.icon||'✓'} ${C().esc(t.name)}</span><span class="reward">+${C().fmt(t.reward)} ◈ · +${t.xp} XP</span></div>
        <div class="progress" style="margin:10px 0"><i style="width:${pct}%"></i></div>
        <div class="row"><span class="small muted">${m.progress} / ${t.target}</span><div class="spacer"></div>
        <button class="btn sm ${m.done&&!m.claimed?'primary':''}" data-act="mission-claim" data-id="${m.id}" ${!m.done||m.claimed?'disabled':''}>${m.claimed?'Получено':m.done?'Забрать':'В процессе'}</button></div></div>`;
    }).join('')}</div>
    <div class="card" style="margin-top:16px"><div class="section-title">Как выполнять</div><div class="small muted">Открывайте кейсы, продавайте скины, делайте апгрейды, контракты, баттлы и крутите колесо — прогресс обновляется автоматически.</div></div>`;
}

/* ---------------- КОЛЛЕКЦИИ ---------------- */
function collections() {
  const st=S();
  return head('Коллекции','Собирайте скины из тематических наборов и получайте награды за полный комплект.')+
    '<div class="grid g3">'+CS.COLLECTIONS.map(c=>{
      const skins=CS.SKINS.filter(s=>s.tags.indexOf(c.id)>=0);
      const have=st.collections[c.id]||[];
      const done=!!st.collections[c.id+'_done'];
      const pct=skins.length?Math.min(100,Math.round(have.length/skins.length*100)):0;
      return `<div class="coll" style="${done?'border-color:rgba(255,197,66,.5)':''}"><div class="row"><span class="dot on" style="background:${c.color}"></span><div class="nm">${C().esc(c.name)}</div><div class="spacer"></div><div class="chip ${done?'orange':''}">${done?'Завершена':have.length+'/'+skins.length}</div></div>
        <div class="small muted">${C().esc(c.desc)}</div>
        <div class="progress"><i style="width:${pct}%;background:${c.color}"></i></div>
        <div class="dots">${skins.map(s=>`<span class="dot ${have.indexOf(s.id)>=0?'on':''}" title="${C().esc(s.name)}"></span>`).join('')}</div>
        <div class="row"><span class="small gold">Награда: ${C().fmt(c.reward)} ◈</span><div class="spacer"></div><span class="small ${done?'green':'dim'}">${done?'✅ получена':'собирайте'}</span></div></div>`;
    }).join('')+'</div>';
}

/* ---------------- ДОСТИЖЕНИЯ ---------------- */
function achievements() {
  const st=S();
  return head('Достижения','Награды за прогресс в симуляторе.')+
    `<div class="grid g3">${CS.ACHIEVEMENTS.map(a=>{
      const done=st.achievements.indexOf(a.id)>=0;
      return `<div class="ach ${done?'done':''}"><div class="ic">${a.icon}</div><div><div class="nm">${C().esc(a.name)}</div><div class="ds">${C().esc(a.desc)}</div><div class="small gold" style="margin-top:4px">${a.reward?'+'+C().fmt(a.reward)+' ◈':'+150 XP'}</div></div><div class="spacer"></div><div style="font-size:18px">${done?'✅':'🔒'}</div></div>`;
    }).join('')}</div>
    <div class="card" style="margin-top:16px"><div class="section-title">Прогресс</div><div class="small muted">Получено ${st.achievements.length} из ${CS.ACHIEVEMENTS.length} достижений</div>
      <div class="progress" style="margin-top:8px"><i style="width:${Math.round(st.achievements.length/CS.ACHIEVEMENTS.length*100)}%"></i></div></div>`;
}

/* ---------------- СТАТИСТИКА ---------------- */
function stats() {
  const st=S(), s=st.stats;
  return head('Статистика','Подробные данные по вашей игре и экономике.')+
    `<div class="grid g4">
      ${tile('Открыто кейсов',s.opened,'','orange')}${tile('Потрачено',C().fmt(s.spent)+' ◈','')}
      ${tile('Заработано',C().fmt(s.earned)+' ◈','','green')}${tile('Баланс',C().fmt(st.coins)+' ◈','','gold')}
      ${tile('Лучший дроп',C().fmt(s.bestDrop)+' ◈','','gold')}${tile('Ножи',s.knives,'')}
      ${tile('Перчатки',s.gloves,'')}${tile('Тайные предметы',s.coverts,'')}
      ${tile('Продано',s.sold,'')}${tile('Апгрейдов',s.upgradeWins+'/'+s.upgrades,'успех/всего')}
      ${tile('Контрактов',s.tradeups,'')}${tile('Баттлы',s.battleWins+'/'+s.battles,'победы/всего')}
      ${tile('Джекпоты',s.jackpotWins+'/'+s.jackpots,'','green')}${tile('Вращений',s.wheelSpins,'')}
      ${tile('Индекс удачи',CS.State.totalLuck()+'%','','orange')}${tile('Стоимость инв.',C().fmt(CS.State.inventoryValue())+' ◈','')}
    </div>
    <div class="grid g2" style="margin-top:16px">
      <div class="card"><div class="section-title">Экономика</div>
        <table class="tbl"><tbody><tr><td>Начальный баланс</td><td class="num">10 000 ◈</td></tr>
        <tr><td>Потрачено всего</td><td class="num red">-${C().fmt(s.spent)} ◈</td></tr>
        <tr><td>Получено всего</td><td class="num green">+${C().fmt(s.earned)} ◈</td></tr>
        <tr><td>Текущий баланс</td><td class="num gold">${C().fmt(st.coins)} ◈</td></tr>
        <tr><td>Стоимость инвентаря</td><td class="num">${C().fmt(CS.State.inventoryValue())} ◈</td></tr>
        <tr><td>Чистый результат</td><td class="num ${st.coins+CS.State.inventoryValue()>=10000?'green':'red'}">${st.coins+CS.State.inventoryValue()-10000>=0?'+':''}${C().fmt(st.coins+CS.State.inventoryValue()-10000)} ◈</td></tr></tbody></table>
      </div>
      <div class="card"><div class="section-title">Последние операции</div>
        <div style="max-height:260px;overflow:auto">${st.transactions.slice(0,20).map(t=>`<div class="feed-row"><span class="small muted">${C().timeAgo(t.at)}</span><span class="feed-name">${C().esc(t.desc)}</span><b class="${t.type==='income'?'green':'red'}">${t.type==='income'?'+':'-'}${C().fmt(t.amount)} ◈</b></div>`).join('')||'<div class="small dim">Операций нет</div>'}</div>
      </div>
    </div>`;
}

/* ---------------- РЕКОРДЫ ---------------- */
function leaderboard() {
  const list=CS.State.leaderboard();
  return head('Таблица рекордов','Ваш рейтинг среди ботов по уровню, опыту и стоимости имущества.')+
    `<div class="card"><table class="tbl"><thead><tr><th>#</th><th>Игрок</th><th class="num">Уровень</th><th class="num">XP</th><th class="num">Имущество</th><th class="num">Очки</th></tr></thead><tbody>
    ${list.map((p,i)=>`<tr ${p.me?'style="background:rgba(255,122,24,.07)"':''}><td>${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</td>
      <td><span class="chip" style="margin-right:8px">${p.avatar}</span><b>${C().esc(p.name)}</b>${p.me?' <span class="chip orange">ВЫ</span>':''}</td>
      <td class="num">${p.level}</td><td class="num">${C().fmt(p.xp)}</td><td class="num">${C().fmt(p.value)} ◈</td>
      <td class="num gold"><b>${C().fmt(Math.round(p.level*25000+p.xp+p.value/3))}</b></td></tr>`).join('')}
    </tbody></table></div>`;
}

/* ---------------- ГАЛЕРЕЯ ---------------- */
function gallery() {
  let list=CS.SKINS.slice();
  if(ui.galleryCat!=='all') list=list.filter(s=>s.cat===ui.galleryCat);
  if(ui.gallerySearch) list=list.filter(s=>s.name.toLowerCase().indexOf(ui.gallerySearch.toLowerCase())>=0);
  const cats=[['all','Все'],['rifle','Винтовки'],['pistol','Пистолеты'],['sniper','Снайперки'],['smg','ПП'],['shotgun','Дробовики'],['knife','Ножи'],['glove','Перчатки']];
  return head('Галерея скинов','Все скины симулятора — с ценами, редкостями и изображениями.',
    '<span class="chip">'+CS.SKINS.length+' скинов</span>')+
    `<div class="card" style="margin-bottom:14px"><div class="row"><div class="seg">${cats.map(x=>`<button data-act="gallery-cat" data-v="${x[0]}" class="${ui.galleryCat===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>
      <input type="text" id="gallerySearch" placeholder="Поиск скина..." value="${C().esc(ui.gallerySearch)}" style="max-width:240px"></div></div>
    <div class="grid g5">${list.map(s=>skinCard(skinAsItem(s),{act:'gallery-detail',badge:(S().favoriteSkins||[]).indexOf(s.id)>=0?'★':''})).join('')}</div>`;
}

/* ---------------- ЛЕНТА ДРОПОВ ---------------- */
function drops() {
  const st=S();
  return head('Лента выпадений','Последние 40 предметов, полученных в симуляторе.')+
    `<div class="card"><table class="tbl"><thead><tr><th>Предмет</th><th>Редкость</th><th class="num">Цена</th><th>Источник</th><th>Время</th></tr></thead><tbody>
    ${st.drops.map(d=>`<tr><td><div class="row"><span class="mini-art">${CS.Art.skinSvg({cat:d.cat,weapon:'',colors:d.colors,phase:d.phase})}</span><b>${C().esc(d.name)}</b>${d.statTrak?'<span class="chip orange">ST</span>':''}${d.phase?'<span class="small muted">'+C().esc(d.phase)+'</span>':''}</div></td>
      <td><span class="rarity-tag ${C().rarityClass(d.rarity)}"><i></i>${C().rarityName(d.rarity)}</span></td>
      <td class="num gold">${C().fmt(d.price)} ◈</td><td class="small muted">${C().esc(d.source||'')}</td><td class="small muted">${C().timeAgo(d.at)}</td></tr>`).join('')||'<tr><td colspan="5" class="center muted">Выпадений пока нет</td></tr>'}
    </tbody></table></div>`;
}

/* ---------------- СРАВНЕНИЕ ---------------- */
function compare() {
  const st=S();
  const slots=ui.compare.map(u=>st.inventory.find(i=>i.uid===u));
  const card=(item,slot)=>item?`<div class="cmp-col">${skinCard(item,{act:'compare-pick',badge:'Слот '+(slot+1),badgeCls:'orange'})}
      <div class="kv"><span>Редкость</span><b class="${C().rarityClass(item.rarity)}">${C().rarityName(item.rarity)}</b></div>
      <div class="kv"><span>Цена</span><b class="gold">${C().fmt(item.price)} ◈</b></div>
      <div class="kv"><span>Float</span><b>${item.float.toFixed(4)}</b></div>
      <div class="kv"><span>Seed</span><b>${item.seed}</b></div>
      <div class="kv"><span>StatTrak</span><b>${item.statTrak?'Да':'Нет'}</b></div>
      <div class="kv"><span>Фаза</span><b>${C().esc(item.phase||'—')}</b></div>
    </div>`:`<div class="cmp-col empty"><div class="big">⚖</div>Выберите предмет<br><button class="btn sm primary" style="margin-top:10px" data-act="compare-pick" data-slot="${slot}">Выбрать</button></div>`;
  let verdict='';
  if(slots[0]&&slots[1]) {
    const d=CS.State.itemValue(slots[0])-CS.State.itemValue(slots[1]);
    verdict=`<div class="winner-banner" style="margin-top:14px">${d===0?'Предметы равны по цене':(d>0?'Предмет 1 дороже на '+C().fmt(d)+' ◈':'Предмет 2 дороже на '+C().fmt(-d)+' ◈')}</div>`;
  }
  return head('Сравнение предметов','Сравните два скина по цене, износу и характеристикам.')+
    `<div class="row" style="align-items:stretch">${card(slots[0],0)}<div class="cmp-vs">VS</div>${card(slots[1],1)}</div>${verdict}
    <div class="card" style="margin-top:16px"><div class="section-title">Быстрый выбор из инвентаря</div>
      <div style="max-height:280px;overflow:auto" class="grid g5">${st.inventory.map(i=>skinCard(i,{act:'compare-set',badge:'Сравнить'})).join('')||'<div class="small muted">Инвентарь пуст</div>'}</div></div>`;
}

/* ---------------- ПРОФИЛЬ ---------------- */
function profile() {
  const st=S(), s=st.stats;
  const lp=CS.State.levelProgress();
  return head('Профиль игрока','Ваш аккаунт, уровень и достижения.')+
    `<div class="grid g2" style="grid-template-columns:.7fr 1.3fr">
      <div class="card" style="text-align:center"><div class="avatar-btn" style="width:78px;height:78px;font-size:30px;margin:6px auto 12px">P</div>
        <h2 style="margin:0">Игрок</h2><div class="small muted">CS2 Case Simulator</div>
        <div class="chip orange" style="margin:10px 0">Уровень ${st.level}</div>
        <div class="progress"><i style="width:${lp}%"></i></div>
        <div class="small muted" style="margin-top:6px">${st.xp} XP · до следующего уровня ${C().fmt(CS.State.xpForLevel(st.level+1)-st.xp)} XP</div>
        <div class="divider"></div><div class="small muted">Аккаунт создан ${new Date(st.createdAt).toLocaleDateString('ru-RU')}</div>
      </div>
      <div class="card"><div class="section-title">Статистика профиля</div>
        <div class="grid g3">${tile('Открыто кейсов',s.opened,'')}${tile('Самый дорогой дроп',C().fmt(s.bestDrop)+' ◈','','gold')}${tile('Инвентарь',st.inventory.length,'предметов')}
        ${tile('Ножи',s.knives,'')}${tile('Перчатки',s.gloves,'')}${tile('Достижения',st.achievements.length+'/'+CS.ACHIEVEMENTS.length,'','orange')}</div>
        <div class="divider"></div><div class="section-title">Последние достижения</div>
        <div class="row">${st.achievements.slice(-6).map(id=>{const a=CS.ACHIEVEMENTS.find(x=>x.id===id);return a?`<span class="chip orange">${a.icon} ${C().esc(a.name)}</span>`:''}).join('')||'<span class="small muted">Пока нет</span>'}</div>
      </div>
    </div>`;
}

/* ---------------- НАСТРОЙКИ ---------------- */
function settings() {
  const st=S(), s=st.settings;
  return head('Настройки','Звук, анимации и данные сохранения.')+
    `<div class="grid g2">
      <div class="card"><div class="section-title">Игра</div>
        <div class="kv"><span>Звуковые эффекты</span><button class="btn sm ${s.sound?'primary':''}" data-act="set-toggle" data-key="sound">${s.sound?'Включены':'Выключены'}</button></div>
        <div class="kv"><span>Скорость анимаций</span><span class="seg"><button data-act="set-anim" data-v="normal" class="${s.anim==='normal'?'on':''}">Обычная</button><button data-act="set-anim" data-v="fast" class="${s.anim==='fast'?'on':''}">Быстрая</button><button data-act="set-anim" data-v="instant" class="${s.anim==='instant'?'on':''}">Мгновенная</button></span></div>
        <div class="kv"><span>Быстрое открытие по умолчанию</span><button class="btn sm ${s.fastOpen?'primary':''}" data-act="set-toggle" data-key="fastOpen">${s.fastOpen?'Да':'Нет'}</button></div>
        <div class="kv"><span>Автопродажа обычных предметов</span><button class="btn sm ${s.autoSellCommon?'primary':''}" data-act="set-toggle" data-key="autoSellCommon">${s.autoSellCommon?'Да':'Нет'}</button></div>
      </div>
      <div class="card"><div class="section-title">Данные</div>
        <p class="small muted">Весь прогресс хранится в LocalStorage вашего браузера. Вы можете сбросить его и начать заново.</p>
        <div class="kv"><span>Размер сохранения</span><b>${Math.round((localStorage.getItem(CS.State.KEY)||'').length/1024)} КБ</b></div>
        <div class="kv"><span>Ключ хранения</span><b class="small">${CS.State.KEY}</b></div>
        <button class="btn danger" style="margin-top:14px" data-act="reset-data">Сбросить прогресс</button>
        <button class="btn" style="margin-top:14px" data-act="export-data">Экспорт сохранения</button>
      </div>
    </div>`;
}

/* ---------------- МОДАЛКИ ---------------- */
function itemDetail(uid) {
  const st=S();
  const item=st.inventory.find(i=>i.uid===uid);
  if(!item) { C().toast('✖','Предмет не найден','','err');return; }
  const fav=(st.favoriteSkins||[]).indexOf(item.skinId)>=0;
  const body=`<div class="item-detail"><div class="detail-art">${CS.Art.itemSvg(item)}</div>
    <div><h3 class="detail-big-name">${C().esc(item.name)}</h3><div class="detail-weapon">${C().esc(item.weapon)} · ${C().rarityName(item.rarity)}${item.phase?' · '+C().esc(item.phase):''}</div>
      <div class="kv"><span>Рыночная цена</span><b class="gold">${C().fmt(item.price)} ◈</b></div>
      <div class="kv"><span>Float (износ)</span><b>${item.float.toFixed(6)}</b></div>
      <div class="float-bar"><i style="left:${Math.min(99,item.float*96)}%"></i></div><div class="float-labels"><span>Factory New</span><span>Minimal Wear</span><span>Field Tested</span><span>Well Worn</span><span>Battle Scarred</span></div>
      <div class="kv"><span>Seed</span><b>${item.seed}</b></div>
      <div class="kv"><span>StatTrak™</span><b>${item.statTrak?'Да':'Нет'}</b></div>
      <div class="kv"><span>Источник</span><b>${C().esc(item.source||'—')}</b></div>
      <div class="kv"><span>Получен</span><b>${new Date(item.acquired).toLocaleString('ru-RU')}</b></div>
    </div></div>`;
  C().modal('Информация о предмете', body,
    `<button class="btn" data-act="fav-skin" data-id="${item.skinId}">${fav?'★ Убрать из избранного':'☆ В избранное'}</button>
     <button class="btn" data-act="compare-add" data-uid="${item.uid}">⚖ Сравнить</button>
     <button class="btn danger" data-act="sell-one" data-uid="${item.uid}">Продать за ${C().fmt(item.price)} ◈</button>
     <button class="btn primary" data-act="close-modal">Закрыть</button>`);
}
function invHistory() {
  const st=S();
  C().modal('История предметов','<div style="max-height:420px;overflow:auto"><table class="tbl"><thead><tr><th>Предмет</th><th>Источник</th><th class="num">Цена</th><th>Время</th></tr></thead><tbody>'+
    st.history.slice(0,80).map(h=>`<tr><td><span class="rarity-tag ${C().rarityClass(h.rarity)}"><i></i></span> ${C().esc(h.name)}</td><td class="small muted">${C().esc(h.source)}</td><td class="num gold">${C().fmt(h.price)} ◈</td><td class="small muted">${C().timeAgo(h.at)}</td></tr>`).join('')+
    '</tbody></table></div>','<button class="btn primary" data-act="close-modal">Закрыть</button>',{wide:true});
}
function chooseCompare(slot) {
  const st=S();
  C().modal('Выберите предмет для сравнения','<div style="max-height:420px;overflow:auto" class="grid g5">'+
    st.inventory.map(i=>skinCard(i,{act:'compare-set',badge:'Слот '+(slot+1),badgeCls:'orange'})).join('')+'</div>',
    '<button class="btn primary" data-act="close-modal">Отмена</button>',{wide:true});
  /* подменяем data-slot у карточек */
  document.querySelectorAll('#modalRoot .skin-card').forEach(el=>el.setAttribute('data-slot',slot));
}
function promoModal() {
  C().modal('Промокод','<p class="small muted">Введите демонстрационный промокод. Реальных платежей нет.</p><div class="promo-row"><input type="text" id="promoModalInput" placeholder="Например SIM2026"><button class="btn primary" data-act="promo-apply-modal">Применить</button></div>','<button class="btn" data-act="close-modal">Закрыть</button>');
}

CS.Pages = {
  ui, head, tile, caseCard, skinCard, skinAsItem,
  home, cases, inventory, shop, upgrade, tradeup, battle, jackpot, wheel, secret,
  daily, missions, collections, achievements, stats, leaderboard, gallery, drops, compare, profile, settings,
  itemDetail, invHistory, chooseCompare, promoModal
};
})(window);
