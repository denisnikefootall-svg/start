/* Мини-Влада — пиксельный маскот 16×21, нарисован по фото Влады:
   длинные пепельно-русые волосы (тёмные корни → светлые концы), пробор, светлая кожа,
   серо-голубые глаза, розовые губы, белый пуховик с меховым воротником, водолазка в фирменном лайме.
   Настроения: happy (по умолчанию), sad (серия не горит), cheer (праздник), think (проверка). */

const MASCOT_COLORS = {
  R: '#8E7B63',   // корни волос
  H: '#B9A587',   // волосы
  A: '#D9C9A8',   // светлые концы
  h: '#9A8669',   // тень волос
  S: '#F6DAC6',   // кожа
  B: '#EDB4A2',   // румянец
  E: '#1E2A33',   // глаза (зрачок)
  I: '#5F7C8E',   // серо-голубая радужка
  M: '#D0717A',   // губы
  L: '#C6FF3C',   // водолазка и заколка — фирменный лайм
  W: '#F5F5F0',   // меховой воротник, кеды
  w: '#D9D9D1',   // пуховик
  D: '#9A9C94'    // джинсы
};

const MASCOT_BASE = [
  '.....RRRRRR.....',
  '...RRRRRRRRRR...',
  '..RRRRRRRRRRLL..',
  '.HRRRRSRRRRRLLH.',
  '.HHRSSSSSRRRRHH.',
  '.HHSSSSSSSSRRHH.',
  '.HhSSSSSSSSSShH.',
  '.HhSEESSSSEEShH.',
  '.HhSIWSSSSIWShH.',
  '.HhSBSSSSSSBShH.',
  '.HhSSSSMMSSSShH.',
  '.HHhSSSSSSSShHH.',
  'HHHHhSSSSSShHHHH',
  'HHAHWWLLLLWWHAHH',
  'HAHWWWWLLWWWWHAH',
  'AHAWWwwLLwwWWAHA',
  '.ASwwwwwwwwwwSA.',
  '..AwwwwwwwwwwA..',
  '....DDDDDDDD....',
  '....DDD..DDD....',
  '...WWWW..WWWW...'
];

function mascotRows(mood, blink){
  const r = MASCOT_BASE.slice();
  const put = (y, xs, ch) => { r[y] = r[y].split('').map((c, x) => xs.includes(x) ? ch : c).join(''); };
  if (blink) { put(7, [4, 5, 10, 11], 'S'); put(8, [4, 5, 10, 11], 'E'); }   // моргнула: линия ресниц
  if (mood === 'cheer') {
    r[10] = '.HhSSSMMMMSSShH.';                     // широкая улыбка
    r[12] = 'SHHHhSSSSSShHHHS';                     // руки вверх
    r[13] = 'SHAHWWLLLLWWHAHS';
    r[16] = '.AAwwwwwwwwwwAA.';
  }
  if (mood === 'sad') { r[10] = '.HhSSSSSSSSSShH.'; put(10, [6, 9], 'M'); put(9, [7, 8], 'M'); }
  if (mood === 'think') r[10] = '.HhSSSSSMSSSShH.';
  return r;
}

function mascotPixels(rows, colors){
  let out = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const c = colors[ch]; if (c && ch !== '.') out += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`;
  }));
  return out;
}

// cls: класс размера (hero, wbig, tipm, pathm, mini). mood: happy | sad | cheer | think
function mascotSVG(cls, mood = 'happy'){
  const col = Object.assign({}, MASCOT_COLORS);
  if (mood === 'sad') col.L = '#5B5D56';
  const a = mascotPixels(mascotRows(mood, false), col), b = mascotPixels(mascotRows(mood, true), col);
  const spark = mood === 'cheer' ? [[0, 1], [15, 3], [1, 9], [14, 11], [0, 17], [15, 0]].map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="#C6FF3C" class="tw"/>`).join('') : '';
  return `<svg class="masc ${cls || ''} m-${mood}" viewBox="-0.5 -0.5 17 22" shape-rendering="crispEdges" role="img" aria-label="Мини-Влада"><g class="fa">${a}</g><g class="fb">${b}</g>${spark}</svg>`;
}
