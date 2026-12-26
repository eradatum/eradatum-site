/* Программа страниц Eradatum: меню, ссылки на разделы, схемы, примечания, запись, поиск. Страницы открываются и без неё. */
(() => {
  'use strict';
  const TEXT = {"ru": {"accessed": "(дата обращения: {0}).", "articleSections": "Разделы статьи", "audioError": "Не удалось загрузить запись. Нажмите ещё раз или попробуйте позже.", "chartMissing": "Схему не удалось загрузить.", "close": "Закрыть", "copied": "Ссылка скопирована", "copyArticle": "Скопировать ссылку на статью", "copyVerse": "Скопировать стих", "listen": "Слушать статью", "moreCards": "Показать ещё", "noResults": "В статьях совпадений нет.", "noResultsHelp": "Попробуйте одно слово, год или место в Библии: книгу, главу и стих.", "note": "Примечание", "pause": "Пауза", "resume": "Продолжить", "resumeAt": "Продолжить: «{0}»", "scaleEmpty": "на этот год в шкале ничего нет", "scaleYear": "Год", "searchCount": "Найдено статей —", "searchFail": "Поиск не загрузился. Проверьте связь и наберите ещё раз.", "verseAbout": "О текстах Библии на сайте", "verseCopied": "Стих скопирован", "verseFail": "Текст не загрузился. Проверьте связь и нажмите на ссылку ещё раз.", "verseInsert": "Дальше в Септуагинте вставка {0}.", "verseSlanted": "Наклонно даны слова, добавленные переводчиками.", "verseWait": "Загружаю текст…", "zoomReset": "Показать всю схему"}, "en": {"accessed": "(accessed {0}).", "articleSections": "Article sections", "audioError": "The recording couldn’t be loaded. Try again now or come back later.", "chartMissing": "The chart could not be loaded.", "close": "Close", "copied": "Copied", "copyArticle": "Copy link to this article", "copyVerse": "Copy the verse", "listen": "Listen to the article", "moreCards": "Show more", "noResults": "No articles match your search.", "noResultsHelp": "Try a single word, a year, or a Bible reference with book, chapter and verse.", "note": "Note", "pause": "Pause", "resume": "Resume", "resumeAt": "Continue from “{0}”", "scaleEmpty": "nothing on the timeline for this year", "scaleYear": "Year", "searchCount": "Articles found —", "searchFail": "Search did not load. Check your connection and type again.", "verseAbout": "About the Bible texts on this site", "verseCopied": "Verse copied", "verseFail": "The text did not load. Check your connection and tap the reference again.", "verseInsert": "The Septuagint adds {0} here.", "verseSlanted": "Words in italics were added by the translators.", "verseWait": "Loading the text…", "zoomReset": "Fit chart to window"}};
  const root = document.documentElement, body = document.body, lang = root.lang === 'en' ? 'en' : 'ru', t = TEXT[lang];
  const $ = id => document.getElementById(id);
  const all = (query, scope = document) => [...scope.querySelectorAll(query)];
  const read = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
  const header = document.querySelector('.site-header'), menu = $('menu-toggle'), nav = $('primary-nav');
  if (!root.dataset.lost) save('eradatum-language', lang);

  // Картинка не загрузилась: обложка исчезает, вместо схемы появляется сообщение.
  const onBroken = (img, act) => img.complete && !img.naturalWidth && img.currentSrc ? act() : img.addEventListener('error', act, {once: true});
  all('img[data-cover]').forEach(img => onBroken(img, () => (img.closest('.card-cover,.article-cover,.hero') || img).remove()));
  all('img[data-chart-image]').forEach(img => onBroken(img, () => {
    const figure = img.closest('figure'), message = document.createElement('div');
    message.className = 'image-error'; message.textContent = t.chartMissing;
    img.closest('.chart-open')?.replaceWith(message); figure?.querySelector('.chart-hint')?.remove();
  }));

  // Меню на телефоне.
  menu.addEventListener('click', () => { menu.setAttribute('aria-expanded', String(nav.classList.toggle('is-open'))); atTop(); });
  const toc = $('article-toc');
  if (toc) {
    const jump = document.createElement('button'); jump.type = 'button'; jump.className = 'nav-toc'; jump.textContent = t.articleSections;
    nav.firstElementChild.prepend(jump);
    jump.addEventListener('click', () => {
      if (nav.classList.contains('is-open')) menu.click();
      syncSection();
      const list = toc.querySelector('ol').cloneNode(true), head = document.createElement('strong'), box = document.createElement('div');
      list.className = 'note-toc'; head.textContent = t.articleSections; box.append(head, list);
      if (!openNote(menu, t.articleSections, box.innerHTML)) { toc.firstElementChild.open = true; toc.scrollIntoView({block: 'start'}); }
    });
  }

  // Верхняя полоса уступает место тексту: уходит, когда листают вниз, и возвращается, когда тянут вверх.
  let lastY = Math.max(0, scrollY);
  const atTop = () => header.classList.toggle('at-top', scrollY < 8 && !!document.querySelector('.masthead') && menu.getAttribute('aria-expanded') !== 'true');
  const measure = () => { if (menu.getAttribute('aria-expanded') !== 'true') root.style.setProperty('--bar', `${header.offsetHeight - 1}px`); };
  addEventListener('scroll', atTop, {passive: true}); new ResizeObserver(measure).observe(header); atTop();
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY), step = y - lastY; if (Math.abs(step) < 8) return;
    header.classList.toggle('away', step > 0 && y > 200 && menu.getAttribute('aria-expanded') !== 'true');
    root.style.setProperty('--head', header.classList.contains('away') ? '0px' : `${header.offsetHeight}px`);
    lastY = y;
  }, {passive: true});

  // Длинная таблица, которая помещается по ширине: её шапка остаётся на виду, пока таблицу листают.
  const long = all('.table-wrap').filter(el => el.querySelectorAll('tbody tr').length > 7);
  const fit = new ResizeObserver(list => list.forEach(({target}) => target.classList.toggle('fits', target.firstElementChild.offsetWidth <= target.clientWidth + 1)));
  long.forEach(el => fit.observe(el));

  // Размер текста и фон страницы. Пока читатель не выбрал фон сам, он такой же, как в телефоне.
  const sizes = all('[data-size]'), looks = all('[data-look]'), dark = matchMedia('(prefers-color-scheme:dark)');
  const press = (buttons, name, value) => buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset[name] === value)));
  function setSize(value) { root.style.setProperty('--zoom', {2: 1.15, 3: 1.3}[value] || 1); press(sizes, 'size', value); }
  // Строка, которую читают, при смене размера остаётся на своём месте.
  function keepLine(change) {
    const top = Math.max(0, header.getBoundingClientRect().bottom) + 8, line = scrollY < 8 ? null : all('main :is(p,li,h1,h2,h3,tr,figure,summary)').find(el => el.offsetHeight && el.getBoundingClientRect().bottom > top && !el.closest('.toc'));
    const was = line?.getBoundingClientRect(), read = was ? Math.max(0, (top - was.top) / was.height) : 0;
    change(); if (!line) return;
    const now = line.getBoundingClientRect(); scrollBy({top: read ? now.top + now.height * read - top : now.top - was.top, behavior: 'instant'}); lastY = Math.max(0, scrollY);
  }
  function setLook(value) {
    root.style.colorScheme = value ? '' : 'light dark';
    if (value ? value === 'night' : dark.matches) root.dataset.view = 'night'; else delete root.dataset.view;
    press(looks, 'look', value);
  }
  setSize({2: '2', 3: '3', 20: '2', 22: '3'}[read('eradatum-text-size')] || '1');    // 20 и 22 — так размер запоминала прежняя версия сайта
  setLook(read('eradatum-view') || '');
  dark.addEventListener('change', () => { if (!read('eradatum-view')) setLook(''); });

  // Раздел, который сейчас читают: он отмечен в оглавлении, и смена языка ведёт в него же.
  const heads = all('#article-body :is(h2,h3)[id],.method-content h2[id]'), languages = all('a[data-language]').map(a => [a, a.getAttribute('href')]);
  const hashId = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch (_) { return ''; } };
  function readingSection() {
    if (!heads.length || scrollY < 2) return '';
    const top = Math.max(0, header.getBoundingClientRect().bottom), target = hashId() ? $(hashId()) : null;
    if (target) { const r = target.getBoundingClientRect(); if (r.top >= top - 2 && r.top < innerHeight) return hashId(); }
    let found = '';
    for (const heading of heads) {
      if (heading.getBoundingClientRect().top > top + Math.max(38, (innerHeight - top) * .32)) break;
      if (heading.querySelector('.section-copy')) found = heading.id;
    }
    return found;
  }
  function syncSection() {
    const id = readingSection(), hash = id ? '#' + encodeURIComponent(id) : '';
    all('.toc a').forEach(a => a.hash && a.hash === hash ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
    for (const [a, href] of languages) if (heads.length && !/^\/(ru|en)$/.test(href)) a.setAttribute('href', href + hash);
  }
  let waiting = false;
  const syncSoon = () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; syncSection(); }); } };
  if (heads.length) { ['scroll', 'resize'].forEach(name => addEventListener(name, syncSoon, {passive: true})); syncSoon(); }

  // Ссылка может вести внутрь свёрнутого пояснения, тогда оно раскрывается. После возврата назад раскрыто то же, что и было.
  function openTarget() {
    const target = hashId() ? $(hashId()) : null, box = target?.closest('details');
    if (box && !box.open) { box.open = true; target.scrollIntoView({block: 'start', behavior: 'instant'}); }
    syncSoon();
  }
  const boxes = () => all('main details'), openKey = 'eradatum-open:' + location.pathname;
  const keepOpen = () => { try { sessionStorage.setItem(openKey, JSON.stringify(boxes().map(box => box.open))); } catch (_) {} };
  const returned = ['reload', 'back_forward'].includes(performance.getEntriesByType?.('navigation')[0]?.type);
  if (returned) {
    try { JSON.parse(sessionStorage.getItem(openKey) || '[]').forEach((open, i) => { const box = boxes()[i]; if (box) box.open = open; }); } catch (_) {}
  }
  addEventListener('pagehide', keepOpen);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keepOpen(); });
  addEventListener('hashchange', openTarget);
  openTarget();

  // Сообщения и копирование.
  let toastTimer = 0, lastFocus = null;
  function toast(text) { clearTimeout(toastTimer); $('toast').textContent = text; $('toast').hidden = false; toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2500); }
  async function copy(text, control, done = t.copied) {
    try { await navigator.clipboard.writeText(text); toast(done); }
    catch (_) {
      lastFocus = control; $('copy-fallback-value').value = text; $('copy-fallback').hidden = false;
      $('copy-fallback-value').focus(); $('copy-fallback-value').select();
    }
  }
  $('copy-fallback-close').addEventListener('click', () => { $('copy-fallback').hidden = true; if (lastFocus?.isConnected) lastFocus.focus({preventScroll: true}); });
  const address = () => document.querySelector('link[rel="canonical"]')?.href || location.origin + location.pathname;
  // В готовой ссылке на статью стоит и день, когда её читали: позже статью могут поправить.
  if ($('citation')) $('citation').append(' ' + t.accessed.replace('{0}', new Date().toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', lang === 'ru' ? {day: '2-digit', month: '2-digit', year: 'numeric'} : {day: 'numeric', month: 'long', year: 'numeric'})));
  async function share(control) {
    if (navigator.share) {
      try { await navigator.share({title: document.title, url: address()}); return; } catch (err) { if (err.name === 'AbortError') return; }
    }
    copy(address(), control);
  }
  if (!navigator.share) all('[data-share]').forEach(button => { button.textContent = t.copyArticle; });

  // Печать ждёт схемы и раскрывает пояснения.
  const openedForPrint = new Set();
  const loadAll = () => all('main img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
  addEventListener('beforeprint', () => { loadAll(); all('main .method-more:not([open]),#article-body details:not([open],.no-print)').forEach(box => { openedForPrint.add(box); box.open = true; }); });
  addEventListener('afterprint', () => { openedForPrint.forEach(box => { box.open = false; }); openedForPrint.clear(); });
  async function printPage() {
    loadAll();
    const ready = Promise.all(all('main img').filter(img => !img.complete).map(img => new Promise(done => ['load', 'error'].forEach(name => img.addEventListener(name, done, {once: true})))));
    await Promise.race([ready, new Promise(done => setTimeout(done, 8000))]);
    print();
  }

  // Примечание открывается рядом с текстом: на широком экране карточкой, на телефоне полосой снизу.
  // Под мышью стих открывается сам (soft), нажатие закрепляет карточку.
  const canPop = 'showPopover' in HTMLElement.prototype, view = $('view');
  let note = null, noteFrom = null, soft = false, verseText = '';
  const unfolded = new Set();
  // Пока на телефоне открыта полоса, нажатие мимо неё только закрывает её и не попадает в ссылку под пальцем.
  const shade = document.createElement('div'); shade.className = 'note-shade'; shade.hidden = true; body.append(shade);
  const veil = box => box.addEventListener('toggle', event => { if (event.newState === 'open') shade.hidden = false; else setTimeout(() => { shade.hidden = !document.querySelector(':popover-open'); }, 80); });
  function openNote(from, name, html, peek = false) {
    if (!canPop) return false;
    if (!note) {
      note = document.createElement('div');
      note.id = 'note'; note.className = 'note no-print'; note.popover = 'auto'; note.tabIndex = -1; note.setAttribute('role', 'dialog');
      note.innerHTML = '<div class="note-text"></div><button type="button" class="note-close"><span aria-hidden="true">×</span></button>';
      note.lastChild.setAttribute('aria-label', t.close);
      note.lastChild.addEventListener('click', () => note.hidePopover());
      veil(note);
      note.addEventListener('toggle', event => {                                      // раскрыл «Еврейский текст» или «Септуагинту» — у следующего стиха на этой странице они тоже раскрыты
        if (event.target.tagName === 'DETAILS') { const name = event.target.firstChild.textContent; if (event.target.open) unfolded.add(name); else if (note.matches(':popover-open')) unfolded.delete(name); }
      }, true);
      note.addEventListener('toggle', event => {
        if (event.target !== note || event.newState !== 'closed' || note.matches(':popover-open')) return;
        noteFrom?.classList.remove('is-open'); noteFrom = null; soft = false;
      });
      body.append(note);
    }
    if (note.contains(from)) { fillNote(name, html); return true; }                  // стих, на который нажали внутри самой карточки
    const again = noteFrom === from;
    if (again && !soft) { note.hidePopover(); return true; }
    if (!again) {
      if (note.matches(':popover-open')) note.hidePopover();
      noteFrom?.classList.remove('is-open'); noteFrom = from; from.classList.add('is-open');
      fillNote(name, html);
    }
    soft = peek;
    if (!note.matches(':popover-open')) note.showPopover();
    placeNote();
    if (!peek) note.focus({preventScroll: true});
    return true;
  }
  function fillNote(name, html) { note.setAttribute('aria-label', name); note.firstChild.innerHTML = html; note.scrollTop = 0; }
  function placeNote() {
    note.style.cssText = '';
    if (innerWidth <= 640) return;
    const lines = [...noteFrom.getClientRects()], a = lines[0] || noteFrom.getBoundingClientRect(), z = lines.at(-1) || a, n = note.getBoundingClientRect(), below = z.bottom + 10 + n.height < innerHeight || a.top < n.height + 20;
    note.style.left = `${scrollX + Math.max(12, Math.min(a.left + a.width / 2 - n.width / 2, root.clientWidth - n.width - 12))}px`;
    note.style.top = `${scrollY + (below ? z.bottom + 8 : a.top - n.height - 8)}px`;
  }
  // Окошко «Размер текста и фон»
  const openers = all('[data-look-open]');
  if (canPop) {
    veil(view);
    view.addEventListener('toggle', event => openers.forEach(button => button.setAttribute('aria-expanded', String(event.newState === 'open'))));
    let pressed = false;                                                             // окошко закрывается уже на само нажатие, поэтому запоминаем, было ли оно открыто
    openers.forEach(button => button.addEventListener('pointerdown', () => { pressed = view.matches(':popover-open'); }));
    openers.forEach(button => button.addEventListener('click', event => {
      const was = event.detail && pressed || view.matches(':popover-open'); pressed = false;
      if (was) { if (view.matches(':popover-open')) view.hidePopover(); return; }
      view.style.cssText = ''; view.showPopover();
      if (innerWidth <= 640) return;
      const a = button.getBoundingClientRect(), n = view.getBoundingClientRect();
      view.style.cssText = `position:fixed;left:${Math.max(12, Math.min(a.right - n.width, root.clientWidth - n.width - 12))}px;top:${a.bottom + 8}px`;
    }));
  } else openers.forEach(button => { button.hidden = true; });
  // Телефон повернули: карточка снова встаёт к своему стиху, окошко закрывается
  let across = innerWidth;
  addEventListener('resize', () => { if (innerWidth === across) return; across = innerWidth; if (noteFrom) placeNote(); if (canPop && view.matches(':popover-open')) view.hidePopover(); });
  // Сноски на полях: на широком экране примечание стоит справа, против своей строки, и обходит схемы, которые заходят на поле.
  const article = $('article-body'), wide = matchMedia('(min-width:1180px)'), side = new Map();
  function layNotes() {
    const on = article && wide.matches && !article.closest('.plain');
    if (on && !side.size) all('.note-ref', article).forEach(link => {
      const source = $(decodeURIComponent(link.hash.slice(1))); if (!source || [...side.values()].some(row => row.source === source)) return;
      const box = document.createElement('aside'), mark = document.createElement('b');
      box.className = 'side-note no-print'; box.innerHTML = noteBody(source).replace(/^\s*\[[^\]]*\]\s*/, ''); mark.textContent = link.textContent.replace(/[[\]]/g, ''); box.prepend(mark);
      article.append(box); side.set(link, {box, source});
    });
    if (!side.size) return;
    $(decodeURIComponent([...side.keys()][0].hash.slice(1))).closest('.footnotes').hidden = !!on;
    side.forEach(row => { row.box.hidden = !on; });
    if (!on) return;
    const top = article.getBoundingClientRect().top, blocks = all(':scope > :is(.chart-figure,.scale,.table-wrap.wide)', article).map(el => el.getBoundingClientRect()).map(r => [r.top - top - 16, r.bottom - top + 16]);
    let free = 0;
    for (const [link, {box}] of side) {
      let y = Math.max(free, link.getBoundingClientRect().top - top - 8);
      for (const [a, b] of blocks) if (y < b && y + box.offsetHeight > a) y = b;
      box.style.top = `${Math.round(y)}px`; free = y + box.offsetHeight + 14;
    }
  }
  if (article?.querySelector('.note-ref')) { new ResizeObserver(layNotes).observe(article); wide.addEventListener('change', layNotes); addEventListener('beforeprint', () => { document.querySelector('.footnotes').hidden = false; }); addEventListener('afterprint', layNotes); }
  function noteBody(source) {
    const copyOf = source.cloneNode(true); all('.footnote-back', copyOf).forEach(a => a.remove()); all('[id]', copyOf).forEach(el => el.removeAttribute('id'));
    return copyOf.innerHTML;
  }
  function openFootnote(link) {
    const source = $(decodeURIComponent(link.hash.slice(1))), near = side.get(link)?.box; if (!source) return false;
    if (near && !near.hidden) { near.classList.add('lit'); setTimeout(() => near.classList.remove('lit'), 1600); return true; }
    return openNote(link, `${t.note} ${link.textContent}`, noteBody(source));
  }
  // Стихи лежат в отдельном файле страницы. Он загружается заранее, когда связь свободна, и не мешает читать.
  let verses = null, versesOnWay = null;
  const loadVerses = () => versesOnWay ||= fetch(body.dataset.verses).then(answer => { if (!answer.ok) throw answer.status; return answer.json(); }).then(data => { verses = data; }).catch(error => { versesOnWay = null; throw error; });
  function verseCard(mark) {
    const box = document.createElement('div'), [name, places] = verses.cards[mark.dataset.v];
    const add = (tag, text, to = box) => { const el = document.createElement(tag); el.textContent = text; to.append(el); return el; };
    // _слово_ добавлено переводчиком, ^a — знак сноски
    const write = (line, text) => { for (const part of text.split(/(_[^_]+_|\^[a-z])/)) if (/^_./.test(part)) add('i', part.slice(1, -1), line); else if (/^\^./.test(part)) add('sup', part[1], line); else line.append(part); };
    add('strong', name);
    let group = '', to = box, slanted = false;
    verses.layers.forEach(([title, heading, tongue, sign, none, credit], i) => {
      const known = places.map(place => [place, verses.texts[place]?.[i]]).filter(row => row[1]);
      if (!known.length) return;
      const rows = [], seen = new Set();
      for (const [place, list] of known) for (const [at, text, notes, insert] of list) if (!seen.has(at || place)) { seen.add(at || place); rows.push([at || place.split(' ')[0], text, notes, insert, at]); }
      if (!rows.length && !none) return;
      if (heading !== group) { group = heading; to = box; if (heading) { to = add('details', ''); to.toggleAttribute('open', unfolded.has(heading)); add('summary', heading, to); } }
      if (rows.length && title) add('small', title, to);
      if (!rows.length) { add('p', none, to).className = 'aside'; return; }
      // У одного стиха номер нужен, только если в этом тексте он другой. Глава названа там, где она не одна.
      const several = new Set(rows.map(row => row[0].split(':')[0])).size > 1 || rows.some(row => row[4]), signs = [];
      for (const [at, text, notes, insert, other] of rows) {
        const line = add('p', '', to); line.lang = tongue; if (tongue === 'he') line.dir = 'rtl';
        if (rows.length > 1 || other) { const mark = add('sup', several ? at : at.split(':')[1], line); mark.dir = 'ltr'; line.append(' '); }
        write(line, text); if (text.includes('_')) slanted = true;
        (notes || []).forEach((text, i) => { const line = add('p', '', to); line.className = 'aside'; add('sup', 'abcdefgh'[i], line); line.append(text); });
        if (insert) add('p', t.verseInsert.replace('{0}', insert), to).className = 'aside';
        if (sign && text.includes(sign[0]) && !signs.length) signs.push(sign.slice(2).trim());
      }
      signs.forEach(text => { add('p', text, to).className = 'aside'; });
      if (credit) { const [, words, url] = credit.match(/^(.*) (https?:\S+)$/), line = add('p', '', to), link = add('a', words, line); line.className = 'aside'; link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    });
    if (places.at(-1) === '') add('p', '…');
    // Копируется первый из показанных переводов
    const [first, i] = verses.layers.map((layer, i) => [layer, i]).find(([, i]) => places.some(place => verses.texts[place]?.[i]?.length)) || [];
    if (first) {
      const said = places.flatMap(place => verses.texts[place]?.[i] || []).map(row => row[1].replace(/_|\^[a-z]/g, '')).join(' ');
      verseText = `${lang === 'ru' ? `«${said}»` : `“${said}”`} (${name}, ${first[0] || first[1]})\n${address()}`;
      const button = add('button', t.copyVerse); button.type = 'button'; button.className = 'btn btn-small'; button.dataset.verseCopy = '';
    }
    const last = add('p', ''), link = add('a', t.verseAbout, last); last.className = 'aside'; link.href = `/about-${lang}#bible`; if (slanted) link.before(`${t.verseSlanted} `);
    return [name, box.innerHTML];
  }
  let pause = 0;                                                                     // ожидание перед тем, как открыть или закрыть карточку под мышью
  function openVerse(mark, peek = false) {
    clearTimeout(pause);
    if (verses) return openNote(mark, ...verseCard(mark), peek);
    if (peek) return loadVerses().then(() => { if (mark.matches(':hover')) openVerse(mark, true); }, () => {});
    const wait = document.createElement('p'); wait.textContent = t.verseWait;
    openNote(mark, mark.textContent, wait.outerHTML);
    const shown = note.firstChild.firstChild, ready = make => { if (shown.isConnected && note.matches(':popover-open')) { make(); placeNote(); } };      // карточку не закрыли и не открыли в ней другое
    loadVerses().then(() => ready(() => fillNote(...verseCard(mark))), () => ready(() => { note.firstChild.textContent = t.verseFail; }));
  }
  if (body.dataset.verses && HTMLElement.prototype.showPopover) {
    all('.verse').forEach(mark => { mark.tabIndex = 0; mark.setAttribute('role', 'button'); mark.classList.add('ready'); });
    if (!navigator.connection?.saveData) addEventListener('load', () => setTimeout(() => loadVerses().catch(() => {}), 1200));
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.addEventListener('pointerover', event => {
      if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
      const mark = event.target.closest('.verse.ready'), open = note?.matches(':popover-open'); clearTimeout(pause);
      if (mark && mark !== noteFrom && (!open || soft)) pause = setTimeout(() => openVerse(mark, true), 330);
      else if (!mark && open && soft && !event.target.closest('#note')) pause = setTimeout(() => note.hidePopover(), 380);
    });
  }

  // Шкала: карточка у каждого имени, ползунок показывает, кто правил в выбранный год, кнопки меняют вариант текста.
  all('.scale').forEach(figure => {
    const from = Number(figure.dataset.first), to = Number(figure.dataset.last), whole = Math.abs(from - to) || 1, way = from > to ? -1 : 1, units = figure.dataset.units, eras = 'eras' in figure.dataset;
    const rows = all('tbody tr', figure), parts = all('.scale-part', figure), view = figure.querySelector('.scale-view');
    figure.addEventListener('click', event => {
      const item = event.target.closest('[data-row]'); if (!item) return;
      const [years, who, , said] = rows[item.dataset.row].children, box = document.createElement('div');
      const name = document.createElement('strong'), when = document.createElement('p'), more = document.createElement('p');
      name.textContent = who.textContent; when.textContent = `${years.textContent} ${units}`.trim(); more.innerHTML = said.innerHTML;
      box.append(name, when); if (more.textContent.trim()) box.append(more);
      openNote(item, name.textContent, box.innerHTML);
    });
    let part = parts[0], moved = false;
    const ruler = document.createElement('div'), slider = document.createElement('input'), out = document.createElement('output'), line = document.createElement('i');
    ruler.className = 'scale-year no-print'; line.className = 'scale-line'; slider.type = 'range'; slider.min = 0; slider.max = Math.abs(from - to); slider.step = 1; slider.setAttribute('aria-label', t.scaleYear);
    ruler.append(slider, out); view.after(ruler);
    const say = () => {
      const year = from + way * slider.value, names = new Map(), field = part.querySelector('.scale-field'), head = document.createElement('b');
      if (line.parentElement !== field) field.append(line);
      line.style.left = `${slider.value / whole * 100}%`;
      all('[data-row]', part).forEach(item => {
        const a = Number(item.dataset.a), b = Number(item.dataset.b), lane = item.parentElement.dataset.lane;
        const hit = year >= Math.min(a, b) && year <= Math.max(a, b);
        item.classList.toggle('is-now', moved && (item.classList.contains('scale-event') ? year === a : hit));
        if (hit) names.set(lane, [...names.get(lane) || [], rows[item.dataset.row].children[1].textContent]);
      });
      // Если шкала переходит через нашу эру, 1 год до н. э. в ней — это 0, 2 год — это −1.
      const said = eras ? (lang === 'ru' ? (year > 0 ? `${year} год н. э.` : `${1 - year} год до н. э.`) : (year > 0 ? `${year} CE` : `${1 - year} BCE`)) : (lang === 'ru' ? `${year} год ${units}` : /CE$/.test(units) ? `${year} ${units}` : `Year ${year} ${units}`).trim();
      head.textContent = said + ': ';
      const text = [...names].map(([lane, who]) => (lane ? `${lane} — ` : '') + who.join(', ')).join('; ');
      out.replaceChildren(head, text ? text + '.' : t.scaleEmpty + '.'); slider.setAttribute('aria-valuetext', said);
    };
    slider.addEventListener('input', () => { moved = true; say(); const at = part.querySelector('.scale-field').scrollWidth * slider.value / whole; if (at < view.scrollLeft + 30 || at > view.scrollLeft + view.clientWidth - 30) view.scrollLeft = at - view.clientWidth / 2; });
    view.addEventListener('pointermove', event => { if (event.pointerType !== 'mouse') return; moved = true; const box = part.querySelector('.scale-field').getBoundingClientRect(); slider.value = Math.round((event.clientX - box.left) / box.width * whole); say(); });
    if (parts.length > 1) {
      const choice = document.createElement('div'); choice.className = 'scale-kinds no-print'; choice.setAttribute('role', 'group');
      parts.forEach(one => {
        const name = one.querySelector('.scale-kind'), button = document.createElement('button'); if (name) name.hidden = true;
        button.type = 'button'; button.textContent = name?.textContent || String(choice.children.length + 1); choice.append(button);
        button.addEventListener('click', () => { all('.is-now', part).forEach(el => el.classList.remove('is-now')); part = one; parts.forEach((x, i) => { x.hidden = x !== one; choice.children[i].setAttribute('aria-pressed', String(x === one)); }); say(); });
      });
      view.before(choice); choice.firstChild.click();
    }
    // Сначала ползунок стоит на годе, в который пересекается больше всего полос
    const busy = Array.from({length: Math.abs(from - to) + 1}, (_, i) => all('.scale-bar', part).filter(bar => { const year = from + way * i; return year > Math.min(bar.dataset.a, bar.dataset.b) && year < Math.max(bar.dataset.a, bar.dataset.b); }).length), most = busy.filter(n => n === Math.max(...busy)).length;
    let left = Math.floor(most / 2); slider.value = most > whole ? Math.round(whole / 2) : busy.findIndex(n => n === Math.max(...busy) && left-- <= 0);
    say(); view.scrollLeft = part.querySelector('.scale-field').scrollWidth * slider.value / whole - view.clientWidth / 2;
  });

  // Окно со схемой.
  const dialog = $('chart-dialog');
  let openChart = null, closeChart = null;
  if (dialog) {
    const openers = all('#article-body [data-chart]'), charts = [...new Map(openers.map(a => [a.dataset.chart, a])).values()];
    const view = $('chart-viewport'), large = $('chart-large'), notes = $('chart-caption').parentElement;
    let index = 0, scale = 1, base = 600, opener = null;
    const apply = () => {
      large.style.width = `${Math.round(base * scale)}px`; large.style.height = 'auto';
      $('zoom-reset').textContent = `${Math.round(scale * 100)}%`; $('zoom-reset').setAttribute('aria-label', `${$('zoom-reset').textContent}, ${t.zoomReset}`);
      $('zoom-out').disabled = scale <= 1; $('zoom-in').disabled = scale >= 4; view.style.cursor = scale > 1 ? 'grab' : '';
    };
    const fit = () => {
      if (!large.naturalWidth || !large.naturalHeight) return;
      const padding = innerWidth <= 640 ? 16 : 32;
      base = Math.max(1, Math.floor(Math.min(large.naturalWidth, view.clientWidth - padding, (view.clientHeight - padding) * large.naturalWidth / large.naturalHeight)));
      apply();
      for (const el of [notes, $('chart-title')]) el.scrollHeight > el.clientHeight + 2 ? el.tabIndex = 0 : el.removeAttribute('tabindex');
    };
    const show = () => {
      const a = charts[index], figure = a.closest('figure'), said = name => figure.querySelector(name)?.textContent || '', control = document.activeElement;
      const src = a.dataset.small && innerWidth <= 640 ? a.dataset.small : a.getAttribute('href');
      if (history.state?.chart && history.state.chart !== a.dataset.chart) history.replaceState({...history.state, chart: a.dataset.chart}, '');
      scale = 1; $('chart-title').textContent = a.dataset.title; $('chart-caption').textContent = [said('.chart-caption'), said('.chart-legend')].filter(Boolean).join(' ');
      notes.scrollTop = $('chart-title').scrollTop = 0; $('chart-count').textContent = `${index + 1} / ${charts.length}`;
      ['chart-prev', 'chart-next', 'chart-count'].forEach(id => { $(id).hidden = charts.length < 2; });
      $('chart-prev').disabled = index === 0; $('chart-next').disabled = index === charts.length - 1;
      $('chart-original').href = src; $('chart-original').hidden = large.hidden = $('zoom-reset').disabled = false;
      large.alt = a.querySelector('img')?.alt || ''; large.onload = fit;
      large.onerror = () => { large.hidden = $('chart-original').hidden = true; $('chart-caption').textContent = `${t.chartMissing} ${$('chart-caption').textContent}`; ['zoom-in', 'zoom-out', 'zoom-reset'].forEach(id => { $(id).disabled = true; }); };
      large.src = src; apply(); view.scrollTo(0, 0);
      if (control?.disabled && ['chart-prev', 'chart-next'].includes(control.id)) view.focus({preventScroll: true});
      if (large.complete && large.naturalWidth) requestAnimationFrame(fit);
    };
    openChart = (a, past = false) => {
      index = charts.findIndex(x => x.dataset.chart === a.dataset.chart); if (index < 0) return;
      if (!past) history.pushState({...history.state, chart: a.dataset.chart, from: openers.indexOf(a)}, '');
      opener = a; dialog.showModal(); body.style.overflow = 'hidden'; show(); $('chart-close').focus();
    };
    closeChart = (past = false) => {
      if (!dialog.open) return;
      const back = !past && history.state?.chart;
      dialog.close(); body.style.overflow = ''; if (opener?.isConnected) opener.focus({preventScroll: true}); opener = null;
      if (back) history.back();
    };
    // Точка под пальцем или курсором остаётся на месте.
    const zoom = (next, x = view.getBoundingClientRect().left + view.clientWidth / 2, y = view.getBoundingClientRect().top + view.clientHeight / 2) => {
      const box = large.getBoundingClientRect(), px = (x - box.left) / (box.width || 1), py = (y - box.top) / (box.height || 1);
      scale = Math.max(1, Math.min(4, next)); apply();
      const now = large.getBoundingClientRect(); view.scrollLeft += now.left + px * now.width - x; view.scrollTop += now.top + py * now.height - y;
    };
    const twice = (x, y) => zoom(scale > 1 ? 1 : 2, x, y);
    $('chart-close').addEventListener('click', () => closeChart());
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeChart(); });
    dialog.addEventListener('click', event => { if (event.target === dialog) closeChart(); });
    $('chart-prev').addEventListener('click', () => { if (index > 0) { index--; show(); } });
    $('chart-next').addEventListener('click', () => { if (index < charts.length - 1) { index++; show(); } });
    $('zoom-in').addEventListener('click', () => zoom(scale + .5));
    $('zoom-out').addEventListener('click', () => zoom(scale - .5));
    $('zoom-reset').addEventListener('click', () => { scale = 1; fit(); view.scrollTo(0, 0); });
    // Мышь двигает увеличенную схему, двойное нажатие меняет 100 % на 200 % и обратно.
    let grip = null, tap = null, byMouse = false;
    view.addEventListener('pointerdown', event => {
      const box = view.getBoundingClientRect(); byMouse = event.pointerType === 'mouse';
      if (event.pointerType !== 'mouse') { tap = {...(tap?.done && event.timeStamp - tap.time < 320 && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 32 ? {second: true} : {}), x: event.clientX, y: event.clientY, time: event.timeStamp}; return; }
      if (event.button || scale <= 1 || event.clientX - box.left > view.clientWidth || event.clientY - box.top > view.clientHeight) return;
      grip = {x: event.clientX + view.scrollLeft, y: event.clientY + view.scrollTop}; view.setPointerCapture(event.pointerId);
    });
    view.addEventListener('pointermove', event => { if (grip) view.scrollTo(grip.x - event.clientX, grip.y - event.clientY); });
    view.addEventListener('pointerup', event => {
      grip = null;
      if (event.pointerType === 'mouse' || !tap) return;
      const still = event.isPrimary && event.timeStamp - tap.time < 300 && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 12;
      if (still && tap.second) { tap = null; twice(event.clientX, event.clientY); } else tap = still ? {...tap, done: true, second: false} : null;
    });
    view.addEventListener('pointercancel', () => { grip = tap = null; });
    // Щипок двумя пальцами. Одним пальцем увеличенную схему двигает сам браузер.
    let pinch = null;
    const spread = event => { const [a, b] = event.touches; return [Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2]; };
    view.addEventListener('touchstart', event => { if (event.touches.length === 2) { event.preventDefault(); tap = null; pinch = [spread(event)[0], scale]; } }, {passive: false});
    view.addEventListener('touchmove', event => { if (pinch && event.touches.length === 2) { event.preventDefault(); const [far, x, y] = spread(event); zoom(pinch[1] * far / pinch[0], x, y); } }, {passive: false});
    ['touchend', 'touchcancel'].forEach(name => view.addEventListener(name, event => { if (event.touches.length < 2) pinch = null; }));
    view.addEventListener('dblclick', event => { if (byMouse) twice(event.clientX, event.clientY); });
    dialog.addEventListener('keydown', event => {
      const key = {'+': 'zoom-in', '=': 'zoom-in', '-': 'zoom-out', '0': 'zoom-reset', ...(scale <= 1 && charts.length > 1 ? {ArrowLeft: 'chart-prev', ArrowRight: 'chart-next'} : {})}[event.key];
      if (key && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); $(key).click(); return; }
      if (event.key !== 'Tab') return;
      const stops = all('button:not([disabled]),a[href],[tabindex="0"]', dialog).filter(el => !el.hidden && el.getClientRects().length), first = stops[0], last = stops.at(-1);
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
    });
    addEventListener('resize', () => { if (dialog.open) fit(); });
    const fromHistory = () => {
      const id = history.state?.chart, a = [openers[history.state?.from], ...openers].find(x => x && x.dataset.chart === id);
      if (id && a && !dialog.open) openChart(a, true); else if (!id) closeChart(true);
    };
    addEventListener('popstate', fromHistory);
    if (history.state?.chart) fromHistory();
  }

  // Запись статьи. Пока не нажали кнопку, звук не скачивается.
  const listen = $('listen');
  if (listen) {
    const audio = $('recording'), button = $('play-article'), panel = $('audio-panel'), part = $('audio-part'), problem = $('audio-error'), speed = $('audio-speed');
    const title = button.querySelector('.play-title'), icon = button.querySelector('.play-icon'), time = button.querySelector('.play-time');
    const file = listen.dataset.src, key = 'eradatum-audio-' + file.replace(/^\/|\?.*$/g, '');
    const clock = sec => `${Math.floor(sec / 60)}:${String(Math.floor(sec) % 60).padStart(2, '0')}`;
    let length = Number(listen.dataset.length) || 0, start = Math.max(0, Number(read(key)) || 0), pending = start > 1 ? start : 0, last = -1, attempt = 0;
    const label = () => {
      const paused = audio.paused || audio.ended, at = audio.ended ? 0 : pending || audio.currentTime;
      title.textContent = paused ? at >= 1 ? t.resume : t.listen : t.pause; icon.classList.toggle('playing', !paused);
      time.textContent = [at >= 1 && paused ? clock(at) : '', length ? clock(length) : ''].filter(Boolean).join(' / ');
      button.setAttribute('aria-label', title.textContent + (length ? ', ' + clock(length) : ''));
    };
    const keep = force => { if (!audio.readyState || pending) return; const now = audio.ended ? 0 : Math.floor(audio.currentTime); if (force || Math.abs(now - last) >= 4) { save(key, String(now)); last = now; } };
    const seek = () => { if (!audio.readyState) return; if (pending > 0 && pending < audio.duration) audio.currentTime = pending; pending = 0; };
    const failed = () => { problem.textContent = t.audioError; problem.hidden = false; label(); };
    const showPart = () => { if (!part || pending) return; let now = 0; for (const option of part.options) if (Number(option.value) <= audio.currentTime + .04) now = option.index; if (part.selectedIndex !== now) part.selectedIndex = now; };
    const rate = Number(read('eradatum-speed'));
    audio.addEventListener('ratechange', () => {
      const n = audio.playbackRate; if (![...speed.options].some(option => Number(option.value) === n)) speed.add(new Option(n.toLocaleString(lang) + '×', String(n)));
      speed.value = String(n); save('eradatum-speed', String(n));
    });
    if (rate >= .25 && rate <= 4) audio.defaultPlaybackRate = audio.playbackRate = rate;
    speed.addEventListener('change', () => { audio.playbackRate = Number(speed.value); });
    const jump = sec => { if (audio.readyState) audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + sec)); };
    $('rewind').addEventListener('click', () => jump(-10));
    for (const [name, sec] of [['seekbackward', -10], ['seekforward', 10]]) try { navigator.mediaSession.setActionHandler(name, () => jump(sec)); } catch (_) {}      // кнопки на экране блокировки
    audio.addEventListener('loadedmetadata', () => { if (Number.isFinite(audio.duration)) length = audio.duration; seek(); label(); });
    audio.addEventListener('error', failed);
    audio.addEventListener('play', () => {
      problem.hidden = true; label();
      const cover = document.querySelector('.article-cover img');
      if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({title: document.querySelector('h1').textContent, artist: 'Eradatum', artwork: cover ? [{src: cover.currentSrc || cover.src}] : []});
    });
    audio.addEventListener('pause', () => { keep(true); label(); });
    audio.addEventListener('ended', () => { keep(true); label(); showPart(); });
    audio.addEventListener('timeupdate', () => { keep(false); showPart(); if (audio.paused) label(); });
    audio.addEventListener('seeked', () => { keep(true); label(); showPart(); });
    part?.addEventListener('change', () => { pending = Number(part.value); if (pending === 0 && audio.readyState) audio.currentTime = 0; else seek(); });
    button.addEventListener('click', () => {
      const action = ++attempt;
      if (!audio.paused) { audio.pause(); return; }
      panel.hidden = false; button.setAttribute('aria-expanded', 'true'); problem.hidden = true;
      if (!audio.hasAttribute('src') || audio.error) { audio.defaultPlaybackRate = Number(speed.value); audio.src = file; }
      audio.play().catch(err => { if (action === attempt && err.name !== 'AbortError') failed(); });
    });
    addEventListener('pagehide', () => keep(true));
    document.addEventListener('visibilitychange', () => { if (document.hidden) keep(true); });
    label();
  }

  // Где остановились. Раздел запоминается на этом устройстве, и в следующий раз статья предлагает вернуться к нему.
  if (article && heads.length > 2) {
    const placeKey = 'eradatum-place:' + location.pathname, was = heads.find(head => head.id && head.id === read(placeKey));
    if (was && was !== heads[0] && !location.hash && !returned) {
      const link = document.createElement('a'); link.className = 'resume'; link.href = '#' + was.id;
      link.textContent = t.resumeAt.replace('{0}', was.getAttribute('aria-label') || was.textContent.trim());
      link.addEventListener('click', () => setTimeout(() => link.remove())); $('read-tools').append(link);
    }
    const keepPlace = () => {
      const end = article.getBoundingClientRect().bottom < innerHeight, id = readingSection();
      if (end) { try { localStorage.removeItem(placeKey); } catch (_) {} } else if (id && scrollY > innerHeight / 2) save(placeKey, id);
    };
    addEventListener('pagehide', keepPlace); document.addEventListener('visibilitychange', () => { if (document.hidden) keepPlace(); });
  }

  // Поиск по всем статьям открывается кнопкой вверху, клавишами Ctrl+K и «/».
  const finder = $('search-dialog');
  let openFinder = null;
  if (finder) {
    const input = $('search-all'), out = $('search-found'); let tool = null, list = [], find = null, loading = null, timer = 0;
    const show = () => {
      const term = input.value.trim(); if (term && !find) return; out.replaceChildren(); if (!term) return;
      const ids = find(term), rows = list.filter(item => ids.has(item.id));
      if (!rows.length) { const empty = document.createElement('p'); empty.textContent = `${t.noResults} ${t.noResultsHelp}`; out.append(empty); return; }
      for (const item of rows) {
        const link = document.createElement('a'), line = document.createElement('small'), [before, word, after] = tool.around(item.text, term);
        link.href = `/${item.id}-${lang}`; link.textContent = item.title; line.append(before);
        if (word) { const mark = document.createElement('mark'); mark.textContent = word; line.append(mark, after); }
        link.append(line); out.append(link);
      }
    };
    const load = () => loading ||= Promise.all([import('./search.js?v=f38c9486'), fetch(finder.dataset.index).then(answer => answer.json())]).then(([module, items]) => { tool = module; list = items; find = module.prepare(items, lang); show(); }).catch(() => { loading = null; if (input.value.trim()) out.textContent = t.searchFail; });
    openFinder = () => { if (finder.open) return; finder.showModal(); load(); input.focus(); input.select(); };
    $('search-open').addEventListener('click', openFinder); $('search-close').addEventListener('click', () => finder.close());
    finder.addEventListener('click', event => { if (event.target === finder) finder.close(); });
    input.addEventListener('input', () => { load(); clearTimeout(timer); timer = setTimeout(show, 90); });
    finder.querySelector('form').addEventListener('submit', event => { event.preventDefault(); out.querySelector('a')?.click(); });
    finder.addEventListener('keydown', event => {
      const step = {ArrowDown: 1, ArrowUp: -1}[event.key], links = [input, ...all('a', out)]; if (!step) return;
      event.preventDefault(); links[Math.max(0, Math.min(links.length - 1, links.indexOf(document.activeElement) + step))].focus();
    });
  }

  // Список статей: поиск и кнопки тем. Полный поиск загружается, когда читатель нажал на поле.
  const grid = $('article-results');
  if (grid && ($('search-form') || grid.children.length > 13)) {
    const cards = all('.article-card', grid), field = $('search-input'), clear = $('search-clear'), picks = all('[data-theme-pick]');
    let theme = '', full = null, loading = null, timer = 0, limit = 13;
    const more = document.createElement('button'); more.type = 'button'; more.className = 'btn show-more'; more.textContent = t.moreCards; more.hidden = true; grid.after(more);
    more.addEventListener('click', () => { const next = limit; limit += 12; show(); cards[next]?.querySelector('h3 a').focus({preventScroll: true}); });
    const plain = text => text.toLowerCase().replace(/ё/g, 'е');
    const load = () => loading ||= Promise.all([import('./search.js?v=f38c9486'), fetch(field.dataset.index).then(answer => answer.json())]).then(([tool, list]) => { full = tool.prepare(list, lang); show(); }).catch(() => { loading = null; });
    const show = () => {
      const term = field ? field.value.trim() : '', ids = term && full ? full(term) : null;
      const found = cards.filter(card => (!theme || card.dataset.theme === theme) && (!term || (ids ? ids.has(card.dataset.id) : plain(term).split(/\s+/).every(word => plain(card.textContent).includes(word)))));
      const part = term || theme ? found : found.slice(0, limit);
      more.hidden = part.length === found.length;
      part.forEach((card, i) => { card.classList.toggle('first', !i); card.classList.toggle('short', !!i); });
      if (part.length) grid.replaceChildren(...part);
      else { const empty = document.createElement('div'); empty.className = 'empty-state'; empty.innerHTML = '<h2></h2><p></p>'; empty.children[0].textContent = t.noResults; empty.children[1].textContent = t.noResultsHelp; grid.replaceChildren(empty); }
      $('result-count').textContent = term ? `${t.searchCount} ${found.length}` : '';
      $('result-count').classList.toggle('sr-only', !!term && !found.length);
      if (clear) clear.hidden = !field.value;
    };
    if (field) {
      $('search-form').addEventListener('submit', event => event.preventDefault());
      field.addEventListener('focus', load);
      field.addEventListener('input', () => { load(); clearTimeout(timer); timer = setTimeout(show, 120); });
      clear.addEventListener('click', () => { field.value = ''; show(); field.focus(); });
    }
    const pick = name => { theme = name; picks.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themePick === name))); show(); };
    picks.forEach(button => button.addEventListener('click', () => pick(button.dataset.themePick)));
    if (cards.length > limit) show();
    // Запрос и тема остаются в памяти вкладки: после возврата назад список такой же, каким его оставили.
    const listKey = 'eradatum-list:' + location.pathname;
    addEventListener('pagehide', () => { try { sessionStorage.setItem(listKey, JSON.stringify([field?.value || '', theme])); } catch (_) {} });
    if (returned) {
      let [query, name] = ['', '']; try { [query, name] = JSON.parse(sessionStorage.getItem(listKey) || '["",""]'); } catch (_) {}
      if (field && query) { field.value = query; load(); }
      if (query || name) pick(picks.some(button => button.dataset.themePick === name) ? name : '');
    }
  }

  // Счётчик посещений работает, только если его адрес указан в настройках. Содержимое поиска ему не передаётся.
  const counter = body.dataset.counter, ref = new URL(location.href).searchParams.get('ref'), source = ['yt', 'tg'].includes(ref) ? ref : '';
  if (ref !== null) { const clean = new URL(location.href); clean.searchParams.delete('ref'); history.replaceState(history.state, '', clean.href); }
  function count(event = '') {
    if (!counter || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
    let from = source === 'yt' ? 'https://www.youtube.com/' : source === 'tg' ? 'https://t.me/' : '';
    try { const u = new URL(document.referrer); if (!from && u.origin !== location.origin) from = u.origin + '/'; } catch (_) {}
    const u = new URL(counter), path = root.dataset.lost ? '/404' : location.pathname, set = (key, value) => u.searchParams.set(key, value);
    set('p', event ? `/event${path}/${event}` : path); set('t', event ? `${lang}: ${event}` : document.title); set('e', String(!!event));
    set('r', event ? '' : from); set('q', !event && source ? `ref=${source}` : ''); set('rnd', `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    const dot = new Image(1, 1); dot.referrerPolicy = 'no-referrer'; dot.src = u.href;
  }
  count();
  document.addEventListener('auxclick', event => { const link = event.target.closest?.('[data-track]'); if (event.button === 1 && link) count(link.dataset.track); });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !$('copy-fallback').hidden) $('copy-fallback-close').click();
    if (event.key === 'Escape' && nav.classList.contains('is-open')) { menu.click(); menu.focus(); }
    const typing = event.target.closest?.('input,select,textarea,[contenteditable]') || document.querySelector('dialog[open]');
    if (openFinder && ((event.code === 'KeyK' && (event.ctrlKey || event.metaKey) && !event.altKey) || (event.key === '/' && !typing))) { event.preventDefault(); openFinder(); }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches?.('.verse.ready')) { event.preventDefault(); openVerse(event.target); }
  });
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null; if (!target) return;
    const near = name => target.closest(name), usual = !event.button && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
    if (near('[data-track]')) count(near('[data-track]').dataset.track);
    if (near('a[data-language]')) syncSection();
    if (near('.note-toc a')) { note?.hidePopover(); return; }
    if (usual && near('#article-body a[href^="#fn-"]') && openFootnote(near('a'))) { event.preventDefault(); return; }
    if (near('.verse.ready')) { openVerse(near('.verse')); return; }
    if (usual && openChart && near('[data-chart]')) { event.preventDefault(); openChart(near('[data-chart]')); return; }
    if (near('[data-size]')) { const value = near('[data-size]').dataset.size; keepLine(() => setSize(value)); save('eradatum-text-size', value); return; }
    if (near('[data-look]')) { const value = near('[data-look]').dataset.look; save('eradatum-view', value); setLook(value); return; }
    if (near('[data-verse-copy]')) { copy(verseText, near('button'), t.verseCopied); return; }
    if (near('[data-copy-section]')) { copy(`${address()}#${encodeURIComponent(near('[data-copy-section]').dataset.copySection)}`, near('button')); return; }
    if (near('[data-share]')) { share(near('[data-share]')); return; }
    if (near('[data-cite]')) { copy($('citation').textContent, near('[data-cite]')); return; }
    if (near('[data-print]')) printPage();
  });
})();
