/* iDT Старт — движок блоков теории: схемы, графики, карточки, интерактивы, калькуляторы.
   Формат блоков — CONTENT_SPEC.md. Использует esc / shuffle / haptic / toast / copy / mascotSVG из index.html. */

let BLK = [];          // все блоки открытого раздела (индекс = номер блока)
const BST = {};        // состояние интерактивов по индексу блока

const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
const fmtNum = v => (Math.abs(v) >= 10000 ? Math.round(v).toLocaleString('ru-RU') : String(+(+v).toFixed(2)).replace('.', ','));
const fmtT = n => (isFinite(n) ? Math.round(n).toLocaleString('ru-RU') : '—') + ' ₸';
const pct = (n, d = 1) => (isFinite(n) ? (+n).toFixed(d).replace('.', ',') : '—') + '%';

const AI_LINKS = [['Claude', 'https://claude.ai/new'], ['ChatGPT', 'https://chatgpt.com/'], ['Алиса', 'https://alice.yandex.ru/'], ['GigaChat', 'https://giga.chat/'], ['Perplexity', 'https://www.perplexity.ai/']];
const WHO = { me: 'Влада', ai: 'ИИ', client: 'Клиент', brand: 'Бренд', bot: 'Бот' };

function setBlocks(blocks){ BLK = blocks; for (const k in BST) delete BST[k]; }
function renderRange(from, to){ let h = ''; for (let i = from; i < to; i++) h += blockHTML(BLK[i], i); return '<div class="blk">' + h + '</div>'; }

