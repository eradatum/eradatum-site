/* Поиск по статьям: слова, годы, места из Библии. Загружается, когда читатель нажал на поле поиска. */
let lang = 'ru';
function normalizeSearch(value) {
  return String(value || '').normalize('NFKC').toLocaleLowerCase(lang).replace(/[\u0591-\u05bd\u05bf\u05c1-\u05c2\u05c4-\u05c5\u05c7]/g,'').replace(/ё/g,'е').replace(/(\d)(\p{L})/gu,'$1 $2').replace(/(\p{L})(\d)/gu,'$1 $2').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
// Индекс библейских ссылок отделён от обычных слов и чисел.
// Названия книг программа сборки берёт из books.txt.
const bookNames = {"ru": ["быт бытие бытия бытию бытием бытии", "исх исход исхода исходу исходом исходе", "лев левит левита левиту левитом левите", "чис числ числа чисел числам числами числах", "втор второзаконие второзакония второзаконию второзаконием второзаконии", "нав навин навина навину навином навине", "суд судей судьи судьям судьями судьях", "руф руфь руфи руфью", "цар царств царст царства царствам царствами царствах царство", "пар парал паралип паралипоменон паралипоменона паралипоменону паралипоменоном паралипоменоне", "езд ездра ездры ездре ездру ездрой", "неем неемия неемии неемию неемией", "есф эсф есфирь эсфирь есфири эсфири есфирью эсфирью", "тов товит товита товиту товитом товите", "иудиф иудифь иудифи иудифью", "иов иова иову иовом иове", "пс псал псалом псалма псалму псалмом псалме псалмы псалмов псалмам псалмами псалмах псалтирь псалтири псалтирью", "притч притчи притчей притчам притчами притчах", "еккл екк екклесиаст екклесиаста екклесиасту екклесиастом екклесиасте экклезиаст экклезиаста экклезиасту экклезиастом экклезиасте", "песн песнь песни песне песню песней песням песнями песнях", "прем премудрость премудрости премудростью", "сир сирах сираха сираху сирахом сирахе", "ис иса исаия исаии исаию исаией", "иер иеремия иеремии иеремию иеремией", "плач плача плачу плачем плаче", "вар варух варуха варуху варухом варухе", "иез иезек иезекииль иезекииля иезекиилю иезекиилем иезекииле", "дан даниил даниила даниилу даниилом данииле", "ос осия осии осию осией", "иоил иоиль иоиля иоилю иоилем иоиле", "ам амос амоса амосу амосом амосе", "авд авдий авдия авдию авдием авдии", "ион иона ионы ионе иону ионой", "мих михей михея михею михеем михее", "наум наума науму наумом науме", "авв аввак аввакум аввакума аввакуму аввакумом аввакуме", "соф софония софонии софонию софонией", "агг аггей аггея аггею аггеем аггее", "зах захария захарии захарию захарией", "мал малахия малахии малахию малахией", "макк мак маккавейская маккавейской маккавейскую маккавейские маккавейских маккавейским маккавейскими маккавеев", "мф матф матфей матфея матфею матфеем матфее", "мк мар марк марка марку марком марке", "лк лук лука луки луке луку лукой лукою", "ин иоан иоанн иоанна иоанну иоанном иоанне", "деян деяния деяний деяниям деяниями деяниях", "иак иаков иакова иакову иаковом иакове", "пет петр петра петру петром петре", "иуд иуды иуда иуде", "рим римлянам римлянах", "кор коринф коринфянам коринфянах", "гал галатам галатах", "еф ефес ефесянам ефесянах", "флп филип филиппийцам филиппийцах", "кол колоссянам колоссянах", "фес солун фессалоникийцам фессалоникийцах солунянам солунянах", "тим тимоф тимофею тимофей тимофея тимофеем тимофее", "тит титу тита титом тите", "флм филимону филимон филимона филимоном филимоне", "евр евреям евреях", "откр отк апок откровение откровения откровению откровением откровении апокалипсис апокалипсиса апокалипсису апокалипсисом апокалипсисе"], "en": ["gen genesis ge gn", "exod exodus ex exo", "lev leviticus", "num numbers nu", "deut deuteronomy dt", "josh joshua jos", "judg judges jdg", "ruth", "sam samuel sm", "kgs kings king kg ki", "chr chronicles chron ch", "ezra ezr", "neh nehemiah", "esth esther est", "tob tobit", "jdt judith", "job", "ps psalm psalms pss", "prov proverbs pr", "eccl ecclesiastes eccles", "song", "wis wisdom", "sir sirach", "isa isaiah", "jer jeremiah", "lam lamentations", "bar baruch", "ezek ezekiel eze", "dan daniel", "hos hosea", "joel", "amos", "obad obadiah", "jonah jon", "mic micah", "nah nahum", "hab habakkuk", "zeph zephaniah", "hag haggai", "zech zechariah zec", "mal malachi", "macc maccabees mac", "esd esdras", "matt matthew mt", "mark mk", "luke lk", "john jn", "acts", "rom romans", "cor corinthians", "gal galatians", "eph ephesians", "phil philippians", "col colossians", "thess thessalonians", "tim timothy", "titus tit", "phlm philemon", "heb hebrews", "jas james", "pet peter", "jude", "rev revelation revelations"]};
// Названия из нескольких слов сводим к одному.
const longNames = [
  [/иисуса? навина?/g,'нав'], [/песн[ьи] песней/g,'песн'], [/плача? иеремии/g,'плач'], [/деяни[яй] (?:святых )?апостолов/g,'деян'], [/откровени[ея] (?:святого )?иоанна(?: богослова)?/g,'откр'],
  [/song of (?:songs|solomon)/g,'song'], [/acts of the apostles/g,'acts'], [/revelation (?:of|to) (?:st |saint )?john/g,'rev']
];
const aroundRef = new Set('книга книги книге кн глава главы главе гл стих стиха стихе стихи ст от к ко послание послании евангелие евангелии пророк пророка book books of the chapter chapters verse verses v vv gospel according to epistle letter prophet'.split(' '));
const scripturePatterns = {};
function scripturePattern() {
  if (!scripturePatterns[lang]) {
    const names = new Map();
    for (const group of bookNames[lang]) {
      const aliases = group.split(' ');
      for (const alias of aliases) names.set(alias, aliases[0]);
    }
    const books = Array.from(names.keys()).join('|');
    const number = String.raw`(?:\d(?:\s*-?(?:я|ая|й|ей|ой|ю|ую|е|ое)|st|nd|rd|\.)?|i{1,3}|iv|(?:перв|втор|четверт)(?:ая|ой|ую|ое)|треть(?:я|ей|ю|е)|first|second|third)`;
    const word = String.raw`(?:(?:книг[аеиу]|кн\.?|books? of(?: the)?)\s*)?`;
    const book = String.raw`(?:(${number})\s*${word})?(${books})\.?\s*`;
    const span = String.raw`\d+(?:\s*[-–—]\s*\d+)?`;
    const verses = String.raw`${span}(?:\s*,\s*(?!\d+\s*:|[1-4]\s*(?:${books})(?!\p{L}))${span})*`;
    const pattern = new RegExp(String.raw`(^|[^\p{L}\d])(?:${book})?(\d+)\s*([:.,])\s*(${verses})`, 'gu');
    const chapterOnly = new RegExp(String.raw`(^|[^\p{L}\d])(?:(${number})\s*${word}(?=(?:${books})(?!\p{L}))|(?=(?:${books})\.?\s*\d))(${books})(?!\p{L})\.?(?:\s*(\d+))?`, 'gu');
    scripturePatterns[lang] = {names,pattern,chapterOnly};
  }
  return scripturePatterns[lang];
}
function parseSearch(source, query) {
  let raw = String(source || '').normalize('NFKC').trim().toLowerCase().replace(/ё/g,'е');
  for (const [long,short] of longNames) raw = raw.replace(long,short);
  const {names,pattern,chapterOnly} = scripturePattern();
  const refs = [];
  let last = null;
  function collect(match,lead,prefix,book,chapter,separator,verses,at) {
    if (!book && separator !== ':' && (!query || match.trim() !== raw)) return match;
    const ord = (prefix || '').trim();
    const num = parseInt(ord,10) || [/^(?:i$|перв|first)/,/^(?:ii$|втор|second)/,/^(?:iii$|трет|third)/,/^(?:iv$|четв)/].findIndex(name => name.test(ord)) + 1 || null;
    const list = [];
    // «4 Цар. 15:30; 16:2»: вторая ссылка относится к той же книге.
    const same = !book && last && /^[\s;,]*(?:(?:и|and)\s+)?$/.test(raw.slice(last.end,at) + lead);
    if (!verses) {
      refs.push({book:names.get(book),num,chapter:chapter ? +chapter : null,list});
      return lead + ' ';
    }
    for (const v of verses.split(',')) {
      const [start,end = start] = v.split(/[-–—]/).map(Number);
      // Границы защищают от слишком длинного диапазона и случайных чисел.
      if (start < 1 || end < start || end > 176 || +chapter < 1 || +chapter > 999) {
        if (query) list.push(0);
        continue;
      }
      for (let i = start; i <= end; i++) list.push(i);
    }
    const ref = {book:same ? last.book : names.get(book),num:same ? last.num : num,chapter:+chapter,list};
    if (list.length) refs.push(ref);
    last = ref.book ? {book:ref.book,num:ref.num,end:at + match.length} : null;
    return lead + ' ';
  }
  let words = raw.replace(pattern,collect);
  if (query) {
    // Запрос вида «4 Царств» или «2 Chronicles 27» без номера стиха.
    words = words.replace(chapterOnly, (m,lead,prefix,book,chapter) => collect(m,lead,prefix,book,chapter));
  }
  // Рядом со ссылкой слова «книга», «глава», «послание» ничего не ищут.
  return {refs,words:normalizeSearch(words).split(' ').filter(word => word && !(refs.length && aroundRef.has(word)))};
}

function articleIndex({text, refs: listed}) {
  const refs = parseSearch(listed || text,false).refs, aliases = [];
  for (const [alias,name] of scripturePattern().names) if (refs.some(x => x.book === name)) aliases.push(alias);
  return {text:` ${normalizeSearch(text)} `,plain:` ${parseSearch(text,false).words.join(' ')} `,refs,aliases};
}
function matches({text,refs,aliases},query) {
  if (!query.words.every(word => text.includes(/^\d+$/.test(word) ? ` ${word} ` : word) || aliases.includes(word))) return false;
  return query.refs.every(r => {
    // Без номера «Иоанна» — это Евангелие, а не послание. «Царств» без номера — любая из четырёх книг.
    const near = refs.filter(x => (!r.book || x.book === r.book) && (r.num === null ? x.num === null || !['ин','john'].includes(r.book) : x.num === r.num) && (r.chapter === null || x.chapter === r.chapter));
    return near.length && r.list.every(v => near.some(x => x.list.includes(v)));
  });
}
// «Осия 9»: имя царя совпало с названием книги. Ссылки на стихи здесь не считаются.
const matchesName = ({plain},term) => normalizeSearch(term).split(' ').every(word => plain.includes(` ${word} `));

/** Готовит список статей и возвращает функцию: запрос → обозначения найденных статей. */
export function prepare(list, language) {
  lang = language;
  const ready = list.map(item => [item.id,articleIndex(item)]);
  return term => {
    const query = parseSearch(term,true), found = new Set();
    if (query.refs.length || query.words.length) for (const [id,index] of ready) {
      if (matches(index,query) || (query.refs.length && query.refs.every(ref => !ref.list.length && !ref.num) && matchesName(index,term))) found.add(id);
    }
    return found;
  };
}

/** Кусок текста вокруг первого совпадения: [до, слово, после]. */
export function around(text, term) {
  const plain = text.toLocaleLowerCase(lang).replace(/ё/g,'е'), query = parseSearch(term,true), spots = [];
  for (const word of query.words.filter(word => word.length > 1).sort((a,b) => b.length - a.length)) {
    const at = plain.search(new RegExp(String.raw`(?<![\p{L}\p{N}:])` + word, 'u')), place = at >= 0 ? at : plain.indexOf(word);
    if (place >= 0) spots.push([place,word.length]);
  }
  // «4 Цар. 15:30» подсвечивается и там, где в тексте стоит «15:27, 30» или «15:29–31»
  const span = String.raw`\d+(?:\s*[-–—]\s*\d+(?!\s*:))?`, holds = (found,verse) => found.split(':')[1].split(',').some(part => { const [a,b = a] = part.split(/[-–—]/).map(Number); return verse >= a && verse <= b; });
  for (const ref of query.refs.filter(ref => ref.chapter)) {
    const rows = [...plain.matchAll(new RegExp(String.raw`(?<![\p{L}\p{N}:])${ref.chapter}:${span}(?:\s*,\s*${span}(?!\s*[:\d]))*`, 'gu'))];
    const best = rows.find(row => ref.list.every(verse => holds(row[0],verse))) || rows.find(row => ref.list.some(verse => holds(row[0],verse))) || rows[0];
    if (best) spots.push([best.index,best[0].length]);
  }
  if (!spots.length) return [text.slice(0,text.lastIndexOf(' ',150)) + ' …','',''];
  const [place,long] = spots[0], start = place < 70 ? 0 : text.indexOf(' ', place - 70) + 1, last = place + long, end = last + 90 > text.length ? text.length : text.lastIndexOf(' ', last + 90);
  return [(start ? '… ' : '') + text.slice(start,place), text.slice(place,last), text.slice(last,end) + (end < text.length ? ' …' : '')];
}
