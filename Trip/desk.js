// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: pink; icon-glyph: heart;
// 隨身行程的桌面小工具，在免費的 app「Scriptable」裡跑，兩支手機都能放。
// 行程直接跟 GitHub 拿。權杖存在這支手機的鑰匙圈。這份程式是公開的，權杖和行程都不能寫在這裡。
// 改了就把 V 加一，手機上的會自己換成新版。最後一行不能刪，用它確認有抓完整。
const V = 1;
const REPO = 'robin-1234/Trip', SITE = 'https://robin-1234.github.io/Trip/desk.js', KEY = 'trip-gh', END = '// 到這裡';

// 檔案和網路
const fm = FileManager.local(), keep = n => fm.joinPath(fm.libraryDirectory(), n), SAVE = keep('trip-desk.json'), SEEN = keep('trip-desk.txt');
const read = f => { try { return fm.fileExists(f) ? fm.readString(f) : ''; } catch (e) { return ''; } };
const write = (f, s) => { try { fm.writeString(f, s); } catch (e) {} };
const get = async (url, wait, headers) => {
  const r = new Request(url);
  r.timeoutInterval = wait;
  if (headers) r.headers = headers;
  const text = await r.loadString();
  return { code: r.response.statusCode, text };
};
const load = async key => {
  const r = await get(`https://api.github.com/repos/${REPO}/contents/data.json?ref=main&t=${Date.now()}`, 15, { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github.raw+json', 'X-GitHub-Api-Version': '2022-11-28' });
  if (r.code !== 200) throw Object.assign(new Error('GitHub ' + r.code), { code: r.code });
  const s = pick(JSON.parse(r.text));
  write(SAVE, JSON.stringify(s));
  return s;
};
const saved = () => { try { return JSON.parse(read(SAVE)); } catch (e) { return null; } };
// 半天看一次有沒有新版，抓完整了才換掉自己
const renew = async () => {
  if (Date.now() - (+read(SEEN) || 0) < 432e5) return;
  const r = await get(`${SITE}?t=${Date.now()}`, 8);
  write(SEEN, String(Date.now()));
  const v = /\nconst V = (\d+);\n/.exec(r.text);
  if (r.code !== 200 || !v || +v[1] <= V || !r.text.trim().endsWith(END)) return;
  const me = module.filename;
  (fm.isFileStoredIniCloud(me) ? FileManager.iCloud() : fm).writeString(me, r.text);
};

// 日期都用「第幾天」算
const DAY = 864e5, ROUGH = { 早上: 480, 開園: 540, 上午: 600, 中午: 720, 下午: 780, 傍晚: 1050, 晚上: 1140, 跨年後: 1465 };
const dayOf = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY : NaN; };
const todayOf = n => Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / DAY;
const at = d => new Date(d * DAY), md = d => `${at(d).getUTCMonth() + 1}/${at(d).getUTCDate()}`, wk = d => '日一二三四五六'[at(d).getUTCDay()];
const word = (d, t) => ['今天', '明天', '後天'][d - t] || `${md(d)} ${wk(d)}`, two = n => String(n).padStart(2, '0');
const cut = (s, n) => { const c = [...String(s || '').replace(/\s+/g, ' ').trim()]; return c.length <= n ? c.join('') : c.slice(0, n - 1).join('') + '…'; };
const clock = s => { const t = String(s || '').trim(), m = /^(\d{1,2})[:：](\d\d)$/.exec(t); return m && +m[1] < 30 && +m[2] < 60 ? [+m[1] * 60 + +m[2], `${+m[1] % 24}:${m[2]}`] : [ROUGH[t] ?? null, cut(t, 4)]; };
const own = x => (x.who === 'a' || x.who === 'b' ? x.who : '');
// 點下去開的地圖
const place = x => x.map ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(String(x.map)) : /^https:\/\//.test(x.url || '') ? String(x.url).replace(/[^\x21-\x7e]+/g, encodeURIComponent) : '';

// 從 data.json 拿出昨天以後的每一站，和好幾天的
const pick = data => {
  const docs = data.docs || {}, of = k => (docs[k] || {}).items || [], from = todayOf(new Date()) - 1, stops = [], days = {}, long = [];
  const trips = ((data.app || {}).trips || []).map(t => [t.name, dayOf(t.start), t.days.map(d => t.p + d[0])]).concat(of('trips').map(t => [t.name, dayOf(t.start), Array.from({ length: +t.n || 0 }, (_, i) => `${t.id}_d${i + 1}`)]));
  for (const [name, a, keys] of trips) {
    const z = a + keys.length - 1;
    if (!(z >= from)) continue;
    if (keys.length > 1) long.push({ a, z, name: cut(name, 20), who: '', trip: true });
    keys.forEach((k, i) => {
      if (a + i < from) return;
      if (keys.length > 1 && (docs[k] || {}).title) days[a + i] = cut(docs[k].title, 12);
      let last = null;
      for (const x of of(k)) {
        const [min, time] = clock(x.time);
        last = min ?? last;
        // 24:45 是隔天凌晨。沒寫時間的跟著前一站，整天都沒寫的是 -1
        const late = Math.floor((last || 0) / 1440);
        stops.push({ day: a + i + late, min: last === null ? -1 : last - late * 1440, time, name: cut(x.name, 30), who: own(x), link: place(x), done: !!x.done });
      }
    });
  }
  for (const x of of('spans')) { const a = dayOf(x.from), z = dayOf(x.to); if (z >= from) long.push({ a, z, name: cut(x.name, 30), who: own(x), trip: false }); }
  stops.sort((p, q) => p.day - q.day || p.min - q.min);
  long.sort((p, q) => p.a - q.a || p.z - q.z);
  return { at: Date.now(), stops, days, long };
};

// 接下來的每一列。已經開始的只留最後一站，三個小時後也拿掉。還很久的旅行只列一行，前一天才把每一站攤開
const STAY = 180;
const plan = (s, n, only) => {
  const t = todayOf(n), now = t * 1440 + n.getHours() * 60 + n.getMinutes(), mine = x => only === undefined || x.who === only;
  const long = s.long.filter(x => x.z >= t), trip = long.find(x => x.trip), far = long.filter(x => x.trip && x.a - t > 1);
  const all = s.stops.map(x => ({ ...x, at: x.day * 1440 + Math.max(x.min, 0) })).filter(x => x.day >= t && mine(x)), day1 = all.filter(x => x.day === t);
  const begun = Math.max(-1, ...day1.filter(x => x.min >= 0 && x.at <= now).map(x => x.at));
  const stops = all.filter(x => !x.done && !far.some(y => x.day >= y.a && x.day <= y.z) && (x.min < 0 || x.at > now || (x.at === begun && now - begun < STAY)));
  const next = stops.find(x => x.day === t && x.at > now);
  const rows = stops.map(x => {
    const d = word(x.day, t), here = x.day === t, state = !here || (x.min < 0 && x !== next) ? d : x.at <= now ? '現在' : x === next ? '下一站' : d;
    return { at: x.at, who: x.who, name: x.name, link: x.link, hot: here && state !== d, soon: x.at > now, top: here ? x.time || d : d, sub: here ? (x.time || state !== d ? state : '') : x.time, big: x.time || d, small: here ? (x.time || state !== d ? state : '') : x.time ? d : '' };
  }).concat(long.filter(x => mine(x) && (!x.trip || far.includes(x))).map(x => {
    const on = x.a <= t, end = '到 ' + md(x.z), d = word(x.a, t);
    return { at: Math.max(x.a, t) * 1440 - 1, who: x.who, name: x.name, link: '', soon: !on, top: on ? '今天' : d, sub: end, big: on ? '今天' : x.trip ? x.a - t + ' 天後' : end, small: on ? end : d };
  })).sort((p, q) => p.at - q.at);
  const left = stops.filter(x => x.day === t && (x.min < 0 || x.at > now)).length, title = trip && trip.a <= t && only === undefined ? s.days[t] : '';
  return { t, now, rows, trip, wake: [...stops.filter(x => x.at > now).map(x => x.at), begun + STAY].filter(x => x > now), say: title || (left ? `今天還有 ${left} 站` : stops.some(x => x.day === t) ? '今天最後一站' : day1.length ? '今天走完了' : '今天沒有行程') };
};

// 顏色是 app 裡的，淺色、深色各一組。日曆紙用半透明的，桌面調成單色時上面的字才看得到
const C = (light, dark, a = 1) => Color.dynamic(new Color(light, a), new Color(dark, a));
const INK = C('#2E2A25', '#F2ECE2'), GRAY = C('#2E2A25', '#F2ECE2', 0.7), HOT = C('#C2475C', '#FFACB8'), ROSE = C('#9C2B43', '#FFC4CD');
const PAPER = C('#FFFFFF', '#24211C'), PINK = C('#FFCCD4', '#5A3A41'), LEAF = C('#FF556F', '#D87497', 0.3);
const BAR = C('#F08A9A', '#CC7081'), FUR = { a: '#D9B46A', b: '#8DB9D3' };

// 排版的小幫手
const stack = (box, down, w = 0, h = 0) => { const s = box.addStack(); if (down) s.layoutVertically(); else { s.layoutHorizontally(); s.centerAlignContent(); } s.size = new Size(w, h); s.setPadding(0, 0, 0, 0); return s; };
const put = (box, s, size, weight = 'regular', color = INK, lines = 1, scale = 1) => { const t = box.addText(String(s)); t.font = Font[weight + 'SystemFont'](size); t.textColor = color; t.lineLimit = lines; t.minimumScaleFactor = scale; return t; };
const line = (box, ...a) => { const s = stack(box); put(s, ...a); s.addSpacer(); return s; };
const mid = (box, ...a) => { const s = stack(box); s.addSpacer(); put(s, ...a); s.addSpacer(); return s; };

// 兩隻小幽靈，和 app 同一組線條。身體是底圖，線條另外放，深色的時候才會跟著變淺
const BODY = {
  a: [.08, .87, .06, .65, .06, .41, .17, .25, .25, .14, .38, .08, .5, .08, .64, .08, .76, .15, .84, .27, .93, .43, .93, .67, .91, .88, .88, .96, .78, .96, .76, .89, .74, .96, .62, .98, .59, .9, .57, .98, .45, .99, .42, .91, .4, .99, .28, .98, .26, .9, .23, .97, .11, .96, .08, .87],
  b: [.08, .87, .06, .7, .06, .54, .12, .39, .09, .27, .1, .15, .15, .06, .24, .08, .31, .14, .36, .19, .44, .17, .56, .17, .64, .19, .69, .14, .76, .08, .85, .06, .9, .15, .91, .27, .88, .39, .93, .54, .93, .7, .91, .88, .88, .96, .78, .96, .76, .89, .74, .96, .62, .98, .59, .9, .57, .98, .45, .99, .42, .91, .4, .99, .28, .98, .26, .9, .23, .97, .11, .96, .08, .87],
}, EYES = { a: [.42, .68, .42], b: [.34, .63, .47] };
const ghost = (box, k, h) => {
  const w = Math.round(h * .93), W = w * 4, H = h * 4, b = BODY[k], [x1, x2, y] = EYES[k], r = H * (h > 30 ? .028 : .038);
  const shape = () => { const p = new Path(), q = i => new Point(b[i] * W, b[i + 1] * H); p.move(q(0)); for (let i = 2; i < b.length; i += 6) p.addCurve(q(i + 4), q(i), q(i + 2)); p.closeSubpath(); return p; };
  const draw = f => { const c = new DrawContext(); c.size = new Size(W, H); c.opaque = false; c.addPath(shape()); f(c); return c.getImage(); };
  const s = stack(box, false, w, h);
  s.backgroundImage = draw(c => { c.setFillColor(new Color(FUR[k], .55)); c.fillPath(); });
  const i = s.addImage(draw(c => { c.setStrokeColor(Color.black()); c.setLineWidth(r * 1.9); c.strokePath(); c.setFillColor(Color.black()); for (const x of [x1, x2]) c.fillEllipse(new Rect(x * W - r, y * H - r * 1.5, r * 2, r * 3)); }));
  i.imageSize = new Size(w, h);
  i.tintColor = INK;
};
const pair = (box, h) => { const s = stack(box); ghost(s, 'a', h); ghost(s, 'b', h); };
const empty = (box, h, a, b) => { box.addSpacer(); const s = stack(box); s.addSpacer(); pair(s, h); s.addSpacer(); box.addSpacer(8); mid(box, a, 15, 'semibold', INK, 1, .8); if (b) { box.addSpacer(2); mid(box, b, 13, 'regular', GRAY, 1, .8); } box.addSpacer(); };

const wide = s => [...s].reduce((n, c) => n + (c > '\u2e7f' ? 1 : .58), 0);
// 一列：時間、記號、名稱。一起的是粉紅線，各自的是那隻幽靈
const row = (box, x, w, z) => {
  const s = stack(box), t = stack(s, true, w);
  if (x.link) s.url = x.link;
  line(t, x.top, z, 'semibold', INK, 1, .8);
  if (x.sub) { t.addSpacer(1); line(t, x.sub, z, x.hot ? 'semibold' : 'regular', x.hot ? HOT : GRAY, 1, .8); }
  const m = stack(s, false, 22, 32);
  if (x.who) ghost(m, x.who, 20); else { const l = stack(m, false, 4, 32); l.backgroundColor = BAR; l.cornerRadius = 2; l.addSpacer(); }
  s.addSpacer(8);
  put(s, x.name, z + 1, 'semibold', INK, 2);
  s.addSpacer();
};
// 放得下幾列就放幾列。放滿了平均分開，沒放滿的靠在一起
const fit = (rows, room, per) => { let h = -8; return rows.filter(x => (h += (wide(x.name) > per ? 42 : 38) + 8) <= room); };
const list = (box, rows, w, z, few) => { rows.forEach((x, i) => { if (i && few) box.addSpacer(12); else if (i) box.addSpacer(); row(box, x, w, z); }); if (few) box.addSpacer(); };
// 日曆紙，點一下馬上更新
const leaf = (box, down, w) => { const s = stack(box, down, w); s.backgroundColor = LEAF; s.cornerRadius = 16; if (s.setAction) s.setAction('更新', { id: 'now' }); return s; };

// 大的小工具在這支手機上有多高
const tall = () => { const z = Device.screenSize(), a = Math.min(z.width, z.height), b = Math.max(z.width, z.height); return a >= 428 ? 382 : a >= 414 ? (b > 800 ? 379 : 357) : a >= 390 ? 354 : b >= 780 ? 345 : 318; };

const draw = (w, f, p, note) => {
  const x = p.rows[0], y = p.rows[1], n = at(p.t).getUTCDate(), month = `${at(p.t).getUTCMonth() + 1} 月 週${wk(p.t)}`;
  const on = p.trip && p.trip.a <= p.t, tail = note || (p.trip ? [p.trip.name, on ? `第 ${p.t - p.trip.a + 1} 天` : `還有 ${p.trip.a - p.t} 天`] : null);
  const soon = p.rows.find(q => q.soon) || x;
  if (f === 'accessoryInline') return put(w, soon ? [/^(現在|下一站|今天|)$/.test(soon.small) ? '' : soon.small.split(' ')[0], soon.big, soon.name].filter(Boolean).join(' ') : p.say, 15, 'regular', Color.white());
  if (f === 'accessoryCircular') {
    w.addAccessoryWidgetBackground = true;
    w.addSpacer(); mid(w, soon ? (soon.small === '下一站' ? '今天' : soon.small || '行程') : '行程', 12, 'regular', Color.white(), 1, .6); mid(w, soon ? soon.big : '沒有', 15, 'semibold', Color.white(), 1, .5); w.addSpacer();
    return;
  }
  if (f === 'accessoryRectangular') {
    const z = p.rows[p.rows.indexOf(soon) + 1];
    if (!soon) { line(w, '隨身行程', 15, 'semibold', Color.white()); line(w, p.say, 15, 'regular', Color.white()); return; }
    line(w, [soon.small, soon.big].filter(Boolean).join(' '), 15, 'semibold', Color.white(), 1, .8); line(w, soon.name, 15, 'regular', Color.white());
    if (z) line(w, `${z.top} ${z.name}`, 13, 'regular', new Color('#FFFFFF', .7));
    return;
  }
  if (f === 'small') {
    w.backgroundColor = PINK;
    w.setPadding(14, 14, 12, 12);
    const h = stack(w);
    if (h.setAction) h.setAction('更新', { id: 'now' });
    put(h, `${n}日 週${wk(p.t)}`, 15, 'bold');
    h.addSpacer();
    if (!x) return empty(w, 34, '還沒排行程', note ? note.join(' ') : '');
    if (x.who) ghost(h, x.who, 22); else pair(h, 19);
    if (x.link) w.url = x.link;
    w.addSpacer();
    if (x.small) line(w, x.small, 13, x.hot ? 'semibold' : 'regular', x.hot ? ROSE : GRAY);
    line(w, x.big, 28, 'bold', INK, 1, .7);
    w.addSpacer(2);
    line(w, x.name, 15, 'semibold', INK, note ? 1 : 2);
    // 最下面還有空位才寫再下一站
    const more = note ? (/^\d/.test(note[1]) ? note.join(' ') : note[0]) : y && wide(x.name) <= 8 && tall() > 318 ? `${y.top} ${y.name}` : '';
    if (more) { w.addSpacer(); line(w, more, 12, 'regular', GRAY, 1, .9); }
    return;
  }
  w.backgroundColor = PAPER;
  if (f === 'medium') {
    w.setPadding(8, 8, 8, 14);
    const h = stack(w), l = leaf(h, true, 98);
    l.setPadding(9, 12, 9, 8);
    line(l, month, 13, 'regular', GRAY);
    line(l, n, 42, 'bold');
    l.addSpacer();
    if (tail) { line(l, tail[0], 13, 'semibold', INK, 1, .7); l.addSpacer(1); line(l, tail[1], 13, 'regular', GRAY, 1, .7); }
    h.addSpacer(12);
    const c = stack(h, true);
    c.setPadding(3, 0, 3, 0);
    if (x) { const few = p.rows.length < 3; if (few) c.addSpacer(); list(c, p.rows.slice(0, 3), 54, 13, few); } else empty(c, 40, '還沒排行程');
    return;
  }
  w.setPadding(8, 8, 10, 8);
  const l = leaf(w, false, 0), c = (l.setPadding(11, 14, 12, 14), put(l, n, 44, 'bold'), l.addSpacer(12), stack(l, true));
  line(c, month, 13, 'regular', GRAY);
  c.addSpacer(3);
  line(c, p.say, 16, 'semibold', INK, 1, .8);
  c.addSpacer(3);
  if (tail) { const t = stack(c); put(t, tail[0], 13, 'semibold', INK, 1, .8); t.addSpacer(5); put(t, tail[1], 13, 'regular', GRAY, 1, .8); t.addSpacer(); }
  pair(l, 34);
  const b = stack(w, true);
  b.setPadding(10, 10, 4, 8);
  if (x) list(b, fit(p.rows, tall() + (f === 'extraLargePortrait' ? 196 : 0) - 120, 14), 58, 14, p.rows.length < 5); else empty(b, 64, '還沒排行程');
};

// 做一個小工具：拿新的行程，拿不到就用上次的
const make = async f => {
  const n = new Date(), w = new ListWidget(), key = Keychain.contains(KEY) ? Keychain.get(KEY) : '', who = String(args.widgetParameter || '');
  let s = null, bad = key ? 0 : -1;
  if (key) { try { s = await load(key); } catch (e) { bad = e.code || 1; s = saved(); } }
  const dead = bad === 401 || bad === 404 || bad === -1, t = s ? new Date(s.at) : n, old = n.getTime() - t.getTime() > 432e5;
  const note = s && dead ? ['要重新連結', '打開 Scriptable'] : s && old ? ['沒更新', `${todayOf(t) === todayOf(n) ? '' : md(todayOf(t)) + ' '}${t.getHours()}:${two(t.getMinutes())}`] : null;
  const p = s ? plan(s, n, who.includes('一起') ? '' : who.includes('圓頭') ? 'a' : who.includes('尖耳') ? 'b' : undefined) : null;
  if (p) draw(w, f, p, note);
  else if (/^accessory/.test(f)) put(w, '隨身行程', 13, 'regular', Color.white());
  else { w.backgroundColor = PINK; empty(w, f === 'small' ? 34 : 44, dead ? '還沒連上行程' : '連不到 GitHub', dead ? '打開 Scriptable 按 ▶\uFE0E' : '等一下會再試'); }
  // 下一站開始、換日的時候都要重畫，平常半小時看一次有沒有改
  const ms = x => new Date(n.getFullYear(), n.getMonth(), n.getDate(), 0, x - todayOf(n) * 1440).getTime() + 5000;
  w.refreshAfterDate = new Date(Math.min(n.getTime() + 18e5, ms((todayOf(n) + 1) * 1440), ...(p ? p.wake.map(ms) : [])));
  return { w, bad, s };
};

// 在 Scriptable 裡按執行：還沒連的先連，連好了就看一下樣子
const ask = async (title, message, ok, no) => { const a = new Alert(); a.title = title; a.message = message; a.addAction(ok); if (no) a.addCancelAction(no); return (await a.presentAlert()) === 0; };
const link = async say => {
  while (await ask('連上行程', say, '貼上', '取消')) {
    let t = '';
    try { t = String(Pasteboard.paste() || '').trim(); } catch (e) {}
    if (!/^(github_pat_|ghp_)\w{20,}$/.test(t)) { say = '剛剛複製的不是連結。回到隨身行程，按「複製連結」，再回來按「貼上」。'; continue; }
    try { await load(t); } catch (e) { say = [401, 403, 404].includes(e.code) ? '這個連結不能用了。先在隨身行程重新連結 GitHub，再複製一次。' : '連不到 GitHub，看一下網路，再按「貼上」。'; continue; }
    Keychain.set(KEY, t);
    Pasteboard.copy('');
    await ask('連好了', `接著在桌面加入 Scriptable 的小工具，長按它選「編輯小工具」，Script 選「${Script.name()}」。`, '看看樣子');
    return true;
  }
  return false;
};
const open = async () => {
  let r = await make('medium');
  if ([-1, 401, 404].includes(r.bad)) { if (!(await link('在隨身行程按「複製連結」，再回來按「貼上」。'))) return; r = await make('medium'); }
  await r.w.presentMedium();
};

if (config.runsInWidget) Script.setWidget((await make(config.widgetFamily || 'medium')).w); else await open();
try { await renew(); } catch (e) {}
Script.complete();
// 到這裡
