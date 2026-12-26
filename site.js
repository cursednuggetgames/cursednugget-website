// The little fight at the top of the page. It keeps nothing, sends nothing and asks for nothing.
{
const SHEET = {"marko-win": [0, 0, 86, 186], "marko-crit-2": [87, 0, 93, 183], "marko-ready": [181, 0, 95, 166], "marko-hit-1": [277, 0, 111, 152], "marko-crit-3": [389, 0, 127, 151], "marko-hit-3": [517, 0, 122, 141], "marko-crit-4": [0, 187, 105, 138], "bandit-4": [106, 187, 96, 137], "spirit-1": [203, 187, 62, 136], "bandit-1": [266, 187, 76, 134], "talasam-1": [343, 187, 76, 133], "vampir-1": [420, 187, 82, 129], "talasam-4": [503, 187, 86, 129], "spirit-4": [0, 326, 90, 123], "drowned-1": [91, 326, 66, 121], "vampir-4": [158, 326, 95, 118], "drowned-4": [254, 326, 88, 115], "snake-ready": [343, 326, 119, 115], "snake-hurt": [463, 326, 140, 106], "snake-strike": [0, 450, 152, 101], "wolf-1": [153, 450, 121, 84], "wolf-4": [275, 450, 119, 78], "villager-1": [395, 450, 15, 29], "villager-6": [411, 450, 21, 28], "villager-2": [433, 450, 13, 27], "villager-5": [447, 450, 12, 26], "villager-10": [460, 450, 18, 26], "villager-3": [479, 450, 20, 25], "villager-4": [500, 450, 14, 25], "villager-7": [515, 450, 20, 25], "villager-8": [536, 450, 23, 25], "villager-9": [560, 450, 19, 25]};
const FOOT = {'marko-win':50,'marko-crit-2':58,'marko-ready':51,'marko-hit-1':55,'marko-crit-3':46,'marko-hit-3':50,'marko-crit-4':47};
const ROAD = [
  {id:'wolf', name:'Wolf', hp:4, free:3},
  {id:'talasam', name:'Talasam', hp:5, free:4, float:8},
  {id:'bandit', name:'Bandit', hp:5, free:4},
  {id:'drowned', name:'Drowned', hp:6, free:5},
  {id:'spirit', name:'Night spirit', hp:7, free:7, float:6},
  {id:'snake', name:'The Snake', hp:14, free:20, boss:true, ready:'snake-ready', hurt:'snake-hurt'},
];
const $ = id => document.getElementById(id);
const stage = $('stage'), band = $('band'), hero = stage.parentElement, cv = $('fight'), c = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wideQ = matchMedia('(min-width:1000px)');
const sheet = new Image();
let S = 2, W = 200, H = 200, wide = false;

// one stitch is always a whole number of screen dots, so the drawings stay sharp
function fit() {
  const dpr = devicePixelRatio || 1, w = document.documentElement.clientWidth;
  wide = wideQ.matches;
  const want = wide ? Math.max(2, Math.min(w / 400, (innerHeight - 56 - 175) / 200, 4)) : Math.min(w / 226, 2.7);
  S = Math.max(1, Math.floor(want * dpr)) / dpr;
  document.documentElement.style.setProperty('--s', S + 'px');
  W = Math.ceil(w / S); H = Math.round(stage.clientHeight / S);
  cv.width = W; cv.height = H; cv.style.width = W * S + 'px'; cv.style.height = H * S + 'px';
  homeM = wide ? Math.round(W / 2 - Math.min(158, W * .36)) : 51;
  homeE = wide ? Math.round(W / 2 + Math.min(156, W * .36)) : W - 62;
  if (!en.dead) en.x = Math.max(en.x, homeE);
  wake();
}

let homeM = 51, homeE = 160;
const marko = {x: 0, y: 0, pose: 'marko-ready', until: 0, trip: null};
const en = {i: 0, hp: 4, x: 0, push: 0, hurt: 0, dead: false, came: 0};
let bits = [], nums = [], folk = [], freed = 0, swings = 0, shake = 0, last = 0, running = false, ready = false, round = 0, first = true;

const now = () => performance.now();
const foe = () => ROAD[en.i];
const frame = hurt => hurt ? (foe().hurt || foe().id + '-4') : (foe().ready || foe().id + '-1');
const width = () => SHEET[foe().ready || foe().id + '-1'][2];
const reach = () => Math.max(homeM, Math.round(homeE - width() / 2 - 44));   // where Marko stands to hit

function meet(i) {
  en.i = i; en.hp = Math.round(foe().hp * (1 + round * .5)); en.dead = false; en.hurt = 0; en.push = 0;
  en.x = calm.matches ? homeE : W + 80; en.came = now();
  hero.classList.toggle('night', !!foe().boss);
  if (foe().boss) $('say').textContent = 'It gets dark. The Snake is here.';
  wake();
}

function hit() {
  if (!ready || en.dead) return;
  const t = now(); swings++;
  first = false;
  const big = swings % 6 === 0;
  if (calm.matches) { marko.pose = 'marko-hit-3'; marko.until = t + 260; land(big); return; }
  const away = Math.abs(marko.x - reach()) > 6;
  marko.trip = away || big
    ? {from: marko.x, to: reach(), t0: t, ms: big ? 230 : 150, up: big ? 34 : 12, big, done: false}
    : {from: marko.x, to: reach(), t0: t, ms: 70, up: 0, big, done: false};
  wake();
}

function land(big) {
  const t = now(), dmg = big ? 1000 + Math.round(Math.random() * 900) : 80 + Math.round(Math.random() * 90);
  en.hp -= big ? 3 : 1; en.hurt = t + 170; en.push = big ? 16 : 8;
  // the number rises above the name; where the stage has no room up there, it goes on the monster's chest instead
  const tall = SHEET[frame(false)][3], over = H - tall - (foe().float || 0) - 40, least = big ? 52 : 34;
  const y = over < least ? H - Math.round(tall * .35) : Math.max(least, over - swings % 3 * 8);
  nums.push({x: homeE + (swings % 2 ? -24 : 24), y, t0: t, s: (big ? dmg.toLocaleString('en') + '!' : '' + dmg), big});
  if (nums.length > 4) nums.shift();
  if (!calm.matches) {
    shake = big ? 6 : 0;
    const col = ['#F3DC98', '#E9B949', '#F7F1E3'];
    for (let i = 0; i < (big ? 26 : 9); i++) bits.push(bit(en.x - width() * .3, H - 60 - Math.random() * 40, col[i % 3], 1.1));
  }
  if (en.hp <= 0) beaten();
}
const bit = (x, y, col, v) => ({x, y, col, vx: (Math.random() * 2 - .6) * 90 * v, vy: -Math.random() * 130 * v - 20, life: .5 + Math.random() * .7});

// a beaten monster comes undone, stitch by stitch
function beaten() {
  en.dead = true;
  const f = SHEET[frame(true)], x0 = Math.round(en.x - f[2] / 2), y0 = H - f[3] - (foe().float || 0);
  if (!calm.matches) {
    const tmp = document.createElement('canvas'); tmp.width = f[2]; tmp.height = f[3];
    const g = tmp.getContext('2d', {willReadFrequently: true}); g.drawImage(sheet, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
    try {
      const d = g.getImageData(0, 0, f[2], f[3]).data;
      for (let y = 0; y < f[3]; y += 3) for (let x = (y / 3 % 2) * 2; x < f[2]; x += 4) {
        const k = (y * f[2] + x) * 4;
        if (d[k + 3] > 127) { const b = bit(x0 + x, y0 + y, `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`, 1); b.size = 2; bits.push(b); }
      }
    } catch (e) {}
  }
  for (let i = 0; i < foe().free; i++) folk.push({n: 1 + Math.floor(Math.random() * 10), x: en.x + Math.random() * 40 - 20, v: -(26 + Math.random() * 26), t: Math.random() * 6, wait: i * .09});
  freed += foe().free; $('count').textContent = freed;
  const boss = foe().boss;
  $('freedlabel').textContent = boss ? 'people freed. The Snake is beaten!' : 'people freed';
  $('say').textContent = foe().name + ' is beaten. ' + freed + ' people freed.';
  if (boss) { hero.classList.remove('night'); round++; marko.win = now() + 2200; }
  setTimeout(() => meet((en.i + 1) % ROAD.length), boss ? 2300 : 620);
}

const OUT = [[-1,0],[1,0],[0,-1],[0,1]];
function put(n, foot, y) {
  const f = SHEET[n], ax = FOOT[n] ?? f[2] / 2;
  c.drawImage(sheet, f[0], f[1], f[2], f[3], Math.round(foot - ax), Math.round(y - f[3]), f[2], f[3]);
}
// the font is drawn on a grid of 27 dots, so 27 is one stitch per dot and 54 is two
// letters are sewn too: every dot is a whole stitch, fully there or not there, with an even outline
const sewn = new Map();
function letters(s, size, col) {
  const key = size + col + s; if (sewn.has(key)) return sewn.get(key);
  const o = size > 30 ? 3 : 2, k = document.createElement('canvas'); let g = k.getContext('2d', {willReadFrequently: true});
  g.font = size + 'px Jersey, sans-serif';
  const w = Math.ceil(g.measureText(s).width) + o * 2 + 2, h = size + o * 2; k.width = w; k.height = h;
  g = k.getContext('2d', {willReadFrequently: true}); g.font = size + 'px Jersey, sans-serif'; g.textBaseline = 'alphabetic';
  g.fillText(s, o + 1, h - o - Math.round(size / 5));
  const im = g.getImageData(0, 0, w, h), d = im.data, on = new Uint8Array(w * h), rgb = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16));
  for (let i = 0; i < on.length; i++) on[i] = d[i * 4 + 3] > 127 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let edge = 0;
    if (!on[i]) for (let v = -o; v <= o && !edge; v++) for (let u = -o; u <= o; u++) {
      if (Math.abs(u) + Math.abs(v) > o + 1) continue;
      const X = x + u, Y = y + v; if (X >= 0 && Y >= 0 && X < w && Y < h && on[Y * w + X]) { edge = 1; break; }
    }
    const c3 = on[i] ? rgb : [31, 23, 20]; d[i * 4] = c3[0]; d[i * 4 + 1] = c3[1]; d[i * 4 + 2] = c3[2]; d[i * 4 + 3] = on[i] || edge ? 255 : 0;
  }
  g.putImageData(im, 0, 0); k.base = h - o - Math.round(size / 5);
  if (sewn.size > 60) sewn.clear();
  sewn.set(key, k); return k;
}
function words(s, x, y, size, col) {          // x is the middle, y the foot of the letters
  const k = letters(s, size, col);
  c.drawImage(k, Math.round(Math.min(W - k.width, Math.max(0, x - k.width / 2))), Math.round(y) - k.base);
}

