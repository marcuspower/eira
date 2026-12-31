/* Eira · Headquarters (the home page): your own folders and a calendar of your tasks.
   Folders are saved in S.hq, so they sync like everything else. Tasks, focus, habits and
   money are the app's own data. Loaded before the main script; it only touches the app's globals
   (S, persist, today, esc, ic, SHAPES, uid …) when it runs. */
(function () {
  const CSS = `
.hq{width:100%;flex:none;display:grid;grid-template-columns:minmax(0,1fr) 300px;min-height:100%}
.hq-body{padding:22px 26px 30px;display:flex;flex-direction:column;gap:20px;min-width:0}
.hq-sh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:13px}
.hq-sh h2{font-size:21px}.hq-sh h4{font-size:17px}.hq-sh .n{font-size:12.5px;font-weight:600;color:var(--muted)}
.hq-shelf{position:relative;display:grid;grid-template-columns:repeat(auto-fill,minmax(172px,1fr));gap:20px 18px}
.hq-fo{position:relative;aspect-ratio:1.24;display:block;width:100%;isolation:isolate}
.hq-fo .bk{position:absolute;inset:11% 0 0;border-radius:6px 22px 22px 22px;background:color-mix(in srgb,var(--c) 84%,#161412)}
.hq-fo .bk::before{content:"";position:absolute;left:0;top:-12%;width:44%;height:30%;border-radius:16px 16px 0 0;background:inherit}
.hq-fo .pp{position:absolute;left:8%;right:8%;top:17%;height:60%;border-radius:10px;background:var(--white);box-shadow:0 1px 3px rgba(60,40,20,.16);transition:transform .35s var(--ease)}
.hq-fo .pp+.pp{left:12%;right:5%;top:21%;background:#fff}
.hq-fo .fr{position:absolute;inset:31% 0 0;border-radius:18px 18px 22px 22px;background:var(--c);overflow:hidden;padding:14px 16px;display:flex;flex-direction:column;justify-content:flex-end;box-shadow:0 -3px 8px -4px rgba(60,40,20,.28);transform-origin:50% 100%;transition:transform .35s var(--ease);color:var(--ink)}
.hq-fo .fr svg{position:absolute;right:-9%;top:-16%;width:58%}
.hq-fo b{font:600 19px/1.12 var(--fd);letter-spacing:-.02em;position:relative;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.hq-fo small{font-size:12.5px;font-weight:600;opacity:.7;position:relative;margin-top:3px}
@media(hover:hover){button.hq-fo:hover .pp{transform:translateY(-9%) rotate(-1.6deg)}button.hq-fo:hover .pp+.pp{transform:translateY(-6%) rotate(1.8deg)}button.hq-fo:hover .fr{transform:perspective(600px) rotateX(-9deg)}}
.hq-shelf .hq-fo{-webkit-touch-callout:none;cursor:grab}.hq-shelf .hq-fo.drag{z-index:5;cursor:grabbing;filter:drop-shadow(0 16px 18px rgba(60,40,20,.32));transition:none}
.hq .hq-new{aspect-ratio:1.24;width:100%;border:2px dashed var(--dash,#BDAF97);border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;font-weight:600;font-size:14.5px;color:var(--ink2)}
.hq .hq-new:hover{border-color:var(--ink);background:var(--white)}
.hq-new span{width:40px;height:40px;border-radius:50%;background:var(--ink);color:var(--white);display:grid;place-items:center}
.hq-empty{display:grid;grid-template-columns:minmax(0,240px) minmax(0,1fr);gap:36px;align-items:center;background:#FBE3F0;border-radius:28px;padding:28px 32px}
.hq-empty h3{font-size:27px;letter-spacing:-.03em}.hq-empty p{margin:9px 0 18px;color:var(--ink2);max-width:42ch}
.hq-ideas{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px}
.hq .hq-ideas button{background:var(--white);border-radius:99px;padding:7px 13px;font-size:13px;font-weight:600}.hq .hq-ideas button:hover{background:var(--ink);color:var(--white)}
.hq-card{background:var(--white);border-radius:26px;padding:18px 20px;box-shadow:inset 0 0 0 1px rgba(189,175,151,.38);min-width:0}
.hq-card>.hq-sh{margin-bottom:6px}
.hq-row{display:flex;align-items:center;gap:10px;padding:5px 0;border-bottom:1px solid #F0E8DA;min-height:44px}
.hq-row .t{flex:1;min-width:0;overflow-wrap:anywhere;font-size:15px}.hq-row .mn{font-size:12.5px;font-weight:600;color:var(--muted);flex:none}
.hq-row input,.hq-cell input{flex:1;min-width:0;border:0;background:none;padding:6px 0;outline:none;font:inherit;font-size:15px;color:var(--ink);width:100%}
.hq-row.done input,.hq-row.done .t{text-decoration:line-through;opacity:.5}
.hq .hq-x{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:var(--muted);flex:none}.hq .hq-x:hover{background:var(--card);color:var(--ink)}.hq .hq-x.sure{background:var(--red);color:#fff}
.hq-add{display:flex;align-items:center;gap:8px;margin-top:10px}.hq-add .inp{flex:1;min-width:0}.hq-add .rbtn{flex:none}
.hq-none{color:var(--muted);font-size:14px;padding:6px 0}
.hq-rail{border-left:1px solid rgba(189,175,151,.38);padding:22px;display:flex;flex-direction:column;gap:22px;min-width:0}
.hq-rail .bigclock{justify-content:flex-start}
.hq-cal{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:12.5px;row-gap:2px}
.hq-cal i{font-style:normal;color:var(--muted);font-weight:600;font-size:11.5px;padding-bottom:5px}
.hq .hq-cal button{height:32px;width:32px;margin:auto;border-radius:50%;text-align:center;font-weight:600;position:relative;padding:0}
.hq .hq-cal button:hover{background:var(--card)}.hq .hq-cal .sel{background:var(--pink)}.hq .hq-cal .now{background:var(--ink);color:var(--white)}.hq .hq-cal .now.sel{box-shadow:0 0 0 3px var(--pink)}
.hq-cal .has::after{content:"";position:absolute;left:50%;bottom:3px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:#E58BBF}
.hq-ev{display:flex;align-items:center;gap:9px;border-radius:14px;padding:9px 13px;margin-top:6px;font-weight:600;font-size:13.5px}.hq-ev span{flex:1;min-width:0;overflow-wrap:anywhere}.hq-ev.done span{text-decoration:line-through;opacity:.55}.hq-ev small{font-weight:600;opacity:.75;font-variant-numeric:tabular-nums}
.hq .hq-gl{display:flex;align-items:center;gap:11px;padding:7px 0;font-weight:600;font-size:14px;width:100%}.hq-gl i{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;flex:none}.hq-gl span{flex:1}.hq-gl b{font:600 18px var(--fd)}
.hq-fp{grid-column:1/-1;padding:22px 26px 40px;display:flex;flex-direction:column;gap:18px;min-width:0}
.hq-cover{position:relative;overflow:hidden;border-radius:28px;background:var(--c);padding:22px 26px 24px;min-height:178px;display:flex;flex-direction:column;justify-content:space-between;gap:26px}
.hq-cover>svg{position:absolute;right:-20px;top:-34px;width:230px}.hq-cover .hq-top{display:flex;justify-content:space-between;position:relative}
.hq-cover .rbtn.lt{box-shadow:none}.hq .hq-cover .pill{background:var(--white);color:var(--ink)}
.hq-cover h1{font-size:42px;letter-spacing:-.04em;line-height:1.1;position:relative;overflow-wrap:anywhere}
.hq-blocks{columns:2;column-gap:14px;margin-bottom:-14px}.hq-blocks .hq-card{break-inside:avoid;margin-bottom:14px}
.hq-card .ti{font:600 18px var(--fd);letter-spacing:-.02em;border:0;background:none;outline:none;padding:4px 0;flex:1;min-width:0;width:100%;color:var(--ink)}
.hq-card textarea{display:block;width:100%;min-height:130px;border:0;background:none;resize:vertical;outline:none;font:inherit;line-height:1.6;font-size:15px;color:var(--ink);padding:0}
.hq-bar{height:10px;border-radius:99px;background:var(--card);overflow:hidden;margin:2px 0 8px}.hq-bar i{display:block;height:100%;border-radius:99px;background:var(--ink);transition:width .3s var(--ease)}
.hq-goal{padding:8px 0 4px;border-bottom:1px solid #F0E8DA}.hq-goal .hq-row{border:0;padding:0}.hq-goal .hq-row .num{width:62px;flex:none;background:var(--cream);border-radius:10px;text-align:center}
.hq .hq-step{background:var(--card);border-radius:99px;padding:7px 13px;font-weight:600;font-size:13px;flex:none;margin-left:auto}
.hq-cell{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) 32px;gap:10px;border-bottom:1px solid #F0E8DA;align-items:center;min-height:42px}.hq-cell.h input{font-size:13px;font-weight:600;color:var(--muted)}
.hq-left{font:600 30px var(--fd);letter-spacing:-.03em;margin-top:12px}.hq-left small{font:500 13.5px var(--fb);letter-spacing:0;color:var(--muted);margin-left:6px}
.hq-pick{display:flex;flex-wrap:wrap;gap:8px}
.hq .hq-kind,.hq-dlg .hq-kind{display:flex;align-items:center;gap:8px;background:var(--white);box-shadow:inset 0 0 0 1px rgba(189,175,151,.38);border-radius:99px;padding:9px 15px 9px 12px;font-weight:600;font-size:14px}
.hq .hq-kind:hover{box-shadow:inset 0 0 0 1.5px var(--ink)}.hq-dlg .hq-kind[aria-pressed=true]{background:var(--ink);color:var(--white);box-shadow:none}
.hq-dlg{border:0;padding:0;margin:auto;border-radius:30px;background:var(--cream);color:var(--ink);font-family:var(--fb);width:min(720px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;box-shadow:0 30px 80px -20px rgba(40,25,10,.5)}
.hq-dlg::backdrop{background:rgba(22,20,18,.5)}
.hq-mk{display:grid;grid-template-columns:270px minmax(0,1fr)}.hq-see{background:var(--card);display:grid;place-items:center;padding:28px}
.hq-mk form{padding:26px;display:flex;flex-direction:column;gap:18px;min-width:0}.hq-mk h3{font-size:25px}
.hq-lab{font-weight:600;font-size:13.5px;display:block;margin-bottom:8px}
.hq-dlg .hq-sw{width:38px;height:38px;border-radius:50%}.hq-sw[aria-pressed=true]{box-shadow:0 0 0 3px var(--cream),0 0 0 5px var(--ink)}
.hq-dlg .hq-shp{width:44px;height:44px;border-radius:14px;background:var(--white);display:grid;place-items:center;padding:0}.hq-shp svg{width:26px}.hq-shp[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--ink)}
.hq-end{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}.hq-dlg .hq-end .hq-del{margin-right:auto;color:var(--red);font-weight:600;font-size:14px;padding:8px 6px}
.hq-dlg .pill:disabled{opacity:.35;cursor:not-allowed}
@container os (min-width:761px){.app.home .main:has(>.hq){overflow-y:auto;padding:0}.main:has(>.hq)>.topbar{display:none}.app.home .main:has(>.hq)>.carry{flex:none}}
@container os (max-width:1120px){.hq{grid-template-columns:minmax(0,1fr)}.hq-rail{border-left:0;border-top:1px solid rgba(189,175,151,.38);display:grid;grid-template-columns:1fr 1fr;gap:26px}.hq-rail .hq-clock{display:none}.hq-blocks{columns:1}}
@container os (max-width:760px){
 .hq{min-height:0}.hq-body,.hq-fp,.hq-rail{padding:4px 0 18px}.hq-rail{padding-top:20px}.hq-body .d-acts{display:none}.hq-body .d-hi h1{font-size:29px}
 .hq-rail,.hq-empty{grid-template-columns:minmax(0,1fr)}.hq-shelf{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px}
 .hq-fo b{font-size:16.5px}.hq-fo .fr{padding:11px 13px}.hq-empty{padding:24px 20px;gap:22px}.hq-empty .hq-fo{max-width:200px}
 .hq-cover h1{font-size:33px}.hq-row input,.hq-cell input,.hq-card textarea,.hq-add .inp{font-size:16px}
 .hq .hq-cal button{width:38px;height:38px}
}
@media(max-width:760px){.hq-mk{grid-template-columns:minmax(0,1fr)}.hq-see{padding:18px}.hq-see .hq-fo{width:150px}.hq-mk form{padding:20px}.hq-dlg .inp{font-size:16px}}
@media(prefers-reduced-motion:reduce){.hq *{transition:none!important}}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  const COL = { pink: ['#F5B8DB', '#F0A2CD', 'Pink'], yellow: ['#F5D867', '#EDC744', 'Yellow'], blue: ['#B6CAEB', '#9DB8E4', 'Blue'], olive: ['#B3C07F', '#9FAF66', 'Olive'], lilac: ['#CDBDEB', '#B9A4E2', 'Lilac'], peach: ['#F3BFA6', '#ECA685', 'Peach'] };
  const ORDER = ['heart', 'star', 'cross', 'tri', 'blob'];
  const KIND = {
    list: ['Checklist', 'todo', () => ({ items: [] })], notes: ['Notes', 'note', () => ({ text: '' })], goals: ['Goals', 'target', () => ({ items: [] })],
    table: ['Table', 'grid', () => ({ cols: ['Name', 'Date', 'Note'], items: [] })], money: ['Money', 'wallet', () => ({ inn: '', items: [] })],
  };
  const num = (v) => parseFloat(String(v).replace(/[^\d.-]/g, '')) || 0;
  const data = () => { const h = (S.hq = S.hq || {}); h.folders = h.folders || []; return h; };
  const folder = (id) => data().folders.find((f) => f.id === id);
  const col = (c) => COL[c] || COL.pink;
  const shp = (k, c) => `<svg viewBox="0 0 100 100" aria-hidden="true">${(SHAPES[k] || SHAPES.heart)(c)}</svg>`;
  const draft = {}; // text typed in an "add" box but not added yet
  let D = null, dlg = null, dirty = 0;

  /* saving while typing: wait for a short pause, and never lose it when the app is closed */
  const later = () => { clearTimeout(dirty); dirty = setTimeout(flush, 500); };
  const flush = () => { if (!dirty) return; clearTimeout(dirty); dirty = 0; persist(); };
  addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  const commit = () => { clearTimeout(dirty); dirty = 0; persist(); renderAll(); };

  const card = (f, btn) => { const n = (f.blocks || []).length, c = col(f.c); return `<${btn ? 'button' : 'div'} class="hq-fo" style="--c:${c[0]}" ${btn ? `data-hq="open" data-i="${esc(f.id)}" aria-label="Open ${esc(f.n)}"` : ''}><span class="bk"></span><span class="pp"></span><span class="pp"></span><span class="fr">${shp(f.s, c[1])}<b>${esc(f.n || 'Folder name')}</b><small>${n ? n + (n === 1 ? ' section' : ' sections') : 'Empty'}</small></span></${btn ? 'button' : 'div'}>`; };
  const cut = (a, i, l) => `<button class="hq-x" data-hq="${a}" data-i="${i}" aria-label="${l || 'Remove'}">${ic('x', 15)}</button>`;
  const adder = (id, ph) => `<form class="hq-add" data-hqf="${id}"><input class="inp" data-in="hq:add:${id}" data-add="${id}" value="${esc(draft[id] || '')}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><button class="rbtn" aria-label="Add">${ic('plus', 18)}</button></form>`;
  const fld = (b, i, p, v, extra = '') => `<input data-in="hq:${b}:${i}:${p}" data-set="${b}" data-i="${i}" data-p="${p}" value="${esc(v)}" ${extra}>`;
  const rows = (L, k) => L.map((x, i) => `<div class="hq-row ${x.d ? 'done' : ''}"><button class="chk sm ${x.d ? 'on' : ''}" data-hq="tick:${k}" data-i="${i}" aria-label="Done: ${esc(x.t)}" aria-pressed="${!!x.d}">${ic('check', 11)}</button>${fld(k, i, 't', x.t, 'aria-label="Item"')}${cut('cut:' + k, i)}</div>`).join('');
  const left = (b) => num(b.inn) - b.items.reduce((a, x) => a + num(x.a), 0);
  const pct = (g) => Math.max(0, Math.min(100, num(g.to) ? num(g.now) / num(g.to) * 100 : 0));
  const block = (k) => ({ id: 'b' + uid(), k, t: KIND[k][0], ...KIND[k][2]() });
  const clockOf = (t) => { if (!t.at) return ''; const [h, m] = t.at.split(':').map(Number), d = new Date(); d.setHours(h, m, 0, 0); return fmtTime(d); };

  /* "14:00 Dentist" or "2:30 pm Dentist" becomes a task at that time */
  function parseTask(v) {
    const m = v.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s+(.+)$/i);
    if (m && (m[2] || m[3])) { let h = +m[1]; const mi = +(m[2] || 0), ap = (m[3] || '').toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; if (h < 24 && mi < 60) return { t: m[4].trim(), at: pad(h) + ':' + pad(mi) }; }
    return { t: v };
  }

  function home(os, greet) {
    const u = os.ui, H = data(), T = today(), L = S.tasks[T] || [], open = L.filter((t) => !t.done).length, ft = focusStats('Today'), hd = S.habits.filter((h) => hDone(h, T)).length;
    const sel = u.hqD || T, mk = addMonths(mKey(T), u.hqM || 0), first = parse(mk + '-01'), off = (first.getDay() + 6) % 7, dim = daysIn(mk);
    const day = [...(S.tasks[sel] || [])].sort((a, b) => (a.at || '99').localeCompare(b.at || '99')), tone = ['pink', 'yellow', 'blue', 'olive'];
    const shelf = H.folders.length
      ? `<div class="hq-sh"><h2>My folders</h2>${H.folders.length > 1 ? '<span class="n">Hold and drag to move</span>' : ''}</div><div class="hq-shelf">${H.folders.map((f) => card(f, true)).join('')}<button class="hq-new" data-hq="new"><span>${ic('plus', 20)}</span>New folder</button></div>`
      : `<div class="hq-empty">${card({ n: 'Your first folder', c: 'pink', s: 'heart' })}<div><h3>Make your first folder</h3><p>One folder for each part of your life. Pick its name, colour and what goes inside.</p><button class="pill" data-hq="new">${ic('plus', 16)} New folder</button><div class="hq-ideas">${['Studies', 'Content', 'Money', 'Health', 'Travel'].map((n) => `<button data-hq="new" data-i="${n}">${n}</button>`).join('')}</div></div></div>`;
    return `<div class="hq"><div class="hq-body">
   <div class="d-head"><div class="d-hi"><h1>${greet}</h1><p>${DAYS[parse(T).getDay()]}, ${parse(T).getDate()} ${MONL[parse(T).getMonth()]} · ${L.length ? (open ? `${open} ${open === 1 ? 'task' : 'tasks'} left today` : 'all tasks done') : 'nothing planned yet'}</p></div>
    <div class="d-acts">${TM.running ? `<button class="d-timer" data-act="mode" data-k="focus">${ic('timer', 14)}<span data-timer>${tText()}</span></button>` : ''}<button class="rbtn lt" data-act="modal" data-k="search" aria-label="Search" title="Search">${ic('search', 18)}</button><button class="rbtn lt" data-act="go" data-k="ai" aria-label="Ask Eira" title="Ask Eira">${ic('spark', 18)}</button><button class="rbtn" data-act="modal" data-k="quick" aria-label="Add" title="Add">${ic('plus', 19)}</button></div></div>
   <section>${shelf}</section>
  </div>
  <aside class="hq-rail">${S.settings.showClock ? `<div class="hq-clock" data-clock style="--cs:.4">${clockHTML()}</div>` : ''}
   <section><div class="hq-sh"><h4>${MONL[first.getMonth()]} ${first.getFullYear()}</h4><span style="display:flex"><button class="hq-x" data-hq="mon" data-i="-1" aria-label="Month before">${ic('cl', 16)}</button><button class="hq-x" data-hq="mon" data-i="1" aria-label="Next month">${ic('cr', 16)}</button></span></div>
    <div class="hq-cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x) => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(off)}${Array.from({ length: dim }, (_, i) => { const k = `${mk}-${pad(i + 1)}`; return `<button data-hq="day" data-i="${k}" class="${k === T ? 'now ' : ''}${k === sel ? 'sel ' : ''}${(S.tasks[k] || []).length ? 'has' : ''}" aria-label="${dayLabel(k)}" aria-pressed="${k === sel}">${i + 1}</button>`; }).join('')}</div>
    <div class="hq-sh" style="margin:16px 0 0"><h4 style="font-size:15px">${rel(sel)}</h4></div>${day.map((t, i) => `<div class="hq-ev ${t.done ? 'done' : ''}" style="background:${COL[tone[i % 4]][0]}"><span>${esc(t.t)}</span>${t.at ? `<small>${clockOf(t)}</small>` : ''}</div>`).join('') || `<p class="hq-none">${sel === T ? 'Nothing planned yet.' : 'Nothing on this day.'}</p>`}${adder('day', 'Like 14:00 Dentist')}</section>
   <section><h4 style="font-size:17px;margin-bottom:6px">At a glance</h4>${[['focus', 'timer', 'pink', 'Focus today', hmin(ft.total)], ['habits', 'flame', 'olive', 'Habits today', `${hd} of ${S.habits.length}`], ['money', 'wallet', 'blue', 'Spent this month', inr(monthTotals(mKey(T)).personal)]].map(([k, i, c, l, v]) => `<button class="hq-gl" data-act="go" data-k="${k}"><i style="background:${COL[c][0]}">${ic(i, 18)}</i><span>${l}</span><b>${v}</b></button>`).join('')}</section>
  </aside></div>`;
  }

  const BODY = {
    list: (b) => rows(b.items, b.id) + adder(b.id, 'Add to this list'),
    notes: (b) => `<textarea data-in="hq:${b.id}:text" data-note="${b.id}" placeholder="Write anything" aria-label="${esc(b.t)}">${esc(b.text)}</textarea>`,
    goals: (b) => b.items.map((g, i) => `<div class="hq-goal"><div class="hq-row">${fld(b.id, i, 't', g.t, 'aria-label="Goal"')}${cut('cut:' + b.id, i)}</div><div class="hq-bar"><i data-bar="${b.id}:${i}" style="width:${pct(g)}%"></i></div><div class="hq-row">${fld(b.id, i, 'now', g.now, 'class="num" inputmode="decimal" aria-label="Now"')}<span>of</span>${fld(b.id, i, 'to', g.to, 'class="num" inputmode="decimal" placeholder="Target" aria-label="Target"')}<button class="hq-step" data-hq="up:${b.id}" data-i="${i}" aria-label="Add one to ${esc(g.t)}">+1</button></div></div>`).join('') + adder(b.id, 'Add a goal'),
    table: (b) => `<div class="hq-cell h">${b.cols.map((c, i) => `<input data-in="hq:${b.id}:col${i}" data-col="${b.id}" data-i="${i}" value="${esc(c)}" aria-label="Column name">`).join('')}<span></span></div>${b.items.map((r, i) => `<div class="hq-cell">${['a', 'b', 'c'].map((p, n) => fld(b.id, i, p, r[p] || '', `placeholder="Add" aria-label="${esc(b.cols[n])}"`)).join('')}${cut('cut:' + b.id, i)}</div>`).join('')}${adder(b.id, 'Add a row')}`,
    money: (b) => `<div class="hq-row"><b style="flex:1">Money in</b><input data-in="hq:${b.id}:inn" inputmode="decimal" style="text-align:right" data-inn="${b.id}" value="${esc(b.inn)}" placeholder="₹0" aria-label="Money in"></div>${b.items.map((x, i) => `<div class="hq-row">${fld(b.id, i, 't', x.t, 'aria-label="For"')}${fld(b.id, i, 'a', x.a, 'inputmode="decimal" style="text-align:right" placeholder="₹0" aria-label="Amount"')}${cut('cut:' + b.id, i)}</div>`).join('')}<p class="hq-left"><span data-left="${b.id}">${inr(left(b))}</span><small>left</small></p>${adder(b.id, 'Where does it go?')}`,
  };
  const kinds = (a, on) => `<div class="hq-pick">${Object.entries(KIND).map(([k, [l, i]]) => `<button type="button" class="hq-kind" data-hq="${a}" data-i="${k}" ${on ? `aria-pressed="${on.includes(k)}"` : ''}>${ic(i, 17)}${l}</button>`).join('')}</div>`;
  const inside = (f) => `<div class="hq"><div class="hq-fp"><div class="hq-cover" style="--c:${col(f.c)[0]}">${shp(f.s, col(f.c)[1])}<div class="hq-top"><button class="rbtn lt" data-hq="back" aria-label="Back to Headquarters">${ic('cl', 18)}</button><button class="pill sm" data-hq="edit">${ic('edit', 15)} Edit folder</button></div><h1>${esc(f.n)}</h1></div>
   ${f.blocks.length ? `<div class="hq-blocks">${f.blocks.filter((b) => BODY[b.k]).map((b) => `<section class="hq-card" data-block="${b.id}"><div class="hq-sh"><input class="ti" data-in="hq:${b.id}:title" data-title="${b.id}" value="${esc(b.t)}" aria-label="Section name">${cut('cutb', b.id, 'Remove section')}</div>${BODY[b.k](b)}</section>`).join('')}</div>` : ''}
   <section><h2 style="font-size:19px;margin-bottom:12px">${f.blocks.length ? 'Add a section' : 'What goes in this folder?'}</h2>${kinds('addb')}</section></div></div>`;

  /* ---------- folder dialog ---------- */
  const q = (s) => dlg.querySelector(s);
  function see() { q('.hq-see').innerHTML = card({ ...D, blocks: D.id ? D.blocks : D.k }); q('.hq-ok').disabled = !D.n.trim(); }
  function maker() {
    dlg.innerHTML = `<div class="hq-mk"><div class="hq-see"></div><form><h3>${D.id ? 'Edit folder' : 'New folder'}</h3>
    <div><label class="hq-lab" for="hq-name">Name</label><input class="inp" id="hq-name" maxlength="40" value="${esc(D.n)}" placeholder="Like Studies" autocomplete="off"></div>
    <div><span class="hq-lab">Colour</span><div class="hq-pick">${Object.entries(COL).map(([k, c]) => `<button type="button" class="hq-sw" style="background:${c[0]}" data-hq="c" data-i="${k}" aria-label="${c[2]}" aria-pressed="${D.c === k}"></button>`).join('')}</div></div>
    <div><span class="hq-lab">Shape</span><div class="hq-pick">${ORDER.map((k) => `<button type="button" class="hq-shp" data-hq="s" data-i="${k}" aria-label="${k}" aria-pressed="${D.s === k}">${shp(k, '#161412')}</button>`).join('')}</div></div>
    ${D.id ? '' : `<div><span class="hq-lab">What goes inside? You can add more later</span>${kinds('k', D.k)}</div>`}
    <div class="hq-end">${D.id ? `<button type="button" class="hq-del" data-hq="del">Delete folder</button>` : ''}<button type="button" class="pill soft" data-hq="close">Cancel</button><button class="pill hq-ok">${D.id ? 'Save' : 'Create folder'}</button></div></form></div>`;
    see();
  }
  function openDlg(os, d) {
    D = d; D.sure = false;
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'hq-dlg'; dlg.setAttribute('aria-label', 'Folder'); document.body.appendChild(dlg);
      dlg.addEventListener('input', (e) => { if (e.target.id === 'hq-name') { D.n = e.target.value; see(); } });
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) return dlg.close();
        const b = e.target.closest('[data-hq]'); if (!b) return; const a = b.dataset.hq, i = b.dataset.i;
        if (a === 'close') dlg.close();
        else if (a === 'del') { if (!D.sure) { D.sure = true; b.textContent = 'Tap again to delete'; return; } data().folders = data().folders.filter((f) => f.id !== D.id); dlg.close(); D.os.ui.hqF = null; D.os.jumpTop = true; commit(); D.os.toast('Folder deleted'); }
        else { if (a === 'k') { D.k = D.k.includes(i) ? D.k.filter((x) => x !== i) : [...D.k, i]; b.setAttribute('aria-pressed', D.k.includes(i)); } else { D[a] = i; dlg.querySelectorAll(`[data-hq="${a}"]`).forEach((x) => x.setAttribute('aria-pressed', x === b)); } see(); }
      });
      dlg.addEventListener('submit', (e) => {
        e.preventDefault(); const n = D.n.trim(), o = D.os; if (!n) return;
        if (D.id) { const f = folder(D.id); if (f) Object.assign(f, { n, c: D.c, s: D.s }); dlg.close(); commit(); }
        else { data().folders.push({ id: 'f' + uid(), n, c: D.c, s: D.s, blocks: D.k.map(block) }); dlg.close(); commit(); o.toast(`${n} is ready`); }
      });
    }
    D.os = os; maker(); if (!dlg.open) dlg.showModal(); if (!d.id) q('#hq-name').focus();
  }

  /* ---------- events (one set per app window) ---------- */
  const blockIn = (os, id) => { const f = folder(os.ui.hqF); return f && f.blocks.find((b) => b.id === id); };
  const items = (os, k) => (blockIn(os, k) || { items: [] }).items;
  /* move a folder: drag it with a mouse, or press and hold it on a phone, then slide. Alt + arrow keys work too */
  let drag = null, moved = 0;
  function place() {
    const d = drag, shelf = d.b.parentElement;
    const sr = shelf.getBoundingClientRect(), x = d.x - sr.left, y = d.y - sr.top;
    const all = [...shelf.querySelectorAll('.hq-fo')], me = all.indexOf(d.b);
    const at = all.findIndex((c) => c !== d.b && x > c.offsetLeft && x < c.offsetLeft + c.offsetWidth && y > c.offsetTop && y < c.offsetTop + c.offsetHeight);
    if (at >= 0) {
      const was = all.map((c) => [c, c.offsetLeft, c.offsetTop]);
      if (at > me) all[at].after(d.b); else all[at].before(d.b);
      was.forEach(([c, l, t]) => { const dx = l - c.offsetLeft, dy = t - c.offsetTop; if (c !== d.b && (dx || dy)) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 220, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
    }
    d.b.style.transform = `translate(${x - d.gx - d.b.offsetLeft}px,${y - d.gy - d.b.offsetTop}px) scale(1.05) rotate(-2deg)`;
  }
  function lift() {
    const d = drag; if (!d || d.on || !d.b.isConnected) return; clearTimeout(d.t); d.on = true;
    const r = d.b.getBoundingClientRect(); d.gx = d.x0 - r.left; d.gy = d.y0 - r.top; d.b.classList.add('drag');
    if (d.touch && navigator.vibrate) try { navigator.vibrate(12); } catch (_) {}
    const main = d.b.closest('.main'); // scroll when the folder is held near the top or bottom edge
    d.s = setInterval(() => { if (!d.b.isConnected) return drop(); const r = main.getBoundingClientRect(), v = d.y < r.top + 60 ? -9 : d.y > r.bottom - 90 ? 9 : 0; if (v) { main.scrollTop += v; place(); } }, 16);
    place();
  }
  function drop() {
    const d = drag; if (!d) return; drag = null; clearTimeout(d.t); clearInterval(d.s); if (!d.on) return;
    moved = Date.now(); d.b.classList.remove('drag'); d.b.style.transform = '';
    if (d.b.isConnected) setOrder([...d.b.parentElement.querySelectorAll('.hq-fo')].map((c) => c.dataset.i));
  }
  function setOrder(ids) { const F = data().folders, n = [...F].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); if (n.some((f, i) => f !== F[i])) { data().folders = n; commit(); } }
  addEventListener('pointermove', (e) => {
    const d = drag; if (!d || e.pointerId !== d.id) return; d.x = e.clientX; d.y = e.clientY;
    if (!d.on) { const far = Math.hypot(d.x - d.x0, d.y - d.y0); if (d.touch) { if (far > 10) { clearTimeout(d.t); drag = null; } return; } if (far < 6) return; lift(); }
    if (!d.b.isConnected) return drop(); place();
  });
  addEventListener('pointerup', (e) => { if (drag && e.pointerId === drag.id) drop(); });
  addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.id) drop(); });

  function init(os) {
    const el = os.el, u = os.ui;
    el.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.hq-shelf .hq-fo'); if (!b || e.button || drag) return;
      drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse' };
      if (drag.touch) drag.t = setTimeout(lift, 320);
    });
    el.addEventListener('touchmove', (e) => { if (drag && drag.on) e.preventDefault(); }, { passive: false });
    el.addEventListener('contextmenu', (e) => { if (drag && drag.touch) e.preventDefault(); });
    el.addEventListener('keydown', (e) => {
      const b = e.target.closest('.hq-shelf .hq-fo'), v = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!b || !v || !e.altKey) return; e.preventDefault();
      const ids = data().folders.map((f) => f.id), i = ids.indexOf(b.dataset.i), n = i + v; if (n < 0 || n >= ids.length) return;
      ids.splice(n, 0, ids.splice(i, 1)[0]); setOrder(ids); const c = [...el.querySelectorAll('.hq-shelf .hq-fo')][n]; if (c) c.focus();
    });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-hq]'); if (!b) return; const [a, k] = b.dataset.hq.split(':'), i = b.dataset.i;
      if (a === 'open' && Date.now() - moved < 250) return; // the click that ends a drag
      if (a === 'new') { const n = data().folders.length; openDlg(os, { n: i || '', c: Object.keys(COL)[n % 6], s: ORDER[n % 5], k: ['list'] }); }
      else if (a === 'edit') openDlg(os, { ...folder(u.hqF) });
      else if (a === 'open' || a === 'back') { flush(); u.hqF = a === 'open' ? i : null; os.jumpTop = true; renderAll(); }
      else if (a === 'tick') { const x = items(os, k)[+i]; if (x) x.d = !x.d; commit(); }
      else if (a === 'cut') { items(os, k).splice(+i, 1); commit(); }
      else if (a === 'up') { const g = items(os, k)[+i]; if (g) g.now = num(g.now) + 1; commit(); }
      else if (a === 'addb') { const n = block(i), f = folder(u.hqF); if (!f) return; f.blocks.push(n); commit(); const c = el.querySelector(`[data-block="${n.id}"]`); if (c) c.scrollIntoView({ block: 'center' }); }
      else if (a === 'cutb') { const f = folder(u.hqF), x = f && f.blocks.find((y) => y.id === i); if (!x) return; if ((x.text || x.inn || (x.items || []).length) && !b.classList.contains('sure')) { b.classList.add('sure'); return os.toast('Tap again to remove this section'); } f.blocks = f.blocks.filter((y) => y !== x); commit(); }
      else if (a === 'day') { u.hqD = i; renderAll(); }
      else if (a === 'mon') { u.hqM = (u.hqM || 0) + +i; renderAll(); }
    });
    el.addEventListener('input', (e) => {
      const t = e.target, d = t.dataset; if (!d.in || !d.in.startsWith('hq:')) return;
      if (d.add) { draft[d.add] = t.value; return; }
      if (d.set) {
        const x = items(os, d.set)[+d.i]; if (!x) return; x[d.p] = t.value; const b = blockIn(os, d.set);
        if (b && b.k === 'money') el.querySelector(`[data-left="${b.id}"]`).textContent = inr(left(b));
        if (b && b.k === 'goals') el.querySelector(`[data-bar="${b.id}:${d.i}"]`).style.width = pct(x) + '%';
      } else {
        const b = blockIn(os, d.note || d.inn || d.title || d.col); if (!b) return;
        if (d.note) b.text = t.value; else if (d.title) b.t = t.value; else if (d.col) b.cols[+d.i] = t.value;
        else { b.inn = t.value; el.querySelector(`[data-left="${b.id}"]`).textContent = inr(left(b)); }
      }
      later();
    });
    el.addEventListener('submit', (e) => {
      const id = e.target.dataset.hqf; if (!id) return; e.preventDefault(); e.stopPropagation();
      const v = (draft[id] || '').trim(); if (!v) return; draft[id] = '';
      if (id === 'day') {
        const d = u.hqD || today(), p = parseTask(v);
        (S.tasks[d] = S.tasks[d] || []).push({ id: uid(), t: p.t, pri: 'normal', tag: u.nt.tag, est: +u.nt.est || 30, done: false, subs: [], ...(p.at ? { at: p.at } : {}) });
        commit(); os.toast(`Added to ${rel(d) === 'Today' ? 'today' : rel(d)}`); return;
      }
      const b = blockIn(os, id), L = items(os, id);
      L.push(!b || b.k === 'list' ? { t: v, d: false } : b.k === 'goals' ? { t: v, now: 0, to: '' } : b.k === 'table' ? { a: v, b: '', c: '' } : { t: v, a: '' });
      commit();
    });
  }

  window.EiraHQ = {
    init,
    html(os, greet) { const f = os.ui.hqF && folder(os.ui.hqF); if (!f) os.ui.hqF = null; return f ? inside(f) : home(os, greet); },
    /* Android back button: true when something here was closed */
    back(os) { if (dlg && dlg.open) { dlg.close(); return true; } if (os.ui.page === 'home' && os.ui.mode === 'home' && os.ui.hqF) { flush(); os.ui.hqF = null; os.jumpTop = true; renderAll(); return true; } return false; },
    search(s) {
      const out = []; data().folders.forEach((f) => {
        if (f.n.toLowerCase().includes(s)) out.push(['hq', f.n, 'Folder', 'sHq', f.id]);
        f.blocks.forEach((b) => { [b.text, ...(b.items || []).map((x) => x.t || [x.a, x.b, x.c].filter(Boolean).join(' · '))].forEach((t) => { if (t && t.toLowerCase().includes(s)) out.push(['hq', t.slice(0, 80), f.n, 'sHq', f.id]); }); });
      }); return out;
    },
  };
})();
