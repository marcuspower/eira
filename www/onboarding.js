// Eira welcome screens + Google-only sign-in. Drawn in a shadow root so it never touches the app's own styles.
(function(){
const CSS="\n:host{--ink:#161412;--cream:#FCF8F1;--line:#E6DED0;--pink:#F5B8DB;--yellow:#F5D867;--olive:#B3C07F;--blue:#B6CAEB;--black:#141110;\n --fd:\"Bricolage Grotesque\",system-ui,sans-serif;--fb:\"Figtree\",system-ui,sans-serif}\n*{box-sizing:border-box;margin:0;padding:0}\n:host{all:initial}\n.root{position:fixed;inset:0;z-index:2147483000;font-family:var(--fb);color:var(--ink);-webkit-font-smoothing:antialiased;overflow:hidden;transition:background-color .6s ease,opacity .35s ease;-webkit-tap-highlight-color:transparent;user-select:none}\n.root.out{opacity:0;pointer-events:none}\nbutton{font:inherit;border:0;background:none;color:inherit;cursor:pointer}\n\n/* ===== full-screen stage ===== */\n.stage{position:relative;height:100%;width:100%;overflow:hidden;display:grid;grid-template-rows:auto minmax(0,1fr) auto;padding:22px clamp(22px,4vw,64px) clamp(22px,3.4vh,40px)}\n.bars{display:flex;gap:6px;position:absolute;top:0;left:0;right:0;padding:10px clamp(22px,4vw,64px) 0;z-index:5}\n.bars i{flex:1;height:4px;border-radius:9px;background:rgba(22,20,18,.14);overflow:hidden}\n.bars i::after{content:\"\";display:block;height:100%;width:0;background:currentColor;border-radius:9px;transition:width .5s ease}\n.bars i.done::after,.bars i.on::after{width:100%}\n.top{display:flex;justify-content:space-between;align-items:center;padding-top:14px;position:relative;z-index:4}\n.brand{display:flex;align-items:center;gap:11px;font-family:var(--fd);font-weight:700;font-size:28px;letter-spacing:-.035em}\n.brand .mark{width:40px;height:40px;border-radius:12px;background:var(--ink);display:grid;place-items:center}\n.brand .mark svg{width:20px;height:20px}\n.skip{font-weight:700;font-size:15px;padding:10px 18px;border-radius:999px;background:rgba(22,20,18,.08)}\n.skip:hover{background:rgba(22,20,18,.14)}\n\n.body{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);align-items:center;gap:4vw;min-height:0;position:relative;z-index:2}\n.copy{display:flex;flex-direction:column;gap:22px;max-width:620px}\n.kicker{display:inline-flex;align-self:flex-start;align-items:center;gap:8px;font-size:13px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;background:rgba(22,20,18,.08);padding:8px 14px;border-radius:999px}\n.copy h1{font-family:var(--fd);font-weight:600;letter-spacing:-.045em;line-height:.95;font-size:clamp(48px,6.6vw,104px)}\n.copy h1 em{font-style:normal;background:var(--ink);color:var(--hl,#F5D867);display:inline-block;line-height:1;padding:0 .12em .06em;margin:.05em 0;border-radius:.16em;vertical-align:baseline}\n.copy p{font-size:clamp(16px,1.35vw,20px);line-height:1.5;opacity:.72;max-width:40ch}\n.visual{position:relative;height:100%;display:grid;place-items:center;min-height:0}\n\n.foot{display:flex;align-items:center;justify-content:space-between;gap:16px;position:relative;z-index:4}\n.count{font-family:var(--fd);font-weight:600;font-size:18px;letter-spacing:-.02em;opacity:.6}\n.count b{opacity:1;color:var(--ink)}\n.navs{display:flex;gap:10px;align-items:center}\n.next{display:flex;align-items:center;gap:12px;background:var(--ink);color:var(--cream);border-radius:999px;padding:18px 30px;font-weight:800;font-size:17px;transition:transform .15s}\n.next:hover{transform:translateX(3px)}\n.next svg,.back svg{width:19px;height:19px}\n.back{width:58px;height:58px;border-radius:50%;background:rgba(22,20,18,.08);display:grid;place-items:center}\n\n/* ===== shapes + art ===== */\n.deco{position:absolute;pointer-events:none;z-index:1}\n.deco svg{display:block;width:100%;height:auto}\n.spin{animation:spin 40s linear infinite}\n@keyframes spin{to{transform:rotate(360deg)}}\n.art{position:relative;width:520px;height:520px;zoom:var(--z,1)}\n.card{position:absolute;background:var(--cream);border-radius:28px;box-shadow:0 40px 80px -46px rgba(22,20,18,.6),0 2px 0 rgba(22,20,18,.04)}\n.float{position:absolute;display:flex;align-items:center;gap:9px;background:var(--ink);color:var(--cream);border-radius:999px;padding:12px 18px;font-weight:800;font-size:15px;box-shadow:0 24px 40px -24px rgba(22,20,18,.7);animation:bob 4s ease-in-out infinite;z-index:3;white-space:nowrap}\n.float.lt{background:var(--cream);color:var(--ink)}\n.float i{font-style:normal;font-size:17px}\n@keyframes bob{50%{transform:translateY(-10px)}}\n.lbl{font-weight:800;font-size:14px}\n.big{font-family:var(--fd);font-weight:600;letter-spacing:-.04em;line-height:1}\n.mono{font-variant-numeric:tabular-nums}\n.row{display:flex;align-items:center;gap:12px}\n.chk{width:26px;height:26px;border-radius:50%;border:2.2px solid var(--ink);flex:none;display:grid;place-items:center}\n.chk.on{background:var(--ink)}\n.chk.on svg{width:13px;height:13px;color:var(--cream)}\n.bar{height:9px;border-radius:9px;background:rgba(22,20,18,.1);overflow:hidden}\n.bar i{display:block;height:100%;border-radius:9px;background:var(--ink)}\n\n/* enter animations */\n.in-l{animation:inl .6s cubic-bezier(.2,.8,.2,1) both}\n.in-r{animation:inr .7s cubic-bezier(.2,.8,.2,1) both}\n@keyframes inl{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}\n@keyframes inr{from{opacity:0;transform:translateY(30px) scale(.96)}to{opacity:1;transform:none}}\n\n/* ===== login ===== */\n.login{color:var(--cream)}\n.login .bars i{background:rgba(252,248,241,.16)}\n.login .skip,.login .back{background:rgba(252,248,241,.1)}\n.login .brand .mark{background:var(--pink)}\n.login .body{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr)}\n.word{font-family:var(--fd);font-weight:700;letter-spacing:-.035em;line-height:.85;font-size:clamp(120px,17vw,290px);position:relative}\n.word span{display:block;font-family:var(--fb);font-weight:600;font-size:clamp(18px,1.6vw,24px);letter-spacing:0;opacity:.6;margin-top:22px;line-height:1.3}\n.sheet{background:var(--cream);color:var(--ink);border-radius:34px;padding:clamp(28px,3.4vw,48px);display:flex;flex-direction:column;gap:18px;max-width:520px;width:100%;justify-self:end;box-shadow:0 50px 90px -50px rgba(0,0,0,.8)}\n.sheet h2{font-family:var(--fd);font-weight:600;letter-spacing:-.04em;font-size:clamp(34px,3.2vw,48px);line-height:1}\n.sheet p{font-size:16.5px;line-height:1.5;opacity:.65}\n.perks{display:flex;flex-direction:column;gap:12px;margin:2px 0 4px}\n.perks div{display:flex;gap:12px;align-items:center;font-size:16px;font-weight:600}\n.perks b{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex:none}\n.perks b svg{width:17px;height:17px}\n.gbtn{display:flex;align-items:center;justify-content:center;gap:14px;width:100%;background:var(--ink);color:var(--cream);border-radius:999px;padding:19px 24px;font-weight:800;font-size:17px;transition:transform .15s}\n.gbtn:hover{transform:translateY(-2px)}\n.gbtn .g{width:30px;height:30px;border-radius:50%;background:#fff;display:grid;place-items:center}\n.gbtn .g svg{width:18px;height:18px}\n.fine{font-size:13px;opacity:.5;line-height:1.5;text-align:center}\n\n/* sizes */\n@media (max-height:860px) and (min-width:881px){.art{--z:.9}}\n@media (max-height:740px) and (min-width:881px){.art{--z:.78}.copy{gap:16px}}\n@media (min-height:1000px) and (min-width:1500px){.art{--z:1.2}}\n\n/* ===== phone ===== */\n@media (max-width:880px){\n .stage{padding:14px 20px calc(18px + env(safe-area-inset-bottom,0px))}\n .bars{padding:8px 20px 0}\n .top{padding-top:10px}\n .brand{font-size:23px}.brand .mark{width:34px;height:34px;border-radius:10px}\n .skip{font-size:14px;padding:8px 14px}\n .body{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto;gap:6px}\n .visual{order:-1}\n .art{--z:.62}\n .copy{gap:12px}\n .copy h1{font-size:42px}\n .copy p{font-size:15.5px}\n .kicker{font-size:11.5px;padding:6px 11px}\n .foot{margin-top:18px}\n .count{display:none}\n .navs{width:100%}\n .next{flex:1;justify-content:center;padding:17px}\n .back{width:56px;height:56px}\n .login .body{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}\n .login .visual{order:0}\n .word{font-size:96px;text-align:center}\n .word span{font-size:16px;margin-top:12px}\n .sheet{border-radius:28px;padding:24px 20px;gap:14px;justify-self:stretch;max-width:none}\n .sheet h2{font-size:32px}\n .sheet p{font-size:15px}\n .perks{gap:9px}.perks div{font-size:15px}\n .login .foot{display:none}\n}\n@media (max-width:880px) and (max-height:700px){.art{--z:.5}.copy h1{font-size:36px}}\n\n.gbtn[disabled]{opacity:.7;cursor:wait;transform:none}\n.note{font-size:14.5px;line-height:1.5;background:#F3EDE2;border-radius:16px;padding:12px 14px;font-weight:600}\n.note.err{background:#F7D3CA;color:#7A2418}\n.na .in-l,.na .in-r{animation:none}\n@media (max-width:880px){.hasnote .deco.sm{display:none}}\n.local{font-weight:800;font-size:15px;text-decoration:underline;text-underline-offset:4px;align-self:center;padding:4px}\n";

const I={
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 left:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
 star:c=>`<svg viewBox="0 0 24 24" fill="${c}"><path d="M12 2.8l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.1l6.1-.7z"/></svg>`,
 sync:'<svg viewBox="0 0 24 24" fill="none" stroke="#161412" stroke-width="2.2" stroke-linecap="round"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 13a8 8 0 0 0 14.3 4.9L20 16M4 4v4h4M20 20v-4h-4"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="#161412" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 spark:'<svg viewBox="0 0 24 24" fill="#161412"><path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/></svg>',
 google:'<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
};
const SH={
 star:c=>`<svg viewBox="0 0 100 100"><path fill="${c}" d="M50 0l11 28 30-8-18 26 27 18-31 4 2 32-21-24-21 24 2-32-31-4 27-18L9 20l30 8z"/></svg>`,
 heart:c=>`<svg viewBox="0 0 100 100"><path fill="${c}" d="M50 90C20 68 4 52 4 32 4 16 16 6 30 6c9 0 16 5 20 12 4-7 11-12 20-12 14 0 26 10 26 26 0 20-16 36-46 58z"/></svg>`,
 blob:c=>`<svg viewBox="0 0 100 100"><path fill="${c}" d="M78 14c13 11 20 30 14 47S66 92 48 94 12 84 6 66 8 26 24 14 65 3 78 14z"/></svg>`,
 tri:c=>`<svg viewBox="0 0 100 100"><path fill="${c}" d="M50 6c4 0 7 2 9 6l36 66c4 8-1 16-10 16H15C6 94 1 86 5 78l36-66c2-4 5-6 9-6z"/></svg>`,
 circle:c=>`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${c}"/></svg>`,
 flower:c=>`<svg viewBox="0 0 100 100"><g fill="${c}"><circle cx="50" cy="24" r="24"/><circle cx="76" cy="50" r="24"/><circle cx="50" cy="76" r="24"/><circle cx="24" cy="50" r="24"/><circle cx="50" cy="50" r="20"/></g></svg>`
};
const deco=(s,c,st,cls='')=>`<div class="deco ${cls}" style="${st}">${SH[s](c)}</div>`;
const chk=on=>`<span class="chk ${on?'on':''}">${on?I.check:''}</span>`;

const SL=[
 {bg:'#F5D867',hl:'#F5D867',kick:'Welcome to Eira',h:'Your whole day, <em>one</em> calm place.',p:'Tasks, focus, habits, journal and money, together on your phone and your laptop.',
  shapes:()=>deco('star','#F9E7A0','width:min(46vw,620px);right:-8vw;top:-14vh','spin')+deco('blob','#E9C64A','width:min(30vw,420px);left:-9vw;bottom:-16vh'),
  art:()=>`<div class="art">
   <div class="card" style="left:10px;top:30px;width:240px;padding:24px;transform:rotate(-6deg)"><div class="lbl">Tasks</div><div class="big" style="font-size:64px;margin-top:10px">1<span style="font-size:30px;opacity:.35">/6</span></div><div style="display:flex;gap:7px;align-items:flex-end;margin-top:14px">${[30,42,58,14,20,14].map((h,i)=>`<i style="display:block;width:16px;height:${h}px;border-radius:8px;background:${i==2?'#161412':'#F5D867'}"></i>`).join('')}</div></div>
   <div class="card" style="right:6px;top:0;width:250px;padding:24px;background:#F5B8DB;transform:rotate(5deg)"><div class="lbl">Focus</div><div class="big mono" style="font-size:58px;margin-top:12px">25:00</div><div style="font-size:14px;opacity:.6;margin-top:8px;font-weight:600">7-day streak</div></div>
   <div class="card" style="left:30px;bottom:20px;width:250px;padding:24px;background:#B3C07F;transform:rotate(4deg)"><div class="lbl">Habits</div><div style="display:flex;gap:8px;margin-top:18px">${[1,1,0,1,0].map(chk).join('')}</div><div style="font-size:14px;opacity:.65;margin-top:14px;font-weight:600">23-day streak</div></div>
   <div class="card" style="right:0;bottom:50px;width:250px;padding:24px;background:#B6CAEB;transform:rotate(-4deg)"><div class="lbl">Money</div><div class="big" style="font-size:46px;margin-top:12px">₹13,460</div><div class="bar" style="margin-top:14px;background:rgba(255,255,255,.6)"><i style="width:67%"></i></div></div>
   <div class="float" style="left:170px;top:236px"><i>✦</i> All in one app</div>
  </div>`},
 {bg:'#F5B8DB',hl:'#F5B8DB',kick:'Focus',h:'Focus that <em>actually</em> sticks.',p:'Pomodoro, countdown or stopwatch. Every session lands on your timeline, and a little tree grows while you work.',
  shapes:()=>deco('heart','#F9CFE5','width:min(40vw,560px);right:-7vw;top:-12vh')+deco('flower','#EFA3CC','width:min(26vw,360px);left:-7vw;bottom:-12vh','spin'),
  art:()=>`<div class="art">
   <div class="card" style="left:40px;top:20px;width:440px;height:470px;padding:30px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px">
    <div style="display:inline-flex;background:#F3EDE2;border-radius:999px;padding:5px;gap:2px;font-size:14px;font-weight:700"><span style="background:#161412;color:#FCF8F1;border-radius:999px;padding:9px 16px">Pomodoro</span><span style="padding:9px 13px">Countdown</span><span style="padding:9px 13px">Stopwatch</span></div>
    <svg viewBox="0 0 120 120" style="width:120px;margin-top:14px"><ellipse cx="60" cy="108" rx="40" ry="6" fill="rgba(22,20,18,.12)"/><rect x="56" y="76" width="8" height="30" rx="4" fill="#7A6447"/><circle cx="60" cy="60" r="26" fill="#9AAB63"/><circle cx="44" cy="72" r="15" fill="#B3C07F"/><circle cx="76" cy="70" r="16" fill="#8A9C55"/></svg>
    <div class="big mono" style="font-size:112px;margin-top:4px">25:00</div>
    <div style="font-size:15px;opacity:.7;margin-top:8px">On: <b>Revise DBMS normalisation</b></div>
    <div style="display:flex;justify-content:center;gap:16px;margin-top:18px;align-items:center"><span style="width:48px;height:48px;border-radius:50%;background:#F3EDE2"></span><span style="width:74px;height:74px;border-radius:50%;background:#161412;display:grid;place-items:center"><svg viewBox="0 0 24 24" width="24" fill="#FCF8F1"><path d="M8 5l11 7-11 7z"/></svg></span><span style="width:48px;height:48px;border-radius:50%;background:#F3EDE2"></span></div>
   </div>
   <div class="float" style="right:-34px;top:250px"><i>🔥</i> 7-day streak</div>
   <div class="float lt" style="left:-30px;bottom:70px;animation-delay:-2s"><i>⏱</i> 2h 00m today</div>
  </div>`},
 {bg:'#B3C07F',hl:'#C9D39A',kick:'Habits & journal',h:'Small habits. <em>Big</em> streaks.',p:'Tick off your daily habits, write a few lines at night, and plan tomorrow in one go.',
  shapes:()=>deco('tri','#C9D39A','width:min(34vw,470px);right:-6vw;top:-10vh')+deco('circle','#9AAB63','width:min(26vw,360px);left:-8vw;bottom:-14vh'),
  art:()=>`<div class="art">
   <div class="card" style="right:-40px;top:70px;width:230px;height:290px;padding:24px;background:#F5D867;transform:rotate(7deg)"><div class="lbl">Journal</div><div style="font-size:15px;line-height:1.6;margin-top:12px;opacity:.8">Finished DBMS notes, gym done. Tomorrow: edit reel #14 first thing.</div></div>
   <div class="card" style="left:-10px;top:30px;width:350px;padding:26px">
    <div style="display:flex;justify-content:space-between;align-items:baseline"><b class="big" style="font-size:28px">Today</b><span style="font-size:14px;opacity:.55;font-weight:600">4 of 5</span></div>
    <div class="bar" style="margin:14px 0 6px"><i style="width:80%;background:#9AAB63"></i></div>
    ${[['Drink water','8 / 8 glasses',1,'#B6CAEB'],['Workout','13-day streak',1,'#B3C07F'],['Read','20 pages',1,'#F5D867'],['Meditate','23-day streak',1,'#B3C07F'],['No sugar','5-day streak',0,'#F5B8DB']].map(([n,s,o,c])=>`<div class="row" style="padding:12px 0;border-top:1px solid #EDE7DA"><span style="width:38px;height:38px;border-radius:50%;background:${c};flex:none"></span><div style="flex:1"><div style="font-weight:800;font-size:16px">${n}</div><div style="font-size:13px;opacity:.55">${s}</div></div>${chk(o)}</div>`).join('')}
   </div>
   <div class="float" style="right:10px;bottom:40px"><i>🔥</i> 23 days</div>
  </div>`},
 {bg:'#B6CAEB',hl:'#B6CAEB',kick:'Money',h:'Know where your <em>money</em> goes.',p:'Add an expense in two taps, or share a GPay or PhonePe payment straight to Eira. Budgets warn you before you overspend.',
  shapes:()=>deco('circle','#CFDBF1','width:min(36vw,500px);right:-8vw;top:-14vh')+deco('star','#9DB6E0','width:min(28vw,380px);left:-8vw;bottom:-14vh','spin'),
  art:()=>`<div class="art">
   <div class="card" style="left:20px;top:40px;width:460px;padding:28px;background:#F5B8DB;transform:rotate(-3deg)"><div style="font-size:13px;font-weight:800;letter-spacing:.12em;opacity:.6">PERSONAL SPENDING</div><div class="big" style="font-size:66px;margin-top:10px">₹13,460</div><div style="font-size:15px;opacity:.6;font-weight:600;margin-top:6px">of ₹20,000 this month</div><div class="bar" style="margin-top:16px;background:rgba(255,255,255,.55)"><i style="width:67%"></i></div></div>
   <div class="card" style="left:60px;top:270px;width:420px;padding:10px 24px">${[['Power and oats','Gym food · UPI','₹340','#9AAB63'],['Chai and snacks','Misc · Cash','₹120','#F5D867'],['Lavalier mic','Phone/Assets · Bank','₹2,830','#B6CAEB']].map(([a,b,c,d],i)=>`<div class="row" style="padding:13px 0;${i?'border-top:1px solid #EDE7DA':''}"><span style="width:12px;height:12px;border-radius:50%;background:${d}"></span><div style="flex:1"><div style="font-weight:800;font-size:16px">${a}</div><div style="font-size:13px;opacity:.55">${b}</div></div><b class="mono" style="font-size:17px">${c}</b></div>`).join('')}</div>
   <div class="float" style="right:-10px;top:10px"><i>↗</i> Shared from GPay</div>
   <div class="float lt" style="left:-20px;bottom:30px;animation-delay:-2s"><i>✓</i> ₹6,540 left</div>
  </div>`},
];

let i=0,host=null,root=null,A=null,note=null,busy=false,metaOld=null,tx=null;
const N=SL.length+1,CFG={google:null,local:null};
const meta=()=>document.querySelector('meta[name=theme-color]');
function bars(){return `<div class="bars">${[...Array(N)].map((_,k)=>`<i class="${k<i?'done':k===i?'on':''}"></i>`).join('')}</div>`}
function setBg(c){A.style.backgroundColor=c;const m=meta();if(m)m.content=c}
function render(still){
 if(!A)return;
 if(i>=SL.length){
  setBg('#141110');
  A.innerHTML=`<div class="stage login ${still?'na':''} ${note?'hasnote':''}">
   ${deco('star','#F5D867','width:min(26vw,360px);right:-7vw;bottom:-16vh','spin')+deco('heart','#F5B8DB','width:min(20vw,280px);left:22vw;bottom:-15vh')+deco('circle','#B6CAEB','width:min(7vw,96px);left:4vw;top:20vh','sm')+deco('tri','#B3C07F','width:min(9vw,120px);left:40vw;top:12vh','sm')}
   ${bars()}
   <div class="top"><div class="brand"><span class="mark">${I.star('#161412')}</span>Eira</div><span></span></div>
   <div class="body">
    <div class="visual in-l"><div class="word">Eira<span>Plan your day. Focus deeply. Grow a little every day.</span></div></div>
    <div class="sheet in-r">
     <h2>Let's get you in.</h2>
     <p>Sign in once and Eira keeps your phone and laptop in sync.</p>
     <div class="perks"><div><b style="background:#F5D867">${I.sync}</b>Same data on every device</div><div><b style="background:#F5B8DB">${I.lock}</b>Only you can see your data</div><div><b style="background:#B6CAEB">${I.spark}</b>Ask Eira works right away</div></div>
     <button class="gbtn" data-a="google" ${busy?'disabled':''}><span class="g">${I.google}</span>${busy?'Signing in…':'Continue with Google'}</button>
     ${note?`<div class="note ${note.err?'err':''}">${note.t}</div>${note.local?'<button class="local" data-a="local">Continue on this device</button>':''}`:''}
     <div class="fine">By continuing you agree to Eira's Terms and Privacy Policy.</div>
    </div>
   </div>
   <div class="foot"><button class="back" data-a="back" aria-label="Back">${I.left}</button><span></span></div>
  </div>`;
  return;
 }
 const s=SL[i];setBg(s.bg);
 A.innerHTML=`<div class="stage" style="--hl:${s.hl}">
  ${s.shapes()}
  ${bars()}
  <div class="top"><div class="brand"><span class="mark">${I.star(s.bg)}</span>Eira</div><button class="skip" data-a="skip">Skip</button></div>
  <div class="body">
   <div class="copy in-l"><span class="kicker">${s.kick}</span><h1>${s.h}</h1><p>${s.p}</p></div>
   <div class="visual in-r">${s.art()}</div>
  </div>
  <div class="foot"><div class="count"><b>0${i+1}</b> / 0${SL.length}</div><div class="navs">${i?`<button class="back" data-a="back" aria-label="Back">${I.left}</button>`:''}<button class="next" data-a="next">${i===SL.length-1?'Get started':'Next'}${I.arrow}</button></div></div>
 </div>`;
}
function go(n){n=Math.max(0,Math.min(SL.length,n));if(n===i)return;i=n;note=null;render()}
function onKey(e){if(!A)return;if(e.key==='ArrowRight'&&i<SL.length){go(i+1);e.stopPropagation()}else if(e.key==='ArrowLeft'&&i>0){go(i-1);e.stopPropagation()}}
window.EiraOnb={
 get isOpen(){return !!A},
 init(c){Object.assign(CFG,c||{})},
 open(start){
  i=Math.max(0,Math.min(SL.length,start||0));note=null;busy=false;
  if(!A){
   const m=meta();metaOld=m?m.content:null;
   host=document.createElement('div');host.id='onb';document.body.appendChild(host);
   root=host.attachShadow({mode:'open'});
   root.innerHTML=`<style>${CSS}</style><div class="root"></div>`;A=root.querySelector('.root');
   A.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='next')go(i+1);else if(a==='back')go(i-1);else if(a==='skip')go(SL.length);
    else if(a==='google'){if(!busy&&CFG.google)CFG.google()}else if(a==='local'){if(CFG.local)CFG.local()}});
   A.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
   A.addEventListener('touchend',e=>{if(tx===null)return;const d=e.changedTouches[0].clientX-tx;tx=null;if(d<-50&&i<SL.length)go(i+1);else if(d>50&&i>0)go(i-1)});
   document.addEventListener('keydown',onKey,true);
  }
  render();
 },
 close(){
  if(!A)return;const h=host;A.classList.add('out');document.removeEventListener('keydown',onKey,true);
  const m=meta();if(m&&metaOld)m.content=metaOld;
  A=null;root=null;host=null;setTimeout(()=>h.remove(),380);
 },
 back(){if(!A||i===0)return false;go(i-1);return true},
 busy(b){busy=!!b;if(A&&i>=SL.length)render(true)},
 note(t,o){note=t?{t,err:!!(o&&o.err),local:!!(o&&o.local)}:null;busy=false;if(A&&i>=SL.length)render(true)},
};
})();