function draw(t) {
  const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
  let busy = false;
  // Marko
  const m = marko;
  if (m.trip) {
    busy = true;
    const p = m.trip, k = Math.min(1, (t - p.t0) / p.ms);
    m.x = p.from + (p.to - p.from) * k; m.y = p.up * Math.sin(Math.PI * k);
    m.pose = p.big ? (k < .8 ? 'marko-crit-2' : 'marko-crit-3') : (k < .6 ? 'marko-hit-1' : 'marko-hit-3');
    if (k === 1) { const b = p.big; m.trip = null; m.y = 0; m.pose = b ? 'marko-crit-4' : 'marko-hit-3'; m.until = t + (b ? 330 : 150); m.rest = t + 620; land(b); }
  } else if (t > m.until) {
    m.pose = m.win > t ? 'marko-win' : 'marko-ready';
    if (m.x !== homeM) {
      busy = true;
      if (t > (m.rest || 0) || en.dead) { const d = homeM - m.x, step = Math.min(Math.abs(d), 420 * dt); m.x += Math.sign(d) * step; m.pose = Math.abs(d) > 8 ? 'marko-hit-1' : m.pose; }
    }
  } else busy = true;
  // the monster
  if (!en.dead) {
    if (en.x > homeE) { en.x = Math.max(homeE, en.x - 300 * dt); busy = true; }
    else en.x = homeE;
    if (en.push > .3) { en.push *= Math.exp(-14 * dt); busy = true; } else en.push = 0;
    if (en.hurt > t) busy = true;
  }
  c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
  c.save();
  if (shake > .4) { c.translate(Math.round(Math.sin(t / 18) * shake), Math.round(Math.cos(t / 23) * shake * .5)); shake *= Math.exp(-9 * dt); busy = true; }
  const bob = calm.matches ? 0 : Math.round(Math.sin(t / 420) * .5 + .5);
  // freed people run home to the left
  folk = folk.filter(p => p.x > -20);
  for (const p of folk) {
    if (calm.matches) { p.x = p.x > W ? W : p.x; } else if ((p.wait -= dt) < 0) { p.x += p.v * dt; p.t += dt; busy = true; } else busy = true;
  }
  if (calm.matches) folk = [];
  for (const p of folk) if (p.wait < 0) put('villager-' + p.n, p.x, H - Math.abs(Math.round(Math.sin(p.t * 11) * 2)));
  if (!en.dead) {
    const hurt = en.hurt > t, f = frame(hurt), x = en.x + en.push, lift = (foe().float || 0) + (foe().float ? bob * 2 : 0);
    put(f, x, H - lift);
    const top = H - SHEET[frame(false)][3] - lift, bw = 60, bx = Math.round(Math.min(W - bw - 5, homeE - bw / 2)), by = Math.round(top - 9);
    if (en.x === homeE) {
      const full = Math.round(foe().hp * (1 + round * .5));
      c.fillStyle = '#1F1714'; c.fillRect(bx - 2, by - 2, bw + 4, 8);
      c.fillStyle = '#6E1B1E'; c.fillRect(bx, by, bw, 4);
      c.fillStyle = '#D4452B'; c.fillRect(bx, by, Math.max(1, Math.round(bw * en.hp / full)), 4);
      words(foe().name, bx + bw / 2, by - 6, 27, '#F7F1E3');
    }
  }
  put(m.pose, m.x, H - m.y);
  bits = bits.filter(b => (b.life -= dt) > 0 && b.y < H + 4);
  for (const b of bits) { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const z = b.size || 2; c.fillStyle = b.col; c.fillRect(Math.round(b.x), Math.round(b.y), z, z); busy = true; }
  nums = nums.filter(n => t - n.t0 < (n.big ? 900 : 600));
  for (const n of nums) { const k = (t - n.t0) / 600; words(n.s, n.x, n.y - (calm.matches ? 0 : Math.min(1, k * 2) * 12), n.big ? 54 : 27, n.big ? '#E9B949' : '#F7F1E3'); busy = true; }
  c.restore();
  if (foe().float && !en.dead && !calm.matches) busy = true;
  if (m.win > t || folk.length) busy = true;
  return busy;
}
function loop(t) { if (draw(t) && onScreen) requestAnimationFrame(loop); else running = false; }
function wake() { if (ready && !running && onScreen) { running = true; last = now(); requestAnimationFrame(loop); } }

let onScreen = true;
new IntersectionObserver(e => { onScreen = e[0].isIntersecting; wake(); }).observe(stage);
const btn = $('hit');
btn.addEventListener('pointerdown', e => { if (e.button === 0) { btn.classList.add('on'); hit(); } });
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) btn.addEventListener(n, () => btn.classList.remove('on'));
btn.addEventListener('click', e => { if (e.detail === 0) hit(); });      // Enter, Space and screen readers
btn.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('click', hit);
let lastW = 0;
addEventListener('resize', () => { const w = document.documentElement.clientWidth; if (w !== lastW || wide) { lastW = w; fit(); if (!marko.trip) marko.x = homeM; if (!en.dead) en.x = homeE; } });
calm.addEventListener('change', wake);

lastW = document.documentElement.clientWidth;
fit(); marko.x = homeM; en.x = homeE;
sheet.onload = () => (document.fonts ? document.fonts.load('30px Jersey') : Promise.resolve()).finally(() => {
  ready = true; fit(); wake();
  if (!calm.matches) setTimeout(() => { if (first) hit(); }, 1100);      // he shows you once what the button does
});
sheet.src = 'art/fight.png';
}