function blockHTML(b, i){
  if (!b) return '';
  switch (b.t) {
    case 'p': return `<p class="b-p">${md(b.x)}</p>`;
    case 'h': return `<h3 class="b-h">${esc(b.x)}</h3>`;
    case 'note': return `<div class="b-note"><span class="kick">${esc(b.k || 'Важно')}</span><p>${md(b.x)}</p></div>`;
    case 'tip': return `<div class="b-tip">${mascotSVG('tipm', 'happy')}<div class="bub">${md(b.x)}</div></div>`;
    case 'list': { const tag = b.ordered ? 'ol' : 'ul'; return `<${tag} class="b-list ${b.ordered ? 'ord' : ''}">${(b.items || []).map(x => `<li><span>${md(x)}</span></li>`).join('')}</${tag}>`; }
    case 'term': return `<div class="b-term"><span class="kick">Словарик</span>${(b.items || []).map(([t, d]) => `<details><summary>${esc(t)}<i>+</i></summary><p>${md(d)}</p></details>`).join('')}</div>`;
    case 'flow': return `<div class="b-flow"><div class="steps-row">${b.steps.map((s, k) => `<button class="fs ${k === 0 ? 'on' : ''}" data-act="flow" data-b="${i}" data-k="${k}"><em>${String(k + 1).padStart(2, '0')}</em>${esc(s.n)}</button>`).join('<span class="arr">→</span>')}</div><div class="fd" id="fd${i}"><b>${esc(b.steps[0].n)}</b>${md(b.steps[0].d)}</div><p class="hint">Нажимай на шаги</p></div>`;
    case 'layers': return `<div class="b-layers">${b.items.map(([n, d], k) => `${k ? '<div class="ly-arr">↓</div>' : ''}<div class="ly"><b>${esc(n)}</b><span>${md(d)}</span></div>`).join('')}</div>`;
    case 'compare': return `<div class="b-cmp"><table><thead><tr>${b.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((c, k) => k ? `<td>${md(c)}</td>` : `<th>${md(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'ba': return `<div class="b-ba">${b.title ? `<p class="qq">${esc(b.title)}</p>` : ''}<div class="ba-c bad"><span class="kick">Было</span><p>${md(b.bad)}</p></div><div class="ba-c good"><span class="kick">Стало</span><p>${md(b.good)}</p></div>${b.why ? `<p class="ba-why">${md(b.why)}</p>` : ''}</div>`;
    case 'book': return `<div class="b-book"><div class="spine"><span>${esc(b.author)}</span></div><div><span class="kick">Полка · книга</span><p class="bt">${esc(b.title)}</p><p class="ba-a">${esc(b.author)}</p><p>${md(b.idea)}</p>${b.use ? `<p class="use"><b>Применяй:</b> ${md(b.use)}</p>` : ''}</div></div>`;
    case 'chart': {
      const max = Math.max(...b.data.map(d => d[1])) || 1;
      return `<figure class="b-chart"><figcaption>${esc(b.title)}</figcaption>${b.data.map(([l, v], k) => `<div class="cr"><span class="cl">${esc(l)}</span><span class="cb"><i style="--w:${(v / max * 100).toFixed(1)}%;--d:${k * 90}ms" class="${v === max ? 'mx' : ''}"></i></span><span class="cv">${fmtNum(v)}${esc(b.unit || '')}</span></div>`).join('')}${b.note ? `<p class="cn">${esc(b.note)}</p>` : ''}</figure>`;
    }
    case 'line': return `<figure class="b-chart">${lineSVG(b)}${b.note ? `<p class="cn">${esc(b.note)}</p>` : ''}</figure>`;
    case 'donut': return `<figure class="b-chart">${donutSVG(b)}${b.note ? `<p class="cn">${esc(b.note)}</p>` : ''}</figure>`;
    case 'funnel': return `<figure class="b-chart"><figcaption>${esc(b.title)}</figcaption>${funnelHTML(b.steps, b.unit)}${b.note ? `<p class="cn">${esc(b.note)}</p>` : ''}</figure>`;
    case 'chat': return `<div class="b-chat">${b.msgs.map(m => `<div class="msg ${m.who}"><span>${esc(WHO[m.who] || m.who)}</span><p>${md(m.x)}</p></div>`).join('')}<p class="hint">Пример переписки</p></div>`;
    case 'prompt': return `<div class="b-prompt"><div class="ph"><span class="kick">Промпт · попробуй сама</span><button data-act="copyprompt" data-b="${i}">Копировать</button></div>${b.title ? `<p class="qq">${esc(b.title)}</p>` : ''}<pre>${esc(b.x)}</pre>${b.note ? `<p class="cn">${md(b.note)}</p>` : ''}<div class="ailinks"><span>Открыть:</span>${AI_LINKS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener" data-act="copyprompt" data-b="${i}" data-quiet="1">${n}</a>`).join('')}</div></div>`;
    case 'check': {
      BST[i] = { map: shuffle(b.a.map((_, k) => k)) };
      return `<div class="b-int"><span class="kick">Проверь себя</span><p class="qq">${esc(b.q)}</p><div class="opts">${BST[i].map.map(k => `<button class="opt" data-act="bcheck" data-b="${i}" data-k="${k}">${esc(b.a[k])}</button>`).join('')}</div><div id="bfb${i}"></div></div>`;
    }
    case 'fill': {
      BST[i] = { map: shuffle(b.a.map((_, k) => k)) };
      return `<div class="b-int"><span class="kick">Вставь пропуск</span><p class="qq">${esc(b.q)}</p><p class="fillx" id="fx${i}">${fillText(b.x, null)}</p><div class="chips">${BST[i].map.map(k => `<button class="chip" data-act="bfill" data-b="${i}" data-k="${k}">${esc(b.a[k])}</button>`).join('')}</div><div id="bfb${i}"></div></div>`;
    }
    case 'reveal': return `<div class="b-int"><span class="kick">Подумай, потом открой</span><p class="qq">${esc(b.q)}</p><button class="btn ghost" data-act="reveal" data-b="${i}">Показать ответ</button><div class="ra" id="ra${i}" hidden><p>${md(b.x)}</p></div></div>`;
    case 'sort': BST[i] = { left: shuffle(b.items.map((_, k) => k)), placed: {}, sel: null, err: 0 }; return `<div class="b-int" id="bs${i}">${sortInner(b, i)}</div>`;
    case 'match': BST[i] = { L: shuffle(b.pairs.map((_, k) => k)), R: shuffle(b.pairs.map((_, k) => k)), done: {}, sel: null, err: 0 }; return `<div class="b-int" id="bm${i}">${matchInner(b, i)}</div>`;
    case 'calc': return `<div class="b-int b-calc" id="bc${i}">${calcHTML(b.id, i)}</div>`;
    default: return '';
  }
}

const fillText = (x, word) => esc(x).replace('___', `<span class="gap ${word ? 'on' : ''}">${word ? esc(word) : '&nbsp;'.repeat(8)}</span>`);

function sortInner(b, i){
  const st = BST[i], done = Object.keys(st.placed).length === b.items.length;
  return `<span class="kick">Разложи по корзинам</span><p class="qq">${esc(b.q)}</p>
    <div class="chips">${st.left.filter(k => !(k in st.placed)).map(k => `<button class="chip ${st.sel === k ? 'sel' : ''}" data-act="sortitem" data-b="${i}" data-k="${k}">${esc(b.items[k][0])}</button>`).join('') || (done ? `<p class="okmsg">Всё разложено${st.err ? ' · ошибок: ' + st.err : ' с первого раза'}</p>` : '')}</div>
    <div class="buckets" style="grid-template-columns:repeat(${Math.min(b.buckets.length, 2)},1fr)">${b.buckets.map((bk, j) => `<button class="bucket" data-act="sortbucket" data-b="${i}" data-j="${j}"><b>${esc(bk)}</b>${Object.entries(st.placed).filter(([, v]) => v === j).map(([k]) => `<span>${esc(b.items[k][0])}</span>`).join('')}</button>`).join('')}</div>
    ${!done ? `<p class="hint">${st.sel == null ? 'Выбери карточку, потом корзину' : 'Теперь нажми на корзину'}</p>` : ''}`;
}

function matchInner(b, i){
  const st = BST[i], n = b.pairs.length, all = Object.keys(st.done).length === n;
  const col = (side, order) => order.map(k => {
    const d = k in st.done, sel = st.sel && st.sel[0] === side && st.sel[1] === k;
    return `<button class="mt ${d ? 'ok' : ''} ${sel ? 'sel' : ''}" data-act="match" data-b="${i}" data-s="${side}" data-k="${k}" ${d ? 'disabled' : ''}>${esc(b.pairs[k][side === 'L' ? 0 : 1])}</button>`;
  }).join('');
  return `<span class="kick">Соедини пары</span><p class="qq">${esc(b.q)}</p><div class="mgrid"><div>${col('L', st.L)}</div><div>${col('R', st.R)}</div></div>
    ${all ? `<p class="okmsg">Все пары собраны${st.err ? ' · ошибок: ' + st.err : ' без ошибок'}</p>` : '<p class="hint">Нажми слева, потом справа</p>'}`;
}

/* ── Графики ── */
function lineSVG(b){
  const W = 320, H = 170, pl = 8, pr = 8, pt = 14, pb = 26;
  const all = b.series.flatMap(s => s.data), max = Math.max(...all), min = Math.min(0, ...all), n = b.labels.length;
  const x = k => pl + (W - pl - pr) * (n === 1 ? .5 : k / (n - 1)), y = v => pt + (H - pt - pb) * (1 - (v - min) / ((max - min) || 1));
  const grid = [0, .5, 1].map(f => `<line x1="${pl}" x2="${W - pr}" y1="${pt + (H - pt - pb) * f}" y2="${pt + (H - pt - pb) * f}" class="lg"/>`).join('');
  const lines = b.series.map((s, si) => {
    const pts = s.data.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const last = s.data.length - 1;
    return `<polyline points="${pts}" class="ln ${si ? 'l2' : 'l1'}" pathLength="1"/>${s.data.map((v, k) => `<circle cx="${x(k).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${k === last ? 3.6 : 2.4}" class="${si ? 'c2' : 'c1'}"/>`).join('')}<text x="${x(last) - 2}" y="${y(s.data[last]) - 8}" text-anchor="end" class="lv ${si ? 'l2t' : ''}">${fmtNum(s.data[last])}${esc(b.unit || '')}</text>`;
  }).join('');
  const lbl = b.labels.map((l, k) => (n <= 7 || k % 2 === 0 || k === n - 1) ? `<text x="${x(k)}" y="${H - 8}" text-anchor="${k === 0 ? 'start' : k === n - 1 ? 'end' : 'middle'}" class="lx">${esc(l)}</text>` : '').join('');
  const legend = b.series.length > 1 ? `<div class="legend">${b.series.map((s, si) => `<span><i class="${si ? 'l2' : 'l1'}"></i>${esc(s.n)}</span>`).join('')}</div>` : '';
  return `<figcaption>${esc(b.title)}</figcaption>${legend}<svg viewBox="0 0 ${W} ${H}" class="lsvg">${grid}${lines}${lbl}</svg>`;
}
const DONUT_COL = ['#C6FF3C', '#F5F5F0', '#9A9C94', '#5B5D56', '#33342F'];
function donutSVG(b){
  const tot = b.data.reduce((a, d) => a + d[1], 0) || 1, R = 42, C = 2 * Math.PI * R;
  let off = 0;
  const sorted = b.data.map((d, k) => [d, k]).sort((a, c) => c[0][1] - a[0][1]);
  const colOf = {}; sorted.forEach(([, k], r) => colOf[k] = DONUT_COL[Math.min(r, 4)]);
  const arcs = b.data.map(([, v], k) => { const len = v / tot * C; const s = `<circle r="${R}" cx="60" cy="60" fill="none" stroke="${colOf[k]}" stroke-width="16" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 60 60)" class="arc" style="--d:${k * 120}ms"/>`; off += len; return s; }).join('');
  const top = sorted[0][0];
  return `<figcaption>${esc(b.title)}</figcaption><div class="donut"><svg viewBox="0 0 120 120">${arcs}<text x="60" y="58" text-anchor="middle" class="dv">${Math.round(top[1] / tot * 100)}%</text><text x="60" y="74" text-anchor="middle" class="dl">${esc(top[0].length > 12 ? top[0].slice(0, 11) + '…' : top[0])}</text></svg>
    <div class="dleg">${b.data.map(([l, v], k) => `<span><i style="background:${colOf[k]}"></i>${esc(l)}<b>${Math.round(v / tot * 100)}%</b></span>`).join('')}</div></div>`;
}
function funnelHTML(steps, unit){
  const max = Math.max(...steps.map(s => s[1])) || 1;
  return `<div class="fun">${steps.map(([l, v], k) => {
    const w = Math.max(18, v / max * 100), conv = k ? (steps[k - 1][1] ? v / steps[k - 1][1] * 100 : 0) : null;
    return `${k ? `<div class="fconv">↓ ${pct(conv, conv < 10 ? 1 : 0)}</div>` : ''}<div class="fstep ${k === steps.length - 1 ? 'last' : ''}" style="--w:${w.toFixed(1)}%;--d:${k * 110}ms"><b>${fmtNum(v)}${esc(unit || '')}</b><span>${esc(l)}</span></div>`;
  }).join('')}</div>`;
}

