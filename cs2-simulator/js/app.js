/* =========================================================
   APP — роутинг, события, инициализация
   ========================================================= */
(function (global) {
'use strict';
const CS = global.CS;
const C = () => CS.Core, S = () => CS.State.s, ui = CS.ui, P = CS.Pages, M = CS.Mech;
let current = 'home';

const PAGES = {
  home:      { fn:P.home,      title:'Обзор',            sub:'Добро пожаловать в симулятор' },
  cases:     { fn:P.cases,     title:'Кейсы',            sub:'Выберите кейс и откройте его' },
  inventory: { fn:P.inventory, title:'Инвентарь',        sub:'Ваши скины и предметы' },
  shop:      { fn:P.shop,      title:'Магазин',          sub:'Кейсы, ключи и скины' },
  upgrade:   { fn:P.upgrade,   title:'Апгрейд скинов',   sub:'Риск и награда' },
  tradeup:   { fn:P.tradeup,   title:'Контракты обмена', sub:' Trade Up Contracts' },
  battle:    { fn:P.battle,    title:'Case Battle',      sub:'Сражение за стоимость дропов' },
  jackpot:   { fn:P.jackpot,   title:'Джекпот',          sub:'Общий банк и случайный победитель' },
  wheel:     { fn:P.wheel,     title:'Колесо удачи',     sub:'Бесплатные вращения и призы' },
  secret:    { fn:P.secret,    title:'Секретный кейс',   sub:'Максимальные шансы на редкое' },
  daily:     { fn:P.daily,     title:'Ежедневные награды', sub:'Бонусы и промокоды' },
  missions:  { fn:P.missions,  title:'Миссии',           sub:'Задания на каждый день' },
  collections:{ fn:P.collections,title:'Коллекции',      sub:'Собирайте и получайте награды' },
  achievements:{fn:P.achievements,title:'Достижения',    sub:'Ваши победы и успехи' },
  stats:     { fn:P.stats,     title:'Статистика',       sub:'Экономика и прогресс' },
  leaderboard:{fn:P.leaderboard,title:'Таблица рекордов',sub:'Вы против ботов' },
  gallery:   { fn:P.gallery,   title:'Галерея скинов',   sub:'Все предметы симулятора' },
  drops:     { fn:P.drops,     title:'Лента дропов',     sub:'Последние выпадения' },
  compare:   { fn:P.compare,   title:'Сравнение',        sub:'Сравните два предмета' },
  profile:   { fn:P.profile,   title:'Профиль',          sub:'Ваш аккаунт' },
  settings:  { fn:P.settings,  title:'Настройки',        sub:'Звук, анимации, данные' }
};

function go(page) {
  if (!PAGES[page]) page='home';
  current=page;
  document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active', el.dataset.page===page));
  const p=PAGES[page];
  document.getElementById('pageTitle').textContent=p.title;
  document.getElementById('pageSubtitle').textContent=p.sub;
  const content=document.getElementById('content');
  content.innerHTML=p.fn();
  content.scrollTop=0;
  if (global.innerWidth<=980) document.getElementById('sidebar').classList.remove('open');
  document.querySelector('.sidebar-overlay').classList.remove('on');
  updateTop();
  C().Sound.click();
  global.location.hash=page;
}
function refresh() {
  const content=document.getElementById('content');
  if (content) content.innerHTML=PAGES[current].fn();
  updateTop();
}
function updateTop() {
  const st=S();
  document.getElementById('topCoins').textContent=C().fmt(st.coins);
  document.getElementById('topLevel').textContent=st.level;
  document.getElementById('topLevelBar').style.width=CS.State.levelProgress()+'%';
  document.getElementById('navInvCount').textContent=st.inventory.length;
  const nc=document.getElementById('navCasesCount'); if(nc) nc.textContent=CS.CASES.length;
  const av=document.getElementById('topAvatar'); if(av) av.textContent='L'+st.level;
}

/* ---------------- события ---------------- */
function onClick(e) {
  const pageEl=e.target.closest('[data-page]');
  const el=e.target.closest('[data-act]');
  if (pageEl && (!el || el===pageEl || pageEl.contains(el)===false)) { go(pageEl.dataset.page); return; }
  if (!el) return;
  const act=el.dataset.act, id=el.dataset.id, v=el.dataset.v, uid=el.dataset.uid;
  const st=S();
  C().Sound.click();

  switch(act) {
    /* общие */
    case 'toggle-sidebar':
      document.getElementById('sidebar').classList.toggle('open');
      document.querySelector('.sidebar-overlay').classList.toggle('on');
      break;
    case 'close-modal': C().closeModal(); break;

    /* кейсы */
    case 'case-info': M.showCaseContents(id); break;
    case 'case-fav': {
      const f=st.favoriteCases||[];
      const i=f.indexOf(id);
      if(i>=0) f.splice(i,1); else f.push(id);
      CS.State.save();
      C().toast(i>=0?'☆':'★', i>=0?'Кейс убран из избранного':'Кейс добавлен в избранное');
      refresh(); break;
    }
    case 'open-single': M.openCases(id, ui.openCount); break;
    case 'open-count': ui.openCount=+v; refresh(); break;
    case 'toggle-usekey': ui.useKey=!ui.useKey; refresh(); break;
    case 'case-filter': ui.caseFilter=v; refresh(); break;
    case 'open-selected': {
      let list=CS.CASES.slice();
      if(ui.caseFilter==='fav') list=list.filter(c=>(st.favoriteCases||[]).indexOf(c.id)>=0);
      if(ui.caseFilter==='cheap') list=list.filter(c=>c.price<=600);
      if(ui.caseFilter==='epic') list=list.filter(c=>c.price>=750);
      if(ui.caseSearch) list=list.filter(c=>c.name.toLowerCase().indexOf(ui.caseSearch.toLowerCase())>=0);
      if(list.length) M.openCases(list[0].id, ui.openCount); else C().toast('✖','Нет кейсов','Измените фильтр','err');
      break;
    }
    case 'repeat-open': M.repeatOpen(); break;
    case 'close-open': M.closeOpening(); refresh(); break;
    case 'open-case-again': M.openCaseAgain(); break;

    /* инвентарь */
    case 'inv-toggle': {
      const i=ui.invSelected.indexOf(uid);
      if(i>=0) ui.invSelected.splice(i,1); else ui.invSelected.push(uid);
      refresh(); break;
    }
    case 'inv-select-all': {
      let list=st.inventory.slice();
      if(ui.invRarity!=='all') list=list.filter(i=>i.rarity===ui.invRarity);
      if(ui.invWeapon!=='all') list=list.filter(i=>i.cat===ui.invWeapon);
      ui.invSelected=list.map(i=>i.uid); refresh(); break;
    }
    case 'inv-clear': ui.invSelected=[]; refresh(); break;
    case 'inv-sell': {
      const n=ui.invSelected.length;
      C().confirmModal('Продажа предметов','Продать '+n+' выбранных предметов? Это действие необратимо.',()=>{ if(M.sellItems(ui.invSelected)) ui.invSelected=[]; },'Продать');
      break;
    }
    case 'inv-sell-common': M.sellAllCommon(); break;
    case 'item-detail': P.itemDetail(uid); break;
    case 'inv-fav-toggle': ui.invFavOnly=!ui.invFavOnly; refresh(); break;
    case 'inv-history': P.invHistory(); break;
    case 'inv-compare': go('compare'); break;
    case 'fav-skin': {
      const f=st.favoriteSkins||[];
      const i=f.indexOf(id);
      if(i>=0){f.splice(i,1);C().toast('☆','Убрано из избранного');}
      else{f.push(id);C().toast('★','Добавлено в избранное');}
      CS.State.save(); C().closeModal(); refresh(); break;
    }
    case 'sell-one': C().closeModal(); C().confirmModal('Продажа предмета','Продать этот предмет за виртуальные монеты?',()=>M.sellItems([uid]),'Продать'); break;
    case 'sell-all-common': M.sellAllCommon(); break;

    /* апгрейд */
    case 'up-pick-source': ui.upSource=uid; refresh(); break;
    case 'up-do': {
      const target=document.getElementById('upTarget').value;
      const price=+document.getElementById('upPrice').value;
      if(!ui.upSource||!target){C().toast('✖','Выберите предмет и цель','','err');break;}
      M.doUpgrade(ui.upSource,target,price);
      ui.upSource=null; break;
    }

    /* контракты */
    case 'tu-toggle': {
      const i=ui.tuSelected.indexOf(uid);
      if(i>=0) ui.tuSelected.splice(i,1);
      else if(ui.tuSelected.length<10) ui.tuSelected.push(uid);
      else C().toast('✖','Максимум 10 предметов','','err');
      refresh(); break;
    }
    case 'tu-clear': ui.tuSelected=[]; refresh(); break;
    case 'tu-do': if(M.doTradeup(ui.tuSelected)) ui.tuSelected=[]; break;

    /* битва */
    case 'battle-mode': ui.battleMode=v; refresh(); break;
    case 'battle-case': {
      const i=ui.battleCases.indexOf(id);
      if(i>=0) ui.battleCases.splice(i,1);
      else if(ui.battleCases.length<4) ui.battleCases.push(id);
      else C().toast('✖','Не больше 4 кейсов','','err');
      refresh(); break;
    }
    case 'battle-rounds': ui.battleRounds=+v; refresh(); break;
    case 'battle-do': {
      const names=ui.battleMode==='local'
        ? ['Вы'].concat(Array.from(document.querySelectorAll('[data-battle-name]')).map(x=>x.value||'Игрок'))
        : ['Вы','Бот Neo','Бот Vex'];
      M.doBattle(ui.battleCases,ui.battleRounds,names,ui.battleMode);
      break;
    }

    /* джекпот */
    case 'jp-toggle': {
      const i=ui.jpSelected.indexOf(uid);
      if(i>=0) ui.jpSelected.splice(i,1); else ui.jpSelected.push(uid);
      refresh(); break;
    }
    case 'jp-bots': ui.jpBots=+v; refresh(); break;
    case 'jp-do': if(M.doJackpot(ui.jpSelected,ui.jpBots)) ui.jpSelected=[]; break;

    /* прочее */
    case 'wheel-spin': M.spinWheel(); break;
    case 'secret-open': M.openSecretCase(); break;
    case 'daily-claim': M.claimDaily(); break;
    case 'mission-claim': M.claimMission(id); break;
    case 'mission-refresh': CS.State.rollMissions(); C().toast('✓','Миссии обновлены'); refresh(); break;
    case 'promo-open': P.promoModal(); break;
    case 'promo-apply': {
      const input=document.getElementById('promoInput');
      M.applyPromo(input?input.value:''); break;
    }
    case 'promo-apply-modal': {
      const input=document.getElementById('promoModalInput');
      if(M.applyPromo(input?input.value:'')) C().closeModal(); break;
    }

    /* магазин */
    case 'shop-tab': ui.shopTab=v; refresh(); break;
    case 'shop-buy-case': M.buyCase(id); break;
    case 'shop-buy-key': M.buyKey(); break;
    case 'shop-buy-skin': M.buySkin(id); break;
    case 'shop-buy-case-deal': {
      const c=CS.CASE_MAP[id], disc=parseFloat(el.dataset.discount||.8);
      const price=Math.round(c.price*disc);
      if(CS.State.spendCoins(price,'Покупка кейса со скидкой: '+c.name)){
        st.caseStock[id]=(st.caseStock[id]||0)+1; st.stats.casesBought++;
        CS.State.updateMissions('casesBought',1); CS.State.save();
        C().toast('📦','Кейс куплен',c.name+' · −'+Math.round((1-disc)*100)+'%','ok'); refresh();
      } else C().toast('✖','Недостаточно монет','','err');
      break;
    }

    /* галерея */
    case 'gallery-cat': ui.galleryCat=v; refresh(); break;
    case 'gallery-detail': {
      const skin=CS.SKIN_MAP[id];
      if(!skin) break;
      const it=P.skinAsItem(skin);
      C().modal(skin.name,
        '<div class="item-detail"><div class="detail-art">'+CS.Art.skinSvg(skin)+'</div><div>'+
        '<h3 class="detail-big-name">'+C().esc(skin.name)+'</h3><div class="detail-weapon">'+C().esc(skin.weapon)+'</div>'+
        '<div class="kv"><span>Редкость</span><b class="'+C().rarityClass(skin.rarity)+'">'+C().rarityName(skin.rarity)+'</b></div>'+
        '<div class="kv"><span>Базовая цена</span><b class="gold">'+C().fmt(skin.price)+' ◈</b></div>'+
        '<div class="kv"><span>Категория</span><b>'+C().esc(skin.cat)+'</b></div>'+
        '<div class="kv"><span>Коллекции</span><b>'+skin.tags.filter(t=>CS.COLLECTIONS.some(c=>c.id===t)).map(C().esc).join(', ')+'</b></div></div></div>',
        '<button class="btn" data-act="fav-skin" data-id="'+skin.id+'">'+(st.favoriteSkins.indexOf(skin.id)>=0?'★ В избранном':'☆ В избранное')+'</button>'+
        '<button class="btn primary" data-act="shop-buy-skin" data-id="'+skin.id+'">Купить за '+C().fmt(Math.round(skin.price*1.1))+' ◈</button>');
      break;
    }

    /* сравнение */
    case 'compare-pick': P.chooseCompare(+el.dataset.slot||0); break;
    case 'compare-set': {
      let slot=el.dataset.slot!=null?+el.dataset.slot:[0,1].find(s=>!ui.compare[s]);
      if(slot==null) slot=0;
      ui.compare[slot]=uid; C().closeModal(); refresh(); break;
    }
    case 'compare-add': {
      const slot=[0,1].find(s=>!ui.compare[s]);
      if(slot==null){C().toast('✖','Оба слота заняты','','err');break;}
      ui.compare[slot]=uid; C().closeModal(); go('compare'); break;
    }

    /* настройки */
    case 'set-toggle': st.settings[el.dataset.key]=!st.settings[el.dataset.key]; CS.State.save(); refresh(); break;
    case 'set-anim': st.settings.anim=v; CS.State.save(); refresh(); break;
    case 'reset-data':
      C().confirmModal('Сброс прогресса','Все скины, монеты и достижения будут удалены. Продолжить?',()=>{
        CS.State.reset(); ui.invSelected=[];ui.tuSelected=[];ui.jpSelected=[];ui.compare=[null,null]; go('home'); C().toast('✓','Прогресс сброшен','Начальный баланс: 10 000 ◈');
      },'Сбросить');
      break;
    case 'export-data': {
      const data=JSON.stringify(S(),null,2);
      const blob=new Blob([data],{type:'application/json'});
      const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
      a.download='cs2-simulator-save.json'; a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      C().toast('✓','Сохранение экспортировано','Файл cs2-simulator-save.json','ok');
      break;
    }
    default: break;
  }
}

function onChange(e) {
  const t=e.target;
  if(t.id==='invSort'){ui.invSort=t.value;refresh();}
  if(t.id==='invWeapon'){ui.invWeapon=t.value;refresh();}
  if(t.id==='invRarity'){ui.invRarity=t.value;refresh();}
  if(t.id==='upTarget'){ui.upTarget=t.value;refresh();}
  if(t.id==='upPrice'){ui.upPrice=Math.max(10,+t.value||10);}
  if(t.dataset.battleName!=null){ui.battleNames[+t.dataset.battleName]=t.value;}
}
function onInput(e) {
  const t=e.target;
  if(t.id==='caseSearch'){ui.caseSearch=t.value;const p=t.selectionStart;refresh();const n=document.getElementById('caseSearch');if(n){n.focus();n.setSelectionRange(p,p);}}
  if(t.id==='gallerySearch'){ui.gallerySearch=t.value;const p=t.selectionStart;refresh();const n=document.getElementById('gallerySearch');if(n){n.focus();n.setSelectionRange(p,p);}}
}

function init() {
  CS.State.load();
  CS.State.initDaily();
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('input', onInput);
  document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ C().closeModal(); M.closeOpening(); } });
  const hash=(global.location.hash||'').replace('#','');
  go(PAGES[hash]?hash:'home');
  /* авто-закрытие открытия по клику на фон */
  document.getElementById('openRoot').addEventListener('click',e=>{
    if(e.target.classList.contains('open-back')) M.closeOpening();
  });
}

CS.App = { go, refresh, updateTop, init, get current(){return current;} };
if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
else init();
})(window);
