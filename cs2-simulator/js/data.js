/* =========================================================
   DATA — кейсы, скины, редкости, коллекции, задания...
   Всё легко расширяется: добавь запись в массив — она появится в игре.
   ========================================================= */
(function (global) {
'use strict';

const RARITIES = {
  common:     { name:'Обычное',        color:'#b0c3d9', key:'common',     cls:'r-common' },
  industrial: { name:'Промышленное',   color:'#5e98d9', key:'industrial', cls:'r-industrial' },
  milspec:    { name:'Армейское',      color:'#4b69ff', key:'milspec',    cls:'r-milspec' },
  restricted: { name:'Запрещённое',    color:'#8847ff', key:'restricted', cls:'r-restricted' },
  classified: { name:'Засекреченное',  color:'#d32ce6', key:'classified', cls:'r-classified' },
  covert:     { name:'Тайное',         color:'#eb4b4b', key:'covert',     cls:'r-covert' },
  extra:      { name:'Ножи / Перчатки',color:'#ffb732', key:'extra',      cls:'r-extra' }
};
const RARITY_ORDER = ['common','industrial','milspec','restricted','classified','covert','extra'];

/* базовые веса выпадения (прозрачные и настраиваемые) */
const BASE_ODDS = { common:200, industrial:260, milspec:450, restricted:130, classified:34, covert:8, extra:3 };

function S(id, name, weapon, cat, rarity, price, c1, c2, tags, phase) {
  return { id, name, weapon, cat, rarity, price, colors:[c1,c2], tags:(tags||'classic').split(' '), phase:phase||null };
}

/* -------------------------- СКИНЫ -------------------------- */
const SKINS = [
  /* Обычное / промышленное — дешёвые варианты */
  S('ak-jungle','AK-47 | Джунгли','AK-47','rifle','common',280,'#3f5b36','#7f9b57','classic forest horizon'),
  S('ak-black','AK-47 | Карбон','AK-47','rifle','common',320,'#25292c','#4a5055','classic obsidian industry cyber'),
  S('m4-glacier','M4A4 | Ледник','M4A4','rifle','common',300,'#8fb7c9','#d4e6ef','classic arctic chrome'),
  S('m4-urban','M4A4 | Городской камуфляж','M4A4','rifle','common',260,'#555c62','#8a9298','classic city industry'),
  S('usp-silver','USP-S | Серебро','USP-S','pistol','common',180,'#aab3bb','#e2e8eb','classic platinum chrome'),
  S('glock-sand','Glock-18 | Песок','Glock-18','pistol','common',170,'#b39a6b','#dcc99b','classic desert'),
  S('p250-sand','P250 | Койот','P250','pistol','common',150,'#c4a471','#e6d2a5','classic desert'),
  S('mp9-sand','MP9 | Песчаная буря','MP9','smg','common',190,'#bca67c','#e0cfa5','classic desert'),
  S('nova-sand','Nova | Пустыня','Nova','shotgun','common',160,'#c0aa80','#e5d6b2','classic desert'),
  S('famas-forest','FAMAS | Камуфляж','FAMAS','rifle','common',220,'#506446','#84976f','classic forest'),
  S('galil-blue','Galil AR | Синий дух','Galil AR','rifle','industrial',540,'#315c85','#6d9dc4','classic azure horizon'),
  S('sg-granite','SG 553 | Гранит','SG 553','rifle','industrial',580,'#4d5359','#888e94','classic industry obsidian'),
  S('aug-tundra','AUG | Тундра','AUG','rifle','industrial',620,'#9aa9a1','#d2ddd3','classic arctic alpine'),
  S('deagle-urban','Desert Eagle | Урбан','Desert Eagle','pistol','industrial',690,'#39434c','#75838f','classic city'),
  S('five-seveN-amber','Five-SeveN | Янтарь','Five-SeveN','pistol','industrial',610,'#b9761d','#f0b64b','classic gold'),
  S('tec9-coral','Tec-9 | Коралл','Tec-9','pistol','industrial',560,'#a5432f','#e07657','classic volcano scarlet'),
  S('p2000-graphite','P2000 | Графит','P2000','pistol','industrial',520,'#3c4147','#717a83','classic industry'),
  S('mp7-forest','MP7 | Лесной дозор','MP7','smg','industrial',640,'#425b3b','#7e996b','classic forest'),
  S('p90-neon','P90 | Неон','P90','smg','industrial',670,'#2f8a76','#59d6b0','classic neon cyber spectrum'),
  S('ump-industrial','UMP-45 | Индустриал','UMP-45','smg','industrial',590,'#5c625f','#939b96','classic industry'),
  S('xm-flame','XM1014 | Пламя','XM1014','shotgun','industrial',650,'#9c3d22','#e87d3b','classic volcano'),
  S('mag-copper','MAG-7 | Медь','MAG-7','shotgun','industrial',570,'#9c6237','#d99c62','classic industry gold'),
  S('ssg-jade','SSG 08 | Нефрит','SSG 08','sniper','industrial',720,'#317a60','#68c49f','classic emerald'),
  S('scar-cobalt','SCAR-20 | Кобальт','SCAR-20','sniper','industrial',700,'#2a4f8a','#5f8fce','classic azure'),

  /* Армейское */
  S('ak-vandal','AK-47 | Вандал','AK-47','rifle','milspec',1450,'#1e6b8c','#63b9d6','horizon azure prism spectrum'),
  S('ak-concrete','AK-47 | Бетонные джунгли','AK-47','rifle','milspec',1280,'#4d6b4d','#93ad7b','forbidden decision rift forest'),
  S('ak-redline','AK-47 | Красная линия','AK-47','rifle','milspec',1520,'#a02e2e','#e26857','revolution scarlet phoenix'),
  S('m4-zebr','M4A4 | Зебра','M4A4','rifle','milspec',1380,'#d8d2c4','#2d3033','chrome monochrome retro'),
  S('m4-taiga','M4A4 | Тайга','M4A4','rifle','milspec',1190,'#3f6047','#86a07a','forbidden decision forest alpine'),
  S('m4-neon','M4A4 | Неоновый город','M4A4','rifle','milspec',1620,'#7630b8','#e45fd4','neon cyber glitch spectrum'),
  S('m4s-guardian','M4A1-S | Страж','M4A1-S','rifle','milspec',1490,'#4b5a6b','#92a4b5','horizon operation vanguard'),
  S('famas-pulse','FAMAS | Импульс','FAMAS','rifle','milspec',980,'#2c6f9b','#6cc0e0','horizon prism cyber'),
  S('galil-signal','Galil AR | Сигнал','Galil AR','rifle','milspec',1050,'#6f8a2e','#bdd457','revolution neon'),
  S('aug-sphinx','AUG | Сфинкс','AUG','rifle','milspec',1340,'#9a7a2c','#e0c165','operation artifact sphynx gold'),
  S('usp-orbit','USP-S | Орбита','USP-S','pistol','milspec',1220,'#2c4892','#7fa8ec','space prism spectrum horizon'),
  S('deagle-blaster','Desert Eagle | Бластер','Desert Eagle','pistol','milspec',1980,'#e0472d','#ffc15c','revolution phoenix volcano'),
  S('glock-bath','Glock-18 | Водяная баня','Glock-18','pistol','milspec',1140,'#35708e','#7fc5dd','horizon ocean azure'),
  S('p250-oxid','P250 | Оксид','P250','pistol','milspec',860,'#7b5233','#c08d5b','industry rust relic'),
  S('five-amber','Five-SeveN | Янтарный улей','Five-SeveN','pistol','milspec',1080,'#c08a17','#ffd15c','snake gold artifact'),
  S('tec9-poison','Tec-9 | Яд','Tec-9','pistol','milspec',1010,'#4c8a2c','#9fd35c','snake dreams forest'),
  S('mp9-spark','MP9 | Искра','MP9','smg','milspec',1120,'#b8711c','#f5c75b','revolution gold neon'),
  S('mp7-brigade','MP7 | Бригада','MP7','smg','milspec',1260,'#3f5a80','#7fa4cc','operation vanguard horizon'),
  S('p90-asimov','P90 | Азимов','P90','smg','milspec',1350,'#c0532d','#ffa564','cyber retro space'),
  S('nova-camo','Nova | Камуфляж','Nova','shotgun','milspec',880,'#687c52','#a3b482','classic forest'),
  S('awp-thermal','AWP | Термит','AWP','sniper','milspec',2450,'#b04428','#f0a05c','volcano revolution phoenix'),
  S('ssg-tropical','SSG 08 | Тропикана','SSG 08','sniper','milspec',1180,'#2a9272','#6fe0b5','tropic ocean emerald'),
  S('scar-camo','SCAR-20 | Глитч','SCAR-20','sniper','milspec',1240,'#5b357f','#a869d9','glitch cyber neon'),

  /* Запрещённое */
  S('ak-slide','AK-47 | Слайд','AK-47','rifle','restricted',3400,'#d84b2f','#ffd05e','forbidden revolution phoenix'),
  S('ak-asenat','AK-47 | Асенат','AK-47','rifle','restricted',3120,'#c25d2f','#f5c670','operation artifact relic'),
  S('ak-neon-blue','AK-47 | Электрический синий','AK-47','rifle','restricted',3680,'#1e5fbd','#66b6ff','spectrum prism azure cyber'),
  S('m4s-hydra','M4A1-S | Гидра','M4A1-S','rifle','restricted',3950,'#1f7a66','#63c9a4','snake dreams emerald'),
  S('m4-red','M4A4 | Красный зверь','M4A4','rifle','restricted',3600,'#b32d3f','#f2746c','scarlet revolution'),
  S('m4-cyber','M4A4 | Кибернет','M4A4','rifle','restricted',3240,'#1c2e6e','#4f8fe8','cyber glitch neon spectrum'),
  S('famas-digital','FAMAS | Цифровой шум','FAMAS','rifle','restricted',1860,'#272f8a','#7d6ee8','glitch cyber neon'),
  S('aug-ice','AUG | Ледяная劲','AUG','rifle','restricted',2240,'#5eaecf','#d3f1ff','arctic chrome horizon'),
  S('usp-orbit2','USP-S | Орбитальный','USP-S','pistol','restricted',2380,'#5a3fa8','#c07ef0','space spectrum prism'),
  S('deagle-goldsnake','Desert Eagle | Золотая змея','Desert Eagle','pistol','restricted',4250,'#a87a1c','#ffe07a','snake gold artifact relic'),
  S('deagle-blaze','Desert Eagle | Пламя','Desert Eagle','pistol','restricted',3820,'#d44920','#ffc45c','volcano phoenix scarlet'),
  S('glock-neon','Glock-18 | Неон','Glock-18','pistol','restricted',2160,'#b02a9e','#ff79e0','neon glitch spectrum'),
  S('p250-titan','P250 | Титан','P250','pistol','restricted',1980,'#3c4a5c','#8ba1b8','titan industry platinum'),
  S('mp7-void','MP7 | Пустота','MP7','smg','restricted',2460,'#221b3f','#7959c4','space glitch rift'),
  S('p90-mod','P90 | Модуль','P90','smg','restricted',2620,'#9b2c4c','#ea6f8c','retro cyber scarlet'),
  S('awp-waters','AWP | Водная гладь','AWP','sniper','restricted',4100,'#1b7c9c','#7fd8e8','ocean azure horizon'),
  S('awp-rift','AWP | Разлом','AWP','sniper','restricted',4380,'#6c2e8c','#dd70ee','rift glitch spectrum'),

  /* Засекреченное */
  S('ak-redux','AK-47 | Redux','AK-47','rifle','classified',8600,'#a3232c','#f3605c','revolution scarlet covert'),
  S('ak-ice','AK-47 | Ледяной','AK-47','rifle','classified',9400,'#5c9cc4','#d7f0ff','arctic chrome horizon'),
  S('m4s-prince','M4A1-S | Принц','M4A1-S','rifle','classified',7200,'#1b4b86','#69a6e8','legend elite horizon'),
  S('m4-howl','M4A4 | Рёв','M4A4','rifle','classified',12800,'#e3e0d4','#3a3f45','legend myth phoenix'),
  S('m4-omega','M4A4 | Омега','M4A4','rifle','classified',8800,'#1b2b3a','#e08135','space elite titanium'),
  S('deagle-royal','Desert Eagle | Роял','Desert Eagle','pistol','classified',7900,'#8a1f5d','#f075b8','elite legend classified'),
  S('usp-turbo','USP-S | Турбо','USP-S','pistol','classified',6400,'#1a7d6e','#69dfc0','speed neon elite'),
  S('glock-sunset','Glock-18 | Закат','Glock-18','pistol','classified',5900,'#c23d57','#ffc05e','scarlet phoenix dream'),
  S('awp-dragon','AWP | Дракон','AWP','sniper','classified',11200,'#1f6e52','#f0b13c','dragon myth legend'),
  S('awp-phoenix','AWP | Феникс','AWP','sniper','classified',10400,'#b92c22','#ffd05a','phoenix revolution legend'),
  S('p90-neon2','P90 | Неон-2','P90','smg','classified',5200,'#7c24c9','#e677ff','neon glitch elite'),

  /* Тайное */
  S('ak-vulcan','AK-47 | Вулкан','AK-47','rifle','covert',19500,'#b92f1e','#ffcf5c','volcano phoenix legend myth'),
  S('ak-neon-rev','AK-47 | Революция','AK-47','rifle','covert',22400,'#c81d5e','#ffb35c','revolution legend elite'),
  S('m4s-prince2','M4A1-S | Принц II','M4A1-S','rifle','covert',26800,'#1e3f8f','#a9c8ff','legend elite myth'),
  S('m4-glass','M4A4 | Стекло','M4A4','rifle','covert',18800,'#2f6fa0','#bfe8ff','chrome prism horizon'),
  S('deagle-hand','Desert Eagle | Золотая рука','Desert Eagle','pistol','covert',21500,'#a97c1a','#ffe9a0','gold artifact myth legend'),
  S('awp-eclipse','AWP | Затмение','AWP','sniper','covert',31000,'#2b1c46','#b183ff','space myth elite'),
  S('awp-ice','AWP | Ледяной шторм','AWP','sniper','covert',27600,'#4a9fc9','#e6faff','arctic chrome myth'),
  S('usp-imperial','USP-S | Империал','USP-S','pistol','covert',16800,'#7e2235','#e8a0a8','elite legend relic'),
  S('p90-infinity','P90 | Бесконечность','P90','smg','covert',14200,'#2f8fa8','#a9f0e6','space elite prism'),

  /* КОЖИ — ножи */
  S('knife-gamma','Нож | Гамма Доплер','Кинжал','knife','extra',48000,'#1f8a55','#d8ffe0','gamma dreams spectrum artifact','Фаза 1'),
  S('knife-gamma2','Нож | Гамма Доплер','Кинжал','knife','extra',51000,'#1e5a8a','#9fd8ff','gamma spectrum','Фаза 2'),
  S('knife-gamma3','Нож | Гамма Доплер','Кинжал','knife','extra',46500,'#8a1e4a','#ffb0d0','gamma spectrum','Фаза 3'),
  S('knife-gamma4','Нож | Гамма Доплер','Кинжал','knife','extra',52500,'#1e8a78','#a9ffe8','gamma spectrum','Фаза 4'),
  S('knife-crimson','Нож | Кровавый след','Кинжал','knife','extra',42000,'#8b1423','#ff6a70',' dreams scarlet relic'),
  S('knife-fade','Нож | Закат','Кинжал','knife','extra',56000,'#b5307f','#ffd66b','dreams legend relic'),
  S('knife-doppler','Нож | Доплер','Кинжал','knife','extra',59000,'#162a7a','#6ac8ff','spectrum prism relic','Фаза 1'),
  S('knife-marble','Нож | Мрамор','Кинжал','knife','extra',44500,'#d8d4c8','#525a62','chrome relic artifact'),
  S('knife-tig','Нож | Тигриный','Кинжал','knife','extra',39500,'#b56513','#ffcf70','snake relic artifact'),
  S('knife-forest','Нож | Лесной','Кинжал','knife','extra',38500,'#3f6134','#a3c57e','forest alpine relic'),
  S('knife-ultra','Нож | Ультра','Кинжал','knife','extra',67000,'#a522d8','#ff9df0','glitch spectrum elite'),
  S('butterfly-fade','Нож-бабочка | Закат','Нож-бабочка','knife','extra',98000,'#c1286a','#ffd06a','legend myth relic'),
  S('butterfly-gamma','Нож-бабочка | Гамма','Нож-бабочка','knife','extra',92000,'#197a4a','#b2ffcf','gamma legend myth','Фаза 2'),
  S('m9-doppler','M9 Байонет | Доплер','M9 Байонет','knife','extra',74000,'#1b3c9a','#7fd4ff','spectrum legend relic','Фаза 3'),
  S('karambit-fade','Карамбит | Закат','Карамбит','knife','extra',125000,'#c12f5e','#ffdc78','legend myth relic'),
  S('karambit-gamma','Карамбит | Гамма','Карамбит','knife','extra',118000,'#187f52','#c5ffe0','gamma legend myth','Фаза 1'),
  S('bayonet-rust','Штык-нож | Коррозия','Штык-нож','knife','extra',36000,'#8a5a2b','#d9a25e','relic industry'),

  /* ПЕРЧАТКИ */
  S('glove-gamma','Перчатки | Гамма Доплер','Мотоциклетные','glove','extra',52000,'#1c7d52','#b6ffd2','glove gamma dreams','Фаза 1'),
  S('glove-gamma2','Перчатки | Гамма Доплер','Мотоциклетные','glove','extra',54000,'#1c4e86','#9ccfff','glove gamma spectrum','Фаза 2'),
  S('glove-red','Перчатки | Красный шифон','Мотоциклетные','glove','extra',47000,'#8c1e2f','#ff7585','glove scarlet relic'),
  S('glove-obsidian','Перчатки | Обсидиан','Пальцы с вырезом','glove','extra',41500,'#242a30','#6c7782','glove obsidian chrome'),
  S('glove-zebra','Перчатки | Зебровая кожа','Тяжёлые','glove','extra',56000,'#d5d0c4','#2f3337','glove retro monochrome'),
  S('glove-mocha','Перчатки | Мока','Пальцы с вырезом','glove','extra',38500,'#6b4a2b','#c79a5f','glove desert relic'),
  S('glove-sage','Перчатки | Шалфей','Тяжёлые','glove','extra',43000,'#4c6b3d','#a8c684','glove forest alpine'),
  S('glove-royal','Перчатки | Королевские','Тяжёлые','glove','extra',71000,'#3d2b86','#a893ff','glove elite legend'),
  S('glove-fade','Перчатки | Закат','Мотоциклетные','glove','extra',62000,'#a02677','#ffc978','glove legend dream')
];

/* починка опечатки в id (защита от дублей) */
SKINS.forEach(s => { s.tags = Array.from(new Set(s.tags.filter(Boolean))); });

const SKIN_MAP = {};
SKINS.forEach(s => { if (!SKIN_MAP[s.id]) SKIN_MAP[s.id] = s; });

/* -------------------------- КОЛЛЕКЦИИ -------------------------- */
const COLLECTIONS = [
  { id:'horizon', name:'Горизонт', desc:'Скины светлых и прохладных тонов', color:'#4f9dff', reward:3500 },
  { id:'forbidden', name:'Запретная зона', desc:'Суровый military-стиль', color:'#8847ff', reward:4000 },
  { id:'revolution', name:'Революция', desc:'Огненные и激进 оттенки', color:'#eb4b4b', reward:5000 },
  { id:'dreams', name:'Грёзы и кошмары', desc:'Сны, градиенты и гамма', color:'#d32ce6', reward:5500 },
  { id:'chrome', name:'Хром', desc:'Металл и монохром', color:'#b0c3d9', reward:3000 },
  { id:'prism', name:'Призма', desc:'Свет и преломление', color:'#5e98d9', reward:4200 },
  { id:'spectrum', name:'Спектр', desc:'Яркие неоновые цвета', color:'#a855f7', reward:4600 },
  { id:'rift', name:'Разлом', desc:'Глитч и аномалии', color:'#7c3aed', reward:4400 },
  { id:'gamma', name:'Гамма', desc:'Зелёное свечение', color:'#5fd38d', reward:6000 },
  { id:'snake', name:'Змеиный укус', desc:'Яд, чешуя и золото', color:'#84cc16', reward:5200 },
  { id:'operation', name:'Операция', desc:'Оперативная серия', color:'#f59e0b', reward:4800 },
  { id:'legend', name:'Легенда', desc:'Редчайшие предметы', color:'#ffb732', reward:12000 }
];

/* -------------------------- КЕЙСЫ (55) -------------------------- */
function C(id,name,price,tags,desc,c1,c2,badge,odds){
  return { id, name, price, tags:tags.split(' '), desc, c1, c2, badge:badge||'', odds:odds||null };
}
const CASES = [
  C('classic','Классический кейс CS2',450,'classic','Тот самый набор, с которого всё начиналось','#4a6fa5','#9fc3e8','КЛАССИКА'),
  C('horizon','Кейс «Горизонт»',520,'horizon azure','Прохладные тона и далёкие горизонты','#1e6b8c','#63b9d6','НОВИНКА'),
  C('forbidden','Кейс «Запретная зона»',580,'forbidden','Суровые расцветки для настоящих оперативников','#4b3f7a','#a08cd8','ОПАСНО'),
  C('decision','Кейс «Решающий момент»',620,'decision forest','Один выстрел — и всё решено','#7a5a1e','#e0b85c','ВЫБОР'),
  C('revolution','Кейс «Революция»',680,'revolution scarlet','Огонь перемен в каждой винтовке','#a52626','#ff8555','ОГОНЬ'),
  C('dreams','Кейс «Грёзы и кошмары»',720,'dreams gamma','Сновидческие градиенты и кошмары','#5b2b8c','#e37ff0','СОН'),
  C('chrome','Кейс «Хрома»',540,'chrome monochrome','Полированный металл и холодный свет','#57616b','#c1ccd6','МЕТАЛЛ'),
  C('prism','Кейс «Призма»',650,'prism','Свет, преломлённый сквозь грани','#2d6ba8','#9fd8ff','СВЕТ'),
  C('spectrum','Кейс «Спектр»',700,'spectrum neon','Все цветы радуги в одном кейсе','#6d28d9','#e879f9','НЕОН'),
  C('rift','Кейс «Разлом»',690,'rift glitch','Пространство даёт трещину','#4c1d95','#c084fc','ГЛИТЧ'),
  C('gamma','Кейс «Гамма»',750,'gamma','Зелёное излучение и особые фазы','#166534','#86efac','ГАММА',{extra:14}),
  C('snake','Кейс «Змеиный укус»',660,'snake','Ядовитые узоры и золото','#3f6212','#bed236','ЯД'),
  C('glove','Кейс «Рукавицы»',890,'glove','Только перчатки. Ничего лишнего','#7c4a1e','#e6b877','ПЕРЧАТКИ',{extra:110}),
  C('operation','Кейс «Операция»',630,'operation vanguard','Трофеи специальных операций','#9a5b12','#f0bd5c','ОПЕРАЦИЯ'),
  C('defense','Кейс «Оборона»',560,'operation vanguard forest','Держи рубеж','#3f5d7a','#8cb4d4','ТАКТИКА'),
  C('offense','Кейс «Наступление»',570,'revolution scarlet','Идём вперёд','#9c3525','#f2a25c','ШТУРМ'),
  C('dark','Кейс «Тёмная сторона»',600,'obsidian glitch','Тень и контраст','#2b2b38','#7a6b9e','МРАК'),
  C('neon','Кейс «Неон»',640,'neon cyber','Светящиеся линии ночного города','#7e22ce','#f472b6','НЕОН'),
  C('retro','Кейс «Ретро»',520,'retro monochrome','Винтажные(pattern) расцветки','#8a7a5c','#d8c9a5','РЕТРО'),
  C('cyber','Кейс «Кибер»',670,'cyber glitch','Цифровой мир и его ошибки','#1d4ed8','#60a5fa','КИБЕР'),
  C('desert','Кейс «Пустыня»',480,'desert','Песок, зной и выжженные тона','#a67c3a','#e8cf9a','ПУСТЫНЯ'),
  C('arctic','Кейс «Арктика»',580,'arctic','Ледяная свежесть','#3b82a8','#cbeaf5','АРКТИКА'),
  C('tropic','Кейс «Тропики»',560,'tropic emerald','Зелёные джунгли и океан','#166f5c','#7ddfb4','ТРОПИКИ'),
  C('space','Кейс «Космос»',720,'space','Расцветки вне земных координат','#312e81','#a5b4fc','КОСМОС'),
  C('glitch','Кейс «Глитч»',650,'glitch cyber','Ошибки матрицы','#6b21a8','#f0abfc','ГЛИТЧ'),
  C('gold','Кейс «Золотая лихорадка»',780,'gold artifact','Всё, что блестит','#a16207','#fde047','ЗОЛОТО',{covert:16}),
  C('speed','Кейс «Скорость»',590,'speed neon','Для тех, кто не тормозит','#b91c1c','#fbbf24','СПЕЕД'),
  C('titan','Кейс «Титан»',740,'titan platinum','Массивные и тяжёлые','#334155','#94a3b8','ТИТАН'),
  C('volcano','Кейс «Вулкан»',760,'volcano phoenix','Раскалённая лава','#991b1b','#fb923c','ВУЛКАН',{covert:14}),
  C('ocean','Кейс «Океан»',600,'ocean azure','Глубина и прохлада','#075985','#7dd3fc','ОКЕАН'),
  C('forest','Кейс «Лес»',530,'forest alpine','Камуфляж и хвоя','#3f6212','#a3e635','ЛЕС'),
  C('city','Кейс «Город»',550,'city industry','Бетонные джунгли','#475569','#94a3b8','ГОРОД'),
  C('industry','Кейс «Индустриальный»',540,'industry','Заводской стиль','#78350f','#d6a15c','ЗАВОД'),
  C('alpine','Кейс «Альпийский»',570,'alpine arctic','Горы и снег','#4d7c0f','#d9f99d','АЛЬПЫ'),
  C('scarlet','Кейс «Скарлет»',640,'scarlet revolution','Красный как сигнал','#9f1239','#fb7185','СКАРЛЕТ'),
  C('azure','Кейс «Лазурь»',610,'azure horizon','Голубое небо','#0369a1','#7dd3fc','ЛАЗУРЬ'),
  C('emerald','Кейс «Изумруд»',650,'emerald forest','Зелёный камень','#047857','#6ee7b7','ИЗУМРУД'),
  C('amethyst','Кейс «Аметист»',670,'restricted purple','Фиолетовый кристалл','#6b21a8','#d8b4fe','АМЕТИСТ'),
  C('sapphire','Кейс «Сапфир»',690,'azure space','Синий кристалл','#1e3a8a','#93c5fd','САПФИР'),
  C('obsidian','Кейс «Обсидиан»',620,'obsidian chrome','Чёрное стекло','#1c1917','#78716c','ОБСИДИАН'),
  C('platinum','Кейс «Платина»',710,'platinum chrome','Благородный металл','#52525b','#e4e4e7','ПЛАТИНА'),
  C('phoenix','Кейс «Феникс»',730,'phoenix revolution','Возрождение из пепла','#b91c1c','#fcd34d','ФЕНИКС',{covert:14}),
  C('dragon','Кейс «Дракон»',790,'dragon myth','Чешуя и пламя','#14532d','#fbbf24','ДРАКОН',{covert:16}),
  C('wolf','Кейс «Волк»',600,'forest vanguard','Стая и инстинкт','#3f3f46','#a8a29e','ВОЛК'),
  C('eagle','Кейс «Орёл»',620,'horizon vanguard','Взгляд с высоты','#78350f','#fbbf24','ОРЁЛ'),
  C('sphynx','Кейс «Сфинкс»',680,'sphynx artifact','Загадки древности','#92400e','#fcd34d','СФИНКС'),
  C('vanguard','Кейс «Авангард»',660,'vanguard operation','Передовая линия','#1e3a5f','#60a5fa','АВАНГАРД'),
  C('elite','Кейс «Элита»',850,'elite legend','Только лучшее','#713f12','#fde68a','ЭЛИТА',{classified:60,covert:18}),
  C('legend','Кейс «Легенда»',960,'legend myth','Предметы, о которых говорят','#78350f','#fbbf24','ЛЕГЕНДА',{classified:80,covert:26,extra:6}),
  C('myth','Кейс «Миф»',1050,'myth legend','Древние истории в новых скинах','#581c87','#f0abfc','МИФ',{classified:90,covert:30,extra:8}),
  C('artifact','Кейс «Артефакт»',900,'artifact relic','Находки вековой давности','#7c2d12','#fdba74','АРТЕФАКТ',{classified:70,covert:22,extra:5}),
  C('relic','Кейс «Реликт»',880,'relic artifact','Реликвии коллекционера','#44403c','#d6d3d1','РЕЛИКТ',{classified:65,covert:20,extra:5}),
  C('hunt','Кейс «Охота»',610,'snake forest','След и добыча','#365314','#bef264','ОХОТА'),
  C('brothers','Кейс «Братьев»',580,'classic relic','Старая добрая классика','#7c2d12','#fed7aa','КЛАССИКА'),
  C('blood','Кейс «Кровавый след»',700,'scarlet dreams crimson','Тёмные красные тона','#7f1d1d','#fca5a5','КРОВЬ'),
  C('frost','Кейс «Мороз»',620,'arctic chrome','Иней на металле','#0c4a6e','#e0f2fe','МОРОЗ'),
  C('author','Авторский кейс «Sim»',540,'author neon cyber glitch','Эксклюзивная авторская подборка','#be123c','#fda4af','АВТОРСКИЙ'),
  C('secret','✦ Секретный кейс',1500,'legend myth elite gamma','Самый редкий кейс в симуляторе','#6b21a8','#f5d0fe','СЕКРЕТ',{classified:130,covert:55,extra:30})
];

const CASE_MAP = {};
CASES.forEach(c => { CASE_MAP[c.id] = c; });

/* -------------------------- БОТЫ -------------------------- */
const BOTS = [
  { name:'Neo', avatar:'N', level:42, xp:24800, value:184000 },
  { name:'Frozen', avatar:'F', level:38, xp:21100, value:156000 },
  { name:' Shadow', avatar:'S', level:35, xp:18700, value:132000 },
  { name:'Vex', avatar:'V', level:31, xp:15400, value:108000 },
  { name:'RushB', avatar:'R', level:28, xp:12900, value:94000 },
  { name:'AimBot', avatar:'A', level:25, xp:10800, value:78000 },
  { name:'Clutch', avatar:'C', level:21, xp:8200, value:61000 },
  { name:'Eco', avatar:'E', level:17, xp:5900, value:42000 },
  { name:'Noob', avatar:'N', level:12, xp:3200, value:24000 }
];

/* -------------------------- ДОСТИЖЕНИЯ -------------------------- */
const ACHIEVEMENTS = [
  { id:'first', icon:'🎁', name:'Первый открытый', desc:'Открой свой первый кейс', check:s=>s.stats.opened>=1, reward:500 },
  { id:'ten', icon:'📦', name:'Коробочный мастер', desc:'Открой 10 кейсов', check:s=>s.stats.opened>=10, reward:1000 },
  { id:'hundred', icon:'🏭', name:'Конвейер', desc:'Открой 100 кейсов', check:s=>s.stats.opened>=100, reward:5000 },
  { id:'knife', icon:'🔪', name:'Острый случай', desc:'Получи нож', check:s=>s.stats.knives>=1, reward:2500 },
  { id:'glove', icon:'🧤', name:'Тёплые руки', desc:'Получи перчатки', check:s=>s.stats.gloves>=1, reward:2500 },
  { id:'covert', icon:'🔥', name:'Красный день', desc:'Получи Тайный предмет', check:s=>s.stats.coverts>=1, reward:2000 },
  { id:'rich', icon:'💰', name:'Миллионер', desc:'Накопи 100 000 монет', check:s=>s.coins>=100000, reward:0 },
  { id:'seller', icon:'🛒', name:'Торговец', desc:'Продай 20 предметов', check:s=>s.stats.sold>=20, reward:1500 },
  { id:'upgrader', icon:'⬆️', name:'Алхимик', desc:'Выиграй 5 апгрейдов', check:s=>s.stats.upgradeWins>=5, reward:2000 },
  { id:'trader', icon:'🔁', name:'Дилер', desc:'Заключи 10 контрактов', check:s=>s.stats.tradeups>=10, reward:2000 },
  { id:'winner', icon:'🏆', name:'Победитель', desc:'Выиграй 3 Case Battle', check:s=>s.stats.battleWins>=3, reward:3000 },
  { id:'jack', icon:'🎯', name:'Счастливчик', desc:'Выиграй джекпот', check:s=>s.stats.jackpotWins>=1, reward:2500 },
  { id:'lucky', icon:'🍀', name:'Фортуна', desc:'Получи дроп дороже 50 000', check:s=>s.stats.bestDrop>=50000, reward:5000 },
  { id:'collector', icon:'🗂️', name:'Коллекционер', desc:'Заверши коллекцию', check:s=>s.stats.collectionsDone>=1, reward:6000 },
  { id:'level10', icon:'⭐', name:'Опытный', desc:'Достигни 10 уровня', check:s=>s.level>=10, reward:3000 },
  { id:'streak', icon:'📅', name:'Постоянство', desc:'Заходи 7 дней подряд', check:s=>s.daily.streak>=7, reward:4000 }
];

/* -------------------------- МИССИИ -------------------------- */
const MISSION_TEMPLATES = [
  { id:'open3', icon:'📦', name:'Открой 3 кейса', target:3, stat:'opened', reward:800, xp:120 },
  { id:'open10', icon:'📦', name:'Открой 10 кейсов', target:10, stat:'opened', reward:2200, xp:300 },
  { id:'sell3', icon:'💸', name:'Продай 3 предмета', target:3, stat:'sold', reward:700, xp:100 },
  { id:'upgrade1', icon:'⬆️', name:'Сделай 1 апгрейд', target:1, stat:'upgrades', reward:600, xp:90 },
  { id:'trade1', icon:'🔁', name:'Заключи контракт', target:1, stat:'tradeups', reward:700, xp:100 },
  { id:'battle1', icon:'⚔️', name:'Сыграй Case Battle', target:1, stat:'battles', reward:900, xp:140 },
  { id:'wheel1', icon:'🎡', name:'Крути колесо', target:1, stat:'wheelSpins', reward:500, xp:80 },
  { id:'buy2', icon:'🛍️', name:'Купи 2 кейса', target:2, stat:'casesBought', reward:600, xp:90 },
  { id:'rare1', icon:'💎', name:'Получи Засекреченное+', target:1, stat:'rares', reward:1500, xp:200 }
];

/* -------------------------- ПРОМОКОДЫ (демо) -------------------------- */
const PROMOS = {
  'SIM2026': { coins:2500, text:'+2 500 монет' },
  'FREELUCK': { keys:3, text:'+3 ключа' },
  'CASEKING': { caseId:'horizon', text:'Кейс «Горизонт»' },
  'NEONDROP': { coins:1200, xp:300, text:'+1 200 монет и +300 XP' },
  'WHEELSPIN': { spins:2, text:'+2 бесплатных вращения' }
};

/* -------------------------- ПРИЗЫ КОЛЕСА -------------------------- */
const WHEEL_PRIZES = [
  { name:'0 монет', color:'#3f4650', type:'none', value:0, weight:16 },
  { name:'+300', color:'#1d6a4a', type:'coins', value:300, weight:20 },
  { name:'+800', color:'#2563a8', type:'coins', value:800, weight:15 },
  { name:'Ключ', color:'#7c3aed', type:'key', value:1, weight:12 },
  { name:'+1 500', color:'#b45309', type:'coins', value:1500, weight:10 },
  { name:'Бесплатный кейс', color:'#be123c', type:'case', value:1, weight:9 },
  { name:'+250 XP', color:'#0891b2', type:'xp', value:250, weight:9 },
  { name:'ДЖЕКПОТ 6 000', color:'#f59e0b', type:'coins', value:6000, weight:4 },
  { name:'Секретный кейс', color:'#7e22ce', type:'secretcase', value:1, weight:2 },
  { name:'+700', color:'#1d6a4a', type:'coins', value:700, weight:13 }
];

/* -------------------------- СЛУЧАЙНЫЕ СОБЫТИЯ -------------------------- */
const RANDOM_EVENTS = [
  { id:'x2', icon:'⚡', text:'Удвоенный XP!', apply:s=>{ s.stats.xpBoost=Math.max(s.stats.xpBoost||0,3); return '+3 открытия с двойным XP'; } },
  { id:'coins', icon:'💰', text:'Бонус монет!', apply:s=>{ const v=200+Math.floor(Math.random()*500); s.coins+=v; return '+'+v+' монет'; } },
  { id:'case', icon:'🎁', text:'Бесплатный кейс!', apply:s=>{ s.keys=(s.keys||0)+1; return '+1 ключ'; } },
  { id:'surge', icon:'📈', text:'Рыночный скачок!', apply:s=>{ s.inventory.forEach(i=>{i.price=Math.round(i.price*1.08)}); return 'Цены предметов +8%'; } },
  { id:'luck', icon:'🍀', text:'Волна удачи!', apply:s=>{ s.stats.luckBoost=Math.max(s.stats.luckBoost||0,3); return '+3 открытия с улучшенными шансами'; } }
];

/* -------------------------- DAILY -------------------------- */
const DAILY_REWARDS = [500, 700, 900, 1200, 1500, 2000, 3200];

global.CS = global.CS || {};
Object.assign(global.CS, {
  RARITIES, RARITY_ORDER, BASE_ODDS, SKINS, SKIN_MAP, COLLECTIONS, CASES, CASE_MAP,
  BOTS, ACHIEVEMENTS, MISSION_TEMPLATES, PROMOS, WHEEL_PRIZES, RANDOM_EVENTS, DAILY_REWARDS
});
})(window);