/* ── Калькуляторы ── */
const CALCS = {
  funnel: {
    title: 'Воронка продаж: от просмотров до денег',
    inputs: [['traffic', 'Людей увидели предложение за месяц', 500, 50000, 500, 5000], ['c1', 'Оставили заявку, %', 0.5, 20, 0.5, 3], ['c2', 'Из заявок купили, %', 5, 90, 1, 30], ['check', 'Средний чек, ₸', 2000, 200000, 1000, 15000]],
    out: v => { const leads = v.traffic * v.c1 / 100, sales = leads * v.c2 / 100; return { rows: [['Заявок', Math.round(leads)], ['Продаж', Math.round(sales)], ['Выручка в месяц', fmtT(sales * v.check), true]], viz: funnelHTML([['Увидели', v.traffic], ['Заявки', Math.round(leads)], ['Продажи', Math.round(sales)]]) }; },
    note: 'Двигай ползунки: поднять заявки с 3% до 6% даёт столько же денег, сколько удвоить просмотры, — и часто это дешевле. Цифры по умолчанию — пример.'
  },
  value: {
    title: 'Уравнение ценности (по Хормози)',
    inputs: [['dream', 'Насколько желанный результат (1–10)', 1, 10, 1, 7], ['like', 'Насколько клиент верит, что получится (1–10)', 1, 10, 1, 5], ['time', 'Как долго ждать результата (1 — сразу, 10 — очень долго)', 1, 10, 1, 6], ['effort', 'Сколько усилий от клиента (1 — ноль, 10 — много)', 1, 10, 1, 6]],
    out: v => { const s = v.dream * v.like / (v.time * v.effort); const lvl = s < 1 ? 'Слабое предложение' : s < 2.5 ? 'Нормальное предложение' : 'Сильное предложение'; return { rows: [['Ценность', s.toFixed(2).replace('.', ','), true], ['Оценка', lvl]], viz: `<div class="vbar"><i style="width:${Math.min(100, s / 5 * 100).toFixed(1)}%"></i></div>` }; },
    note: 'Учебная модель, чтобы сравнивать версии оффера. Растить числитель (результат, вера), уменьшать знаменатель (время, усилия).'
  },
  margin: {
    title: 'Наценка и маржа — не одно и то же',
    inputs: [['cost', 'Себестоимость единицы, ₸', 500, 100000, 500, 4000], ['price', 'Цена продажи, ₸', 500, 200000, 500, 10000], ['goal', 'Хочу заработать в месяц, ₸', 50000, 3000000, 50000, 500000]],
    out: v => { const p = v.price - v.cost; return { rows: [['Прибыль с единицы', fmtT(p)], ['Наценка (от себестоимости)', pct(p / v.cost * 100, 0)], ['Маржа (от цены)', pct(p / v.price * 100, 0), true], ['Нужно продать для цели', p > 0 ? Math.ceil(v.goal / p) + ' шт.' : 'в минус']] }; },
    note: 'Наценка 100% = маржа 50%. Путают постоянно, а от этого зависят скидки и реклама.'
  },
  ads: {
    title: 'Реклама: сколько заявок даст бюджет',
    inputs: [['budget', 'Бюджет, ₸', 10000, 1000000, 5000, 50000], ['cpm', 'Цена 1000 показов (CPM), ₸', 200, 5000, 50, 1000], ['ctr', 'Кликают, % (CTR)', 0.2, 5, 0.1, 1], ['cr', 'Из кликов оставили заявку, %', 1, 30, 0.5, 5]],
    out: v => { const imp = v.budget / v.cpm * 1000, clicks = imp * v.ctr / 100, leads = clicks * v.cr / 100; return { rows: [['Показов', Math.round(imp).toLocaleString('ru-RU')], ['Кликов', Math.round(clicks)], ['Цена клика (CPC)', fmtT(v.budget / clicks)], ['Заявок', Math.round(leads)], ['Цена заявки (CPL)', leads >= 1 ? fmtT(v.budget / leads) : 'меньше 1 заявки', true]] }; },
    note: 'Креатив влияет на CTR, страница — на конверсию в заявку. Цифры по умолчанию — пример, в каждой нише свои.'
  },
  unit: {
    title: 'Юнит-экономика: окупается ли клиент',
    inputs: [['spend', 'Расходы на рекламу в месяц, ₸', 20000, 2000000, 10000, 300000], ['clients', 'Новых клиентов за месяц', 1, 300, 1, 20], ['check', 'Средний чек, ₸', 1000, 200000, 1000, 15000], ['margin', 'Маржа, %', 5, 90, 1, 40], ['buys', 'Покупок одного клиента за всё время', 1, 20, 1, 3]],
    out: v => { const cac = v.spend / v.clients, ltv = v.check * v.margin / 100 * v.buys, first = v.check * v.margin / 100; return { rows: [['CAC — цена клиента', fmtT(cac)], ['Прибыль с первой покупки', fmtT(first)], ['LTV — прибыль за всё время', fmtT(ltv)], ['LTV : CAC', (ltv / cac).toFixed(1).replace('.', ',') + ' : 1', true], ['ROMI с повторами', pct((ltv * v.clients - v.spend) / v.spend * 100, 0)]], viz: `<p class="verd ${ltv >= 3 * cac ? 'ok' : ''}">${ltv < cac ? 'Клиент не окупается: теряем деньги на каждом.' : ltv < 3 * cac ? 'Окупается, но запас тонкий. Ориентир — от 3 : 1.' : 'Здоровая экономика: можно масштабировать рекламу.'}</p>` }; },
    note: 'Ориентир LTV : CAC от 3 : 1 — правило большого пальца, а не закон. Цифры по умолчанию — пример.'
  },
  ab: {
    title: 'A/B-тест: какой вариант лучше',
    inputs: [['na', 'Вариант A: увидели', 100, 10000, 100, 1000], ['ca', 'Вариант A: действие (заявки)', 0, 1000, 1, 30], ['nb', 'Вариант B: увидели', 100, 10000, 100, 1000], ['cb', 'Вариант B: действие (заявки)', 0, 1000, 1, 42]],
    out: v => {
      const a = Math.min(v.ca, v.na) / v.na, b = Math.min(v.cb, v.nb) / v.nb, p = (Math.min(v.ca, v.na) + Math.min(v.cb, v.nb)) / (v.na + v.nb);
      const se = Math.sqrt(p * (1 - p) * (1 / v.na + 1 / v.nb)), z = se ? (b - a) / se : 0, conf = (1 - 2 * (1 - ncdf(Math.abs(z)))) * 100;
      const win = conf >= 95 ? (b > a ? 'B лучше — разница надёжная' : 'A лучше — разница надёжная') : 'Пока случайность: нужно больше данных';
      return { rows: [['Конверсия A', pct(a * 100)], ['Конверсия B', pct(b * 100)], ['Разница B к A', (b >= a ? '+' : '') + pct(a ? (b - a) / a * 100 : 0, 0)], ['Уверенность', pct(conf, 0)], ['Вывод', win, true]] };
    },
    note: 'Надёжной разницу считают при уверенности от 95%. Меняй в тесте только одну вещь.'
  }
};
function ncdf(z){ const t = 1 / (1 + .2316419 * z), d = .3989423 * Math.exp(-z * z / 2); const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return 1 - p; }

function calcHTML(id, i){
  const c = CALCS[id]; if (!c) return '';
  const v = Object.fromEntries(c.inputs.map(x => [x[0], x[5]]));
  BST[i] = { v, id };
  return `<span class="kick">Калькулятор · двигай ползунки</span><p class="qq">${esc(c.title)}</p>
    ${c.inputs.map(([k, l, mn, mx, st, df]) => `<label class="rng"><span>${esc(l)}<output id="o${i}${k}">${fmtNum(df)}</output></span><input type="range" min="${mn}" max="${mx}" step="${st}" value="${df}" data-calc="${id}" data-b="${i}" data-k="${k}"></label>`).join('')}
    <div id="co${i}">${calcOut(id, v)}</div><p class="cn">${esc(c.note)}</p>`;
}
function calcOut(id, v){
  const r = CALCS[id].out(v);
  return `${r.viz ? `<div class="cviz">${r.viz}</div>` : ''}<div class="cout">${r.rows.map(([l, x, big]) => `<div class="${big ? 'big' : ''}"><span>${esc(l)}</span><b>${esc(String(x))}</b></div>`).join('')}</div>`;
}

/* ── События блоков ── */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || t.dataset.b == null) return;
  const a = t.dataset.act, i = +t.dataset.b, b = BLK[i]; if (!b) return;
  switch (a) {
    case 'flow': {
      const k = +t.dataset.k;
      t.parentElement.querySelectorAll('.fs').forEach(x => x.classList.toggle('on', +x.dataset.k === k));
      const fd = document.getElementById('fd' + i); fd.innerHTML = `<b>${esc(b.steps[k].n)}</b>${md(b.steps[k].d)}`;
      fd.style.animation = 'none'; fd.offsetHeight; fd.style.animation = '';
      break;
    }
    case 'bcheck': case 'bfill': {
      if (BST[i].done) return; BST[i].done = true;
      const k = +t.dataset.k, ok = k === b.c;
      t.parentElement.querySelectorAll('[data-k]').forEach(o => { const kk = +o.dataset.k; if (kk === b.c) o.classList.add('ok'); else if (kk === k) o.classList.add('bad'); o.disabled = true; });
      if (a === 'bfill') document.getElementById('fx' + i).innerHTML = fillText(b.x, b.a[b.c]);
      document.getElementById('bfb' + i).innerHTML = `<div class="why ${ok ? 'ok' : ''}"><b>${ok ? 'Верно' : 'Не совсем. Правильно: ' + esc(b.a[b.c])}</b>${esc(b.why || '')}</div>`;
      reward(ok); break;
    }
    case 'reveal': t.hidden = true; document.getElementById('ra' + i).hidden = false; break;
    case 'sortitem': BST[i].sel = +t.dataset.k; document.getElementById('bs' + i).innerHTML = sortInner(b, i); break;
    case 'sortbucket': {
      const st = BST[i]; if (st.sel == null) return toast('Сначала выбери карточку');
      if (b.items[st.sel][1] === +t.dataset.j) { st.placed[st.sel] = +t.dataset.j; st.sel = null; haptic('success'); if (Object.keys(st.placed).length === b.items.length) reward(!st.err); }
      else { st.err++; haptic('error'); toast('Не сюда. Подумай ещё'); }
      document.getElementById('bs' + i).innerHTML = sortInner(b, i); break;
    }
    case 'match': {
      const st = BST[i], s = t.dataset.s, k = +t.dataset.k;
      if (!st.sel || st.sel[0] === s) { st.sel = [s, k]; }
      else {
        if (st.sel[1] === k) { st.done[k] = 1; haptic('success'); if (Object.keys(st.done).length === b.pairs.length) reward(!st.err); }
        else { st.err++; haptic('error'); toast('Не пара. Ещё раз'); }
        st.sel = null;
      }
      document.getElementById('bm' + i).innerHTML = matchInner(b, i); break;
    }
    case 'copyprompt': {
      copy(b.x).then(ok => { if (!t.dataset.quiet) toast(ok ? 'Промпт скопирован. Вставь его в ИИ' : 'Не удалось скопировать'); else if (ok) toast('Промпт скопирован — вставь его в чат'); });
      break;
    }
  }
});
document.addEventListener('input', e => {
  const r = e.target; if (!r.dataset || !r.dataset.calc) return;
  const i = +r.dataset.b, st = BST[i]; if (!st) return; st.v[r.dataset.k] = +r.value;
  document.getElementById('o' + i + r.dataset.k).textContent = fmtNum(+r.value);
  document.getElementById('co' + i).innerHTML = calcOut(r.dataset.calc, st.v);
});
