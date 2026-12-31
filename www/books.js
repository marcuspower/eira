/* Eira · Books: upload PDF, EPUB and TXT files, sort them on shelves and read them here.
   The files, reading position and shelves stay on this device (IndexedDB "eira-books" + localStorage
   "eira-books"); they are not part of the synced data. Everything lives in two shadow roots, so its
   styles never touch the rest of the app: `host` sits inside the page, `over` holds the reader and dialogs.
   pdf.js is copied to vendor/pdfjs by scripts/build-web.mjs and loaded only when a PDF is used. */
(function () {
const CSS=`:host{all:initial;display:block;color:var(--ink);font:15px/1.45 var(--fb);-webkit-font-smoothing:antialiased;--hair:inset 0 0 0 1px rgba(189,175,151,.38)}
*{box-sizing:border-box;min-width:0}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0;text-align:inherit}
input,textarea{font:inherit;color:var(--ink)}
:focus-visible{outline:2.5px solid var(--blue2);outline-offset:2px}
h1,h2,h3,h4,p{margin:0}
h1,h2,h3,h4{font-family:var(--fd);font-weight:600;letter-spacing:-.02em;line-height:1.1}
svg{display:block;flex:none}
.head{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}
.head h1{font-size:34px;letter-spacing:-.035em;line-height:1.05}
.head p{color:var(--muted);font-weight:500;font-size:14px;margin-top:7px}
.acts{display:flex;gap:8px}
.rbtn{width:40px;height:40px;border-radius:50%;background:var(--ink);color:var(--white);display:grid;place-items:center;flex:none}
.rbtn.lt{background:var(--white);color:var(--ink);box-shadow:var(--hair)}
.seg{display:flex;gap:6px;flex-wrap:wrap}
.seg button{box-shadow:inset 0 0 0 1px var(--line);padding:7px 15px;border-radius:99px;font-size:13px;font-weight:600;color:var(--ink2)}
.seg .on{background:var(--ink);color:var(--white);box-shadow:none}
.pill{display:inline-flex;align-items:center;justify-content:center;gap:7px;background:var(--ink);color:var(--white);border-radius:99px;padding:11px 18px;font-weight:600;font-size:14px;white-space:nowrap}
.pill.soft{background:var(--card);color:var(--ink)}.pill.sm{padding:8px 14px;font-size:13px}.pill:disabled{opacity:.35;cursor:not-allowed}
.sh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.sh h2{font-size:21px}
[hidden]{display:none!important}
.bk-page{padding:2px 0 30px;display:flex;flex-direction:column;gap:30px;max-width:1240px;margin:0 auto}
.inp{width:100%;border:1.5px solid var(--line);background:var(--white);border-radius:14px;padding:10px 13px;font-size:15px;outline:none}
.inp:focus{border-color:var(--ink)}.inp::placeholder{color:var(--muted)}
.find{position:relative}.find svg{position:absolute;left:15px;top:50%;margin-top:-9px;color:var(--muted);pointer-events:none}
.find .inp{padding:12px 16px 12px 42px;border-radius:99px;background:var(--card);border-color:transparent}.find .inp:focus{background:var(--white);border-color:var(--ink)}
/* cover */
.cv{position:relative;display:block;text-align:left;width:100%;aspect-ratio:2/3;border-radius:5px 9px 9px 5px;overflow:hidden;background:var(--white);box-shadow:0 0 0 1px rgba(60,40,20,.1),0 10px 18px -10px rgba(60,40,20,.45)}
.cv img{width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block}
.cv::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.16),rgba(255,255,255,.22) 3.5%,rgba(0,0,0,.07) 6%,transparent 10%);pointer-events:none}
.cv.gen{container-type:inline-size;background:var(--c)}
.cv.gen svg{position:absolute;width:104%;right:-26%;bottom:-8%}
.cv.gen b{position:absolute;left:12%;right:9%;top:9%;font:600 13.5cqw/1.08 var(--fd);letter-spacing:-.03em;overflow-wrap:break-word;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.cv.gen i{position:absolute;left:12%;right:9%;bottom:6%;font:600 7.4cqw/1.2 var(--fb)}
/* continue reading */
.cont{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(290px,1fr);gap:14px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 6px;margin:-2px}
.cr{display:grid;grid-template-columns:62px minmax(0,1fr);gap:15px;align-items:center;background:var(--white);box-shadow:var(--hair);border-radius:22px;padding:12px 18px 12px 12px;max-width:460px}
.cr:hover{box-shadow:inset 0 0 0 1.5px var(--ink)}
.cr b{font:600 16.5px/1.18 var(--fd);letter-spacing:-.02em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.cr small{display:block;color:var(--muted);font-size:13px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pr{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums}
.pr span{flex:1;height:6px;border-radius:9px;background:var(--card2);overflow:hidden}.pr span i{display:block;height:100%;border-radius:9px;background:var(--ink)}
/* collections */
.cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:16px}
.co{position:relative;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;width:100%;height:286px;border-radius:28px;background:var(--c);overflow:hidden;text-align:center;padding:16px 18px}
.co .top{display:flex;justify-content:space-between;font-size:12.5px;font-weight:600}.co .top span{display:flex;align-items:center;gap:5px}
.co h3{font-size:22px;letter-spacing:-.03em;margin-top:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-bottom:3px}
.co p{font-size:13px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:19px}
.fan{position:absolute;left:0;right:0;bottom:-26px;height:172px}
.fan .cv{position:absolute;width:112px;left:50%;bottom:0;margin-left:-56px;transform:translate(var(--x),var(--y)) rotate(var(--r));transition:transform .4s var(--ease);border:2px solid var(--white);border-radius:7px}
.co:hover .fan .cv{transform:translate(calc(var(--x)*1.1),calc(var(--y) - 12px)) rotate(calc(var(--r)*1.25))}
.fan .none{position:absolute;left:50%;bottom:0;width:112px;height:164px;margin-left:-56px;border:2px dashed rgba(22,20,18,.4);border-radius:9px;display:grid;place-items:center}
.newc{height:286px;border:2px dashed var(--dash);border-radius:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-weight:600}
.newc:hover{border-color:var(--ink);background:var(--white)}
/* version 2: big card and four-cover shelves */
.kg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(400px,540px);gap:16px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity;margin:0 -30px;padding:0 30px;scroll-padding:30px}
.kc{display:grid;grid-template-columns:44% minmax(0,1fr);border-radius:28px;overflow:hidden;background:var(--card);min-height:262px;scroll-snap-align:start}
.kc .art{position:relative;background:var(--c);display:grid;place-items:center;overflow:hidden}.kc .art>svg{position:absolute;inset:0;width:100%;height:100%}
.kc .cv{width:62%;max-width:150px;z-index:1;transition:transform .3s var(--ease)}.kc:hover .cv{transform:translateY(-4px) rotate(-1.5deg)}
.kc .inf{padding:22px 24px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.kc h3{font-size:24px;letter-spacing:-.03em;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;padding-bottom:2px}
.kc p{color:var(--ink2);margin-top:4px}.kc .go{font-weight:600;font-size:13.5px;margin-top:16px}
.kc .bar{width:100%;height:6px;border-radius:9px;background:var(--card2);overflow:hidden;margin:9px 0 18px}.kc .bar i{display:block;height:100%;border-radius:9px;background:#E58BBF}
.ys{display:grid;grid-auto-flow:column;grid-auto-columns:196px;gap:18px;overflow-x:auto;scrollbar-width:none;align-items:start}.ys.wide{grid-auto-flow:row;grid-template-columns:repeat(auto-fill,minmax(150px,196px));overflow:visible}
.ys button>b{display:block;font:600 17px/1.2 var(--fd);letter-spacing:-.02em;margin-top:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-bottom:2px}.ys button>small{color:var(--muted);font-size:13px}
.mz{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:3px;aspect-ratio:1;border-radius:26px;overflow:hidden;transition:transform .3s var(--ease)}.ys button:hover .mz{transform:translateY(-4px)}
.mz .cv{aspect-ratio:auto;height:100%;border-radius:0;box-shadow:none}.mz .cv.gen b{font-size:14.5cqw;top:10%;-webkit-line-clamp:3}.mz .cv.gen i{display:none}.mz .cv.gen svg{width:86%;right:-20%;bottom:-30%}
.mz .blank{display:grid;place-items:center;background:var(--c);opacity:.55}.mz .blank svg{width:46%}
.mz.add{display:grid;grid-template:1fr/1fr;place-items:center;border:2px dashed var(--dash)}
.md{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.mc{position:relative;height:150px;border-radius:26px;background:var(--c);overflow:hidden;padding:20px 122px 18px 20px;display:flex;flex-direction:column;justify-content:space-between}
.mc h3{font-size:18.5px}.mc small{font-size:13px;font-weight:500;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mc .cv{position:absolute;right:16px;top:28px;width:90px;transform:rotate(7deg);transition:transform .3s var(--ease)}.mc:hover .cv{transform:rotate(3deg) translateY(-8px)}
.more{font-weight:600;font-size:14px;color:var(--muted);padding:6px 2px}.more:hover{color:var(--ink)}
/* grid */
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:24px 20px}
.bk .cv{transition:transform .25s var(--ease)}.bk .open{display:block;width:100%}.bk .open:hover .cv{transform:translateY(-5px)}
.bk .mt{display:flex;align-items:flex-start;gap:2px;margin-top:10px}
.bk .mt>div{flex:1}.bk b{font-weight:600;font-size:14.5px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.bk small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}
.dot{width:32px;height:32px;margin:-6px -8px 0 0;border-radius:50%;display:grid;place-items:center;flex:none;color:var(--muted)}.dot:hover{background:var(--card);color:var(--ink)}
.nil{color:var(--muted);padding:6px 0}
/* shelf */
.shelfw{margin:0 -30px;position:relative}
.shelf{display:flex;gap:26px;overflow-x:auto;padding:16px 34px 0;scrollbar-width:none;align-items:flex-end;position:relative;z-index:1}
.shelf.fly{overflow:visible}
.shelf button{width:132px;flex:none}.shelf .cv{border-radius:4px 7px 0 0;box-shadow:0 0 0 1px rgba(60,40,20,.1),9px 0 14px -8px rgba(60,40,20,.5)}
.shelf button:hover .cv{transform:translateY(-7px)}.shelf .cv{transition:transform .25s var(--ease)}
.plank{height:18px;background:repeating-linear-gradient(91deg,rgba(50,22,6,.17) 0 2px,transparent 2px 17px,rgba(255,206,150,.09) 17px 19px,transparent 19px 41px),linear-gradient(#A8683A,#8C5129 32%,#74401E);box-shadow:0 12px 16px -9px rgba(60,35,15,.55),inset 0 1px 0 rgba(255,220,180,.4)}
.chead{display:grid;grid-template-columns:40px 1fr auto;align-items:center;gap:14px}.chead>div:nth-child(2){text-align:center}
.chead h1{font-size:30px;letter-spacing:-.035em;overflow-wrap:anywhere}.chead p{color:var(--muted);margin-top:4px;font-size:14px}
/* empty */
.zero{background:#FBE3F0;border-radius:32px;padding:44px 40px;display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:48px;align-items:center;min-height:380px}
.zero .fan{position:relative;height:230px;bottom:0}.zero .fan .cv{width:140px;margin-left:-70px}
.zero h2{font-size:32px;letter-spacing:-.035em}.zero p{color:var(--ink2);margin:10px 0 22px;max-width:44ch}
.txt{font-weight:600;font-size:14px;text-decoration:underline;text-underline-offset:3px;padding:10px 4px}
.drop{position:fixed;inset:12px;border-radius:32px;background:rgba(245,184,219,.94);z-index:30;display:grid;place-items:center;font:600 34px var(--fd);letter-spacing:-.03em;pointer-events:none;border:3px dashed var(--ink)}
/* dialog */
dialog{border:0;padding:0;border-radius:30px;background:var(--cream);color:var(--ink);width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-shadow:0 30px 80px -20px rgba(40,25,10,.5)}
dialog::backdrop{background:rgba(22,20,18,.5)}
.mk{padding:26px;display:flex;flex-direction:column;gap:18px}.mk h3{font-size:25px}
.mk label,.lab{font-weight:600;font-size:13.5px;display:block;margin-bottom:8px}
.pick{display:flex;flex-wrap:wrap;gap:8px}
.sw{width:38px;height:38px;border-radius:50%}.sw[aria-pressed=true]{box-shadow:0 0 0 3px var(--cream),0 0 0 5px var(--ink)}
.kind{background:var(--white);box-shadow:var(--hair);border-radius:99px;padding:9px 15px;font-weight:600;font-size:14px}.kind[aria-pressed=true]{background:var(--ink);color:var(--white);box-shadow:none}
.pbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:12px;max-height:270px;overflow:auto;padding:5px}
.pbs button{position:relative;opacity:.62;border-radius:9px}.pbs button[aria-pressed=true]{opacity:1;box-shadow:0 0 0 3px var(--ink)}
.pbs button[aria-pressed=true]::after{content:"";position:absolute;right:-5px;top:-5px;width:24px;height:24px;border-radius:50%;background:var(--ink) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FFFAF3' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.500l4.500 4.500L19 7'/%3E%3C/svg%3E") center/14px no-repeat}
.end{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}.end .del{margin-right:auto;background:none;color:var(--red);padding-inline:6px}
.toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);opacity:0;background:var(--ink);color:var(--white);padding:11px 20px;border-radius:99px;font-weight:600;font-size:14px;transition:.25s;pointer-events:none;z-index:60;text-align:center;max-width:90vw}.toast.on{opacity:1;transform:translate(-50%,0)}
/* reader */
.rd{--bg:#F7EFE2;--fg:#231F1B;--dim:#7A7164;--ln:#DCD1BE;--sf:#FFFAF3;position:fixed;inset:0;z-index:40;background:var(--bg);color:var(--fg);display:grid;grid-template-rows:auto minmax(0,1fr) auto;animation:up .32s var(--ease)}
.rd[data-th=white]{--bg:#FFFFFF;--ln:#E5E1DA;--sf:#F6F3EE}.rd[data-th=night]{--bg:#181614;--fg:#DDD3C4;--dim:#9A8F80;--ln:#38332E;--sf:#272320}
@keyframes up{from{transform:translateY(26px);opacity:0}}
.rd header{display:grid;grid-template-columns:1fr minmax(0,2fr) 1fr;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px}
.rd header>div:last-child{display:flex;justify-content:flex-end;gap:4px}
.rd .ib{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:var(--fg)}.rd .ib:hover,.rd .ib[aria-expanded=true]{background:var(--sf)}
.rd .ib[aria-pressed=true] svg{fill:#E58BBF;stroke:#E58BBF}
.rd .tt{text-align:center;font-weight:600;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd .tt small{display:block;font-weight:500;font-size:12.5px;color:var(--dim);overflow:hidden;text-overflow:ellipsis}
.stage{position:relative;overflow:hidden}
.stage iframe{position:absolute;border:0;background:transparent;transition:opacity .16s}
.stage .msg{position:absolute;inset:0;display:grid;place-items:center;font-weight:600;color:var(--dim);text-align:center;padding:30px}
.turn{position:absolute;top:50%;margin-top:-24px;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:var(--dim);z-index:2}.turn:hover{background:var(--sf);color:var(--fg)}.turn.l{left:14px}.turn.r{right:14px}.turn:disabled{opacity:.25;pointer-events:none}
.scr{position:absolute;inset:0;overflow:auto;padding:8px 0 40px;background:color-mix(in srgb,var(--bg) 93%,#000)}
.pg{position:relative;margin:0 auto 14px;background:#fff;box-shadow:0 2px 14px -4px rgba(40,25,10,.3)}.pg canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.rd[data-th=night] .pg{background:#1b1b1b;box-shadow:none}.rd[data-th=night] .pg canvas{filter:invert(.89) hue-rotate(180deg)}
.rd[data-th=cream] .pg canvas{filter:sepia(.16) brightness(.985)}
.rd footer{display:grid;grid-template-columns:minmax(0,190px) minmax(0,1fr) 190px;align-items:center;gap:18px;padding:8px 24px calc(14px + env(safe-area-inset-bottom,0px));font-size:13px;font-weight:600;color:var(--dim);font-variant-numeric:tabular-nums}
.rd footer span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd footer span:last-child{text-align:right}
input[type=range]{appearance:none;width:100%;height:24px;background:none;margin:0;cursor:pointer}
input[type=range]::-webkit-slider-runnable-track{height:5px;border-radius:9px;background:linear-gradient(90deg,var(--fg) var(--v,0%),var(--ln) var(--v,0%))}
input[type=range]::-webkit-slider-thumb{appearance:none;width:18px;height:18px;border-radius:50%;background:var(--fg);margin-top:-6.500px}
input[type=range]::-moz-range-track{height:5px;border-radius:9px;background:var(--ln)}input[type=range]::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:var(--fg)}
.pan{position:absolute;right:14px;top:calc(62px + env(safe-area-inset-top,0px));width:330px;max-width:calc(100% - 28px);max-height:calc(100% - 150px);overflow:auto;background:var(--sf);border-radius:24px;padding:18px;z-index:5;box-shadow:0 24px 60px -18px rgba(0,0,0,.45),0 0 0 1px var(--ln)}
.pan h4{font-size:14px;margin:0 0 9px}.pan .set+.set{margin-top:18px}
.tri{display:flex;gap:6px}.tri button{flex:1;text-align:center;padding:10px 6px;border-radius:13px;font-weight:600;font-size:14px;box-shadow:inset 0 0 0 1px var(--ln)}.tri button[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--fg)}
.tri output{flex:1;display:grid;place-items:center;font-weight:600}
.pan .seg{margin-bottom:10px}.pan .seg button{color:var(--fg);box-shadow:inset 0 0 0 1px var(--ln)}.pan .seg .on{background:var(--fg);color:var(--bg);box-shadow:none}
.ln{display:flex;width:100%;justify-content:space-between;gap:12px;padding:10px 6px;border-bottom:1px solid var(--ln);font-size:14.5px;font-weight:500}.ln:last-child{border:0}.ln span{overflow-wrap:anywhere}.ln:hover{color:#D573AC}.ln small{color:var(--dim);flex:none}
.pan p{color:var(--dim);font-size:14px;padding:4px 6px}
@media(max-width:760px){
  .bk-page{padding:0 0 10px;gap:26px}.head h1{font-size:29px}
  .kg{grid-auto-columns:88%;margin:0 -16px;padding:0 16px;scroll-padding:16px}.kc{min-height:212px}.kc .inf{padding:16px 16px 16px 18px}.kc h3{font-size:20px}.kc .go{margin-top:10px}.kc .bar{margin-bottom:14px}.kc .cv{width:70%}
  .ys:not(.wide){grid-auto-columns:150px;gap:14px;margin:0 -16px;padding:0 16px}.ys.wide{grid-template-columns:1fr 1fr}.md{grid-template-columns:minmax(0,1fr);gap:12px}.mc{height:128px}
  .cont{grid-auto-columns:82%}.cols{grid-template-columns:minmax(0,1fr)}.co{height:262px}
  .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 16px}
  .shelfw{margin:0 -16px}.shelf{gap:18px;padding-inline:20px}.shelf button{width:104px}.plank{height:14px}
  .zero{grid-template-columns:minmax(0,1fr);padding:28px 22px 32px;gap:26px}.zero .fan{height:180px}.zero .fan .cv{width:112px;margin-left:-56px}.zero h2{font-size:27px}
  .chead h1{font-size:25px}.mk{padding:20px}.inp{font-size:16px}
  .rd header{grid-template-columns:42px minmax(0,1fr) auto;padding-inline:8px;gap:4px}.rd .tt{text-align:left}
  .rd footer{grid-template-columns:minmax(0,1fr) auto;padding-inline:18px;gap:2px 12px}.rd footer label{grid-column:1/-1;grid-row:2}
  .turn{display:none}.rd.calm header,.rd.calm footer{visibility:hidden}
  .pan{left:10px;right:10px;width:auto;max-width:none;top:auto;bottom:calc(10px + env(safe-area-inset-bottom,0px));max-height:70%}
  .toast{bottom:96px;width:max-content}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}`;
const host=document.createElement('div'),over=document.createElement('div');host.className='books-host';over.className='books-over';over.style.cssText='position:relative;z-index:90';
const A1=host.attachShadow({mode:'open'}),A2=over.attachShadow({mode:'open'});
A1.innerHTML=`<style>${CSS}</style><div id="pg"></div>`;
A2.innerHTML=`<style>${CSS}</style><div class="rd" id="rd" role="dialog" aria-label="Reader" hidden></div><dialog id="dlg" aria-label="Edit"></dialog><div class="drop" id="drop" hidden>Drop your books here</div><input type="file" id="file" accept=".pdf,.epub,.txt,application/pdf,application/epub+zip,text/plain" multiple hidden aria-label="Add book files"><div class="toast" id="toast" role="status"></div>`;
document.body.appendChild(over);
const $=s=>A1.querySelector(s)||A2.querySelector(s),$$=s=>[...A1.querySelectorAll(s),...A2.querySelectorAll(s)];
const on=(ev,fn)=>[A1,A2].forEach(r=>r.addEventListener(ev,fn));
const COL={pink:['#F5B8DB','#F0A2CD','Pink'],yellow:['#F5D867','#EDC744','Yellow'],blue:['#B6CAEB','#9DB8E4','Blue'],olive:['#B3C07F','#9FAF66','Olive'],lilac:['#CDBDEB','#B9A4E2','Lilac'],peach:['#F3BFA6','#ECA685','Peach']};
const shp=(k,c)=>`<svg viewBox="0 0 100 100" aria-hidden="true">${SHAPES[k](c)}</svg>`;
const TN=Object.keys(COL),SN=['star','heart','blob','tri','cross'];
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2800)};
/* ---------- storage: files live in IndexedDB on this device ---------- */
let dbp;const DB=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open('eira-books',1);r.onupgradeneeded=()=>{r.result.createObjectStore('books',{keyPath:'id'});r.result.createObjectStore('files')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(st,fn)=>{const d=await DB();return new Promise((ok,no)=>{const t=d.transaction(st,'readwrite'),r=fn(...st.map(s=>t.objectStore(s)));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})};
const putBook=b=>tx(['books'],s=>s.put(b)).catch(()=>toast('Could not save. Storage may be full'));
const LS='eira-books';let S={v:2,cols:[],pref:{th:'cream',fs:19,ff:'serif',z:1}};try{S={...S,...JSON.parse(localStorage.getItem(LS))}}catch(_){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(_){}};
let B=[],page=null,q='',flt='all',D=null,sure=false;
const book=id=>B.find(b=>b.id===id),recent=L=>[...L].sort((a,b)=>(b.read||b.added)-(a.read||a.added));
const inCol=c=>recent(c.books.map(book).filter(Boolean));
const ago=t=>{const d=Math.floor((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/864e5);return d<1?'Today':d===1?'Yesterday':d<30?d+' days ago':new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
/* ---------- zip + epub + txt + pdf ---------- */
function unzip(buf){const v=new DataView(buf),u=new Uint8Array(buf);let e=buf.byteLength-22;const min=Math.max(0,e-65535);while(e>=min&&v.getUint32(e,true)!==0x06054b50)e--;if(e<min||e<0)throw Error('bad zip');
 const M=new Map();let p=v.getUint32(e+16,true);for(let n=v.getUint16(e+10,true);n--;){if(v.getUint32(p,true)!==0x02014b50)break;const nl=v.getUint16(p+28,true);M.set(new TextDecoder().decode(u.subarray(p+46,p+46+nl)),{m:v.getUint16(p+10,true),cs:v.getUint32(p+20,true),us:v.getUint32(p+24,true),o:v.getUint32(p+42,true)});p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 const bytes=async n=>{const f=M.get(n);if(!f)return null;const s=f.o+30+v.getUint16(f.o+26,true)+v.getUint16(f.o+28,true),raw=u.subarray(s,s+f.cs);if(!f.m)return raw;return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())};
 return{M,bytes,text:async n=>{const b=await bytes(n);return b&&new TextDecoder().decode(b)}}}
const xml=s=>new DOMParser().parseFromString(s,'application/xml'),byTag=(d,n)=>[...d.getElementsByTagNameNS('*',n)];
const rel=(base,h)=>{try{const u=new URL(h,'http://x/'+base.split('/').map(encodeURIComponent).join('/'));if(u.host!=='x')return null;return{f:decodeURIComponent(u.pathname.slice(1)),h:decodeURIComponent(u.hash.slice(1))}}catch(_){return null}};
async function epub(buf){const z=unzip(buf);if(z.M.has('META-INF/rights.xml'))throw Error('locked');
 const c=await z.text('META-INF/container.xml');if(!c)throw Error('not epub');const opf=byTag(xml(c),'rootfile')[0].getAttribute('full-path'),d=xml(await z.text(opf));
 const it={};byTag(d,'item').forEach(x=>{const r=rel(opf,x.getAttribute('href'));it[x.getAttribute('id')]={f:r&&r.f,t:x.getAttribute('media-type')||'',p:x.getAttribute('properties')||''}});
 const ch=byTag(d,'itemref').filter(x=>x.getAttribute('linear')!=='no').map(x=>it[x.getAttribute('idref')]).filter(x=>x&&z.M.has(x.f)).map(x=>({f:x.f,size:z.M.get(x.f).us||1}));if(!ch.length)throw Error('no chapters');
 const urls=new Map(),url=async f=>{if(!urls.has(f)){const b=await z.bytes(f);urls.set(f,b?URL.createObjectURL(new Blob([b],{type:/\.svg$/i.test(f)?'image/svg+xml':''})):'')}return urls.get(f)};
 const all=Object.values(it),idx=new Map(ch.map((x,i)=>[x.f,i]));
 return{ch,idx,meta:{n:byTag(d,'title')[0]?.textContent.trim(),by:byTag(d,'creator').map(x=>x.textContent.trim()).filter(Boolean).join(', ')},
  async cover(){const m=byTag(d,'meta').find(x=>x.getAttribute('name')==='cover'),i=all.find(x=>/cover-image/.test(x.p))||(m&&it[m.getAttribute('content')])||all.find(x=>/^image\//.test(x.t)&&/cover/i.test(x.f));if(!i||!/^image\//.test(i.t))return null;const b=await z.bytes(i.f);return b&&new Blob([b],{type:i.t})},
  async toc(){const n=all.find(x=>/\bnav\b/.test(x.p)),x=all.find(x=>/dtbncx/.test(x.t));let L=[];const add=(t,h,b)=>{const r=h&&rel(b,h);if(r&&idx.has(r.f)&&t)L.push({t:t.replace(/\s+/g,' ').trim(),c:idx.get(r.f),h:r.h})};
   if(n){const s=await z.text(n.f),navs=byTag(xml(s||''),'nav'),nv=navs.find(e=>[...e.attributes].some(a=>/type$/.test(a.name)&&a.value==='toc'))||navs[0];if(nv)byTag(nv,'a').forEach(a=>add(a.textContent,a.getAttribute('href'),n.f))}
   if(!L.length&&x)byTag(xml(await z.text(x.f)||''),'navPoint').forEach(p=>add(byTag(p,'text')[0]?.textContent,byTag(p,'content')[0]?.getAttribute('src'),x.f));return L},
  async html(i){const f=ch[i].f,s=await z.text(f);let h=new DOMParser().parseFromString(s,'application/xhtml+xml');if(byTag(h,'parsererror').length)h=new DOMParser().parseFromString(s,'text/html');
   let css='';for(const l of byTag(h,'link'))if(/stylesheet/i.test(l.getAttribute('rel')||'')){const r=rel(f,l.getAttribute('href')||'');if(r)css+=(await z.text(r.f)||'')+'\n'}byTag(h,'style').forEach(x=>css+=x.textContent+'\n');
   css=css.replace(/@import[^;]+;/g,'').replace(/url\([^)]*\)/g,'none').replace(/<\//g,'');
   ['script','style','link','meta','base','iframe','object','embed','form','audio','video'].forEach(t=>byTag(h,t).forEach(x=>x.remove()));
   for(const x of [...byTag(h,'img'),...byTag(h,'image')]){for(const a of ['src','href','xlink:href']){const v=x.getAttribute(a);if(!v)continue;const r=rel(f,v);x.setAttribute(a,r?await url(r.f):'')}}
   for(const e of h.getElementsByTagName('*'))for(const a of [...e.attributes])if(/^on/i.test(a.name))e.removeAttribute(a.name);
   const b=byTag(h,'body')[0];return{css,html:b?[...b.childNodes].map(x=>x.nodeType===1&&h.contentType!=='text/html'?new XMLSerializer().serializeToString(x).replace(/<([a-z0-9]+)([^<>]*)\/>/gi,(m,t,a)=>/^(br|hr|img|image|path|rect|circle|use|line|polygon|col|wbr)$/i.test(t)?m:`<${t}${a}></${t}>`):x.nodeType===1?x.outerHTML:esc(x.textContent)).join(''):''}},
  link:(i,h)=>{const r=rel(ch[i].f,h);return r&&idx.has(r.f)?{c:idx.get(r.f),h:r.h}:null},close:()=>urls.forEach(u=>u&&URL.revokeObjectURL(u))}}
function txt(buf){let s;try{s=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(_){const u=new Uint8Array(buf);s=new TextDecoder(u[0]===255&&u[1]===254?'utf-16le':'windows-1252').decode(buf)}
 const ps=s.replace(/\r\n?/g,'\n').split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean),ch=[],toc=[];let cur=null;
 for(const p of ps){const hd=p.length<70&&/^(chapter|part|book|adhyay|section)\b/i.test(p);if(!cur||cur.size>24000||hd&&cur.size>400){cur={ps:[],size:0};ch.push(cur)}if(hd)toc.push({t:p.replace(/\s+/g,' '),c:ch.length-1,h:'h'+cur.ps.length});cur.ps.push(hd?`<h2 id="h${cur.ps.length}">${esc(p)}</h2>`:`<p>${esc(p).replace(/\n/g,s.length/ps.length<130?'<br>':' ')}</p>`);cur.size+=p.length}
 if(!ch.length)throw Error('empty');return{ch,toc:async()=>toc,html:async i=>({css:'',html:ch[i].ps.join('')}),link:()=>null,close(){}}}
let pdfm;const pdfLib=()=>pdfm||(pdfm=import(new URL('vendor/pdfjs/pdf.min.js',location.href)).then(m=>{m.GlobalWorkerOptions.workerSrc=new URL('vendor/pdfjs/pdf.worker.min.js',location.href).href;return m}));
const pdfOpen=async buf=>{const m=await pdfLib(),b=new URL('vendor/pdfjs/',location.href).href;return m.getDocument({data:new Uint8Array(buf.slice(0)),cMapUrl:b+'cmaps/',cMapPacked:true,standardFontDataUrl:b+'standard_fonts/',wasmUrl:b+'wasm/'}).promise};
async function thumb(src,w,h){const W=360,H=Math.min(Math.round(W*h/w),W*2),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(src,0,0,W,W*h/w);return c.toDataURL('image/jpeg',.82)}
const clean=n=>n.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').replace(/\s*\(\d+\)$/,'').replace(/\s+/g,' ').trim()||'Untitled';
async function read1(file){const buf=await file.arrayBuffer(),h=new Uint8Array(buf,0,Math.min(5,buf.byteLength)),sig=String.fromCharCode(...h),ext=file.name.split('.').pop().toLowerCase();
 const b={id:'b'+uid(),n:clean(file.name),by:'',type:'',cover:null,added:Date.now(),read:0,pct:0,loc:null,marks:[],size:file.size,file:file.name};
 if(sig==='%PDF-'||ext==='pdf'){b.type='pdf';const d=await pdfOpen(buf);try{b.pages=d.numPages;const p=await d.getPage(1),v0=p.getViewport({scale:1}),v=p.getViewport({scale:480/v0.width}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await p.render({canvas:c,canvasContext:c.getContext('2d'),viewport:v}).promise;b.cover=await thumb(c,c.width,c.height)}finally{d.loadingTask.destroy()}}
 else if(sig.startsWith('PK')&&ext==='epub'){b.type='epub';const e=await epub(buf);if(e.meta.n)b.n=e.meta.n;b.by=e.meta.by||'';b.est=Math.max(1,Math.round(e.ch.reduce((a,c)=>a+c.size,0)/1900));try{const c=await e.cover();if(c){const u=URL.createObjectURL(c),i=new Image;i.src=u;await i.decode();b.cover=await thumb(i,i.naturalWidth||400,i.naturalHeight||600);URL.revokeObjectURL(u)}}catch(_){}e.close()}
 else if(ext==='txt'){b.type='txt';txt(buf);b.est=Math.max(1,Math.round(buf.byteLength/1500))}
 else throw Error('type');
 return[b,new Blob([buf])]}
let queue=Promise.resolve();const addFiles=files=>{const L=[...files],c=page;return queue=queue.then(()=>addNow(L,c)).catch(e=>console.warn(e))};
async function addNow(files,col){if(!files.length)return;let ok=[],bad=[],dup=0;
 for(const[i,f]of files.entries()){toast(files.length>1?`Adding ${i+1} of ${files.length}`:'Adding '+clean(f.name));
  const had=B.find(b=>b.file===f.name&&b.size===f.size);if(had){dup++;if(col&&!col.books.includes(had.id)){col.books.unshift(had.id);col.at=Date.now()}continue}
  try{const[b,blob]=await read1(f);await tx(['books','files'],(x,y)=>{x.put(b);y.put(blob,b.id)});B.push(b);ok.push(b);if(col){col.books.unshift(b.id);col.at=Date.now()}}
  catch(e){console.warn('add failed',f.name,e.name,e.message);bad.push([f.name,e])}}
 save();draw();if(ok.length)navigator.storage?.persist?.();
 if(bad.length){const[n,e]=bad[0];toast(e.name==='QuotaExceededError'?'No space left on this device':e.name==='PasswordException'?`${n} has a password. Remove it first`:e.message==='locked'?`${n} is copy protected`:e.message==='type'?`${n} won't open. Use PDF, EPUB or TXT`:`${n} looks damaged`)}
 else if(ok.length)toast(ok.length===1?ok[0].n+' added':ok.length+' books added');else if(dup)toast(col?'Added to this collection':'You already have this book')}
/* ---------- library ---------- */
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt())>>>0,7);
const cover=(b,at='')=>{if(b.cover)return `<span class="cv" ${at}><img src="${b.cover}" alt="" draggable="false"></span>`;const h=hash(b.n),c=COL[TN[h%TN.length]];return `<span class="cv gen" style="--c:${c[0]}" ${at}>${shp(SN[(h>>>4)%SN.length],c[1])}<b>${esc(b.n)}</b>${b.by?`<i>${esc(b.by)}</i>`:''}</span>`};
const FAN={1:[[0,0,0]],2:[[-46,8,-7],[46,8,7]],3:[[-78,14,-9],[78,14,9],[0,0,0]]};
const fan=(L)=>{const n=Math.min(3,L.length),o=n===3?[L[0],L[2],L[1]]:L;return n?FAN[n].map((f,i)=>cover(o[i],'')
 .replace('class="cv',`data-b="${o[i].id}" data-r="${f[2]}" class="cv`).replace(/style="|(?=><)/,m=>m?`style="--x:${f[0]}px;--y:${f[1]}px;--r:${f[2]}deg;`:` style="--x:${f[0]}px;--y:${f[1]}px;--r:${f[2]}deg"`)).join(''):`<span class="none">${ic('plus',22)}</span>`};
const state=b=>b.pct>=99.5?'Finished':b.pct>0?Math.max(1,Math.round(b.pct))+'%':b.by||({pdf:b.pages+(b.pages===1?' page':' pages'),epub:'EPUB',txt:'Text'})[b.type];
const tile=b=>`<div class="bk"><button class="open" data-a="read" data-i="${b.id}" aria-label="Read ${esc(b.n)}">${cover(b)}</button><div class="mt"><div><b>${esc(b.n)}</b><small>${esc(state(b))}</small></div><button class="dot" data-a="bedit" data-i="${b.id}" aria-label="Options for ${esc(b.n)}">${ic('dots',17)}</button></div></div>`;
const match=b=>(b.n+' '+b.by).toLowerCase().includes(q.trim().toLowerCase());
function gridHTML(){let L=page?inCol(page):recent(B);L=L.filter(match);if(!page)L=L.filter(b=>flt==='all'||(flt==='read'?b.pct>0&&b.pct<99.5:b.pct>=99.5));return L.length?`<div class="grid">${L.map(tile).join('')}</div>`:`<p class="nil">${q?`No book matches “${esc(q)}”.`:flt==='read'?'Nothing in progress. Open a book to start.':flt==='done'?'No finished books yet.':'No books here yet.'}</p>`}
const search=ph=>`<div class="find">${ic('search',18)}<input class="inp" id="q" type="search" placeholder="${ph}" aria-label="${ph}" value="${esc(q)}" autocomplete="off"></div>`;
function home(){
 if(!B.length)return `<div class="bk-page"><div class="head"><div><h1>Books</h1></div></div><section class="zero"><div class="fan" aria-hidden="true">${FAN[3].map((f,i)=>{const c=COL[['yellow','blue','pink'][i]];return `<span class="cv gen" style="--c:${c[0]};--x:${f[0]}px;--y:${f[1]}px;--r:${f[2]}deg">${shp(['star','tri','heart'][i],c[1])}</span>`}).join('')}</div><div><h2>Add your first book</h2><p>Choose PDF, EPUB or TXT files. They stay on this device, and Eira remembers the page you stopped on.</p><button class="pill" data-a="add">${ic('plus',16)} Choose files</button></div></section></div>`;
 const go=recent(B).filter(b=>b.pct>0&&b.pct<99.5).slice(0,4),done=B.filter(b=>b.pct>=99.5).length;
 return `<div class="bk-page"><div class="head"><div><h1>Books</h1><p>${B.length} ${B.length===1?'book':'books'}${done?` · ${done} finished`:''}</p></div><div class="acts"><button class="rbtn lt" data-a="ver" aria-label="Change layout" title="Change layout">${ic(S.v===2?'books':'grid',18)}</button><button class="pill" data-a="add">${ic('plus',16)} Add books</button></div></div>
 ${go.length?`<section><div class="sh"><h2>Continue reading</h2></div><div class="cont">${go.map(b=>`<button class="cr" data-a="read" data-i="${b.id}">${cover(b)}<span><b>${esc(b.n)}</b><small>${esc(b.by||ago(b.read))}</small><span class="pr"><span><i style="width:${b.pct}%"></i></span>${Math.max(1,Math.round(b.pct))}%</span></span></button>`).join('')}</div></section>`:''}
 <section><div class="sh"><h2>Collections</h2></div><div class="cols">${S.cols.map(c=>{const L=inCol(c);return `<button class="co" style="--c:${COL[c.c][0]}" data-a="col" data-i="${c.id}" aria-label="Open ${esc(c.n)}"><span class="top"><span>${ic('clock',14)}${ago(c.at)}</span><span>${ic('books',14)}${L.length}</span></span><h3>${esc(c.n)}</h3><p>${esc(c.note)}</p><span class="fan">${fan(L)}</span></button>`}).join('')}<button class="newc" data-a="cnew"><span class="rbtn">${ic('plus',20)}</span>New collection</button></div></section>
 <section><div class="sh" style="flex-wrap:wrap"><h2>All books</h2><div class="seg">${[['all','All'],['read','Reading'],['done','Finished']].map(([k,l])=>`<button class="${flt===k?'on':''}" data-a="flt" data-i="${k}" aria-pressed="${flt===k}">${l}</button>`).join('')}</div></div>${search('Search by title or author')}<div id="grid" style="margin-top:22px">${gridHTML()}</div></section></div>`}
const left=b=>{const n=Math.max(1,Math.round((b.pages||b.est||1)*(1-b.pct/100)));return `${b.pages?'':'About '}${n} ${n===1?'page':'pages'} to go`};
const art=b=>{const h=hash(b.n),k=TN[(h+2)%TN.length],c=COL[k],i='p'+b.id+uid(),s=SHAPES[SN[(h>>>3)%SN.length]];return `<span class="art" style="--c:${c[0]}"><svg aria-hidden="true"><defs><pattern id="${i}" width="76" height="76" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><g transform="translate(6 6) scale(.3)">${s(c[1])}</g><g transform="translate(44 44) scale(.3)">${s(c[1])}</g></pattern></defs><rect width="100%" height="100%" fill="url(#${i})"/></svg>${cover(b)}</span>`};
const mosaic=(c,L)=>{const k=COL[c.c];return `<span class="mz" style="--c:${k[0]}">${[0,1,2,3].map(i=>L[i]?cover(L[i],`data-b="${L[i].id}"`):`<span class="blank">${shp(SN[(i+hash(c.id))%SN.length],k[1])}</span>`).join('')}</span>`};
let wide=false;
function home2(){const go=recent(B).filter(b=>b.pct>0&&b.pct<99.5).slice(0,5),lead=go.length?go:recent(B).slice(0,1),h=new Date().getHours(),when=h<12?'morning':h<17?'afternoon':'evening';
 const used=new Set(lead.slice(0,1).map(b=>b.id)),pick=(L)=>{const b=L.find(x=>!used.has(x.id));if(b)used.add(b.id);return b};
 const M=[['Nearly there','pink',pick(go.filter(b=>b.pct>=50).sort((a,b)=>b.pct-a.pct)),b=>left(b)],['Something new','yellow',pick(recent(B).filter(b=>!b.pct)),b=>b.n],['A short one','blue',pick(B.filter(b=>b.pct<99.5).sort((a,b)=>(a.pages||a.est||1e4)-(b.pages||b.est||1e4))),b=>b.n]].filter(x=>x[2]);
 return `<div class="bk-page"><div class="head"><div><h1>Books</h1><p>${B.length} ${B.length===1?'book':'books'} on this device</p></div><div class="acts"><button class="rbtn lt" data-a="ver" aria-label="Change layout" title="Change layout">${ic(S.v===2?'books':'grid',18)}</button><button class="pill" data-a="add">${ic('plus',16)} Add books</button></div></div>
 <section><div class="sh"><h2>${go.length?'Keep going':'Start here'}</h2></div><div class="kg">${lead.map(b=>`<button class="kc" data-a="read" data-i="${b.id}">${art(b)}<span class="inf"><h3>${esc(b.n)}</h3>${b.by?`<p>${esc(b.by)}</p>`:''}<span class="go">${b.pct?left(b):left(b).replace(' to go','')}</span><span class="bar"><i style="width:${b.pct}%"></i></span><span class="pill sm">${b.pct?'Keep reading':'Start reading'}</span></span></button>`).join('')}</div></section>
 <section><div class="sh"><h2>Your shelves</h2>${S.cols.length>2?`<button class="more" data-a="wide">${wide?'See less':'See all'}</button>`:''}</div><div class="ys ${wide?'wide':''}">${S.cols.map(c=>{const L=inCol(c);return `<button class="co2" data-a="col" data-i="${c.id}" aria-label="Open ${esc(c.n)}">${mosaic(c,L)}<b>${esc(c.n)}</b><small>${L.length} ${L.length===1?'book':'books'}</small></button>`}).join('')}<button data-a="cnew"><span class="mz add"><span class="rbtn">${ic('plus',20)}</span></span><b>New shelf</b><small>Name it anything</small></button></div></section>
 ${M.length>1?`<section><div class="sh"><h2>What kind of ${when} is it?</h2></div><div class="md">${M.map(([t,c,b,f])=>`<button class="mc" style="--c:${COL[c][0]}" data-a="read" data-i="${b.id}"><h3>${t}</h3><small>${esc(f(b))}</small>${cover(b)}</button>`).join('')}</div></section>`:''}
 <section><div class="sh" style="flex-wrap:wrap"><h2>All books</h2><div class="seg">${[['all','All'],['read','Reading'],['done','Finished']].map(([k,l])=>`<button class="${flt===k?'on':''}" data-a="flt" data-i="${k}" aria-pressed="${flt===k}">${l}</button>`).join('')}</div></div>${search('Search by title or author')}<div id="grid" style="margin-top:22px">${gridHTML()}</div></section></div>`}
function inside(c){const L=inCol(c);return `<div class="bk-page"><div class="chead"><button class="rbtn lt" data-a="back" aria-label="Back to Books">${ic('cl')}</button><div><h1>${esc(c.n)}</h1>${c.note?`<p>${esc(c.note)}</p>`:''}</div><button class="rbtn lt" data-a="cedit" aria-label="Edit collection">${ic('edit',17)}</button></div>
 ${L.length?`${search('Search this collection')}<section id="shs"><div class="sh" style="margin:0"><h2>Recent</h2></div><div class="shelfw"><div class="shelf" id="shelf">${L.slice(0,12).map(b=>`<button data-a="read" data-i="${b.id}" data-b="${b.id}" aria-label="Read ${esc(b.n)}">${cover(b)}</button>`).join('')}</div><div class="plank"></div></div></section>
 <section id="all"><div class="sh"><h2>All ${L.length} ${L.length===1?'book':'books'}</h2><button class="pill sm" data-a="add">${ic('plus',15)} Add here</button></div><div id="grid">${gridHTML()}</div></section>`
 :`<section class="zero" style="background:${COL[c.c][0]};min-height:0"><div class="fan"><span class="none">${ic('books',26)}</span></div><div><h2>This collection is empty</h2><p>Add a new file, or pick from the books you already have.</p><button class="pill" data-a="add">${ic('plus',16)} Choose files</button>${B.length?` <button class="txt" data-a="cedit">Pick from my books</button>`:''}</div></section>`}</div>`}
const main=()=>host.closest('.main')||{scrollTop:0};
function draw(){const m=main(),y=m.scrollTop;$('#pg').innerHTML=page?inside(page):S.v===2&&B.length?home2():home();m.scrollTop=y;save()}
/* covers fly between the fan and the wooden shelf */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden;
const spots=els=>new Map(els.map(e=>{const r=e.getBoundingClientRect(),c=e.matches('.cv')?e:e.querySelector('.cv');return[e.dataset.b,{x:r.left+r.width/2,y:r.top+r.height/2,w:c.offsetWidth,r:+e.dataset.r||0}]}));
let homeY=0;
function openCol(c,el){const from=el&&spots([...el.querySelectorAll('[data-b]')]);homeY=main().scrollTop;page=c;q='';draw();main().scrollTop=0;if(calm()||!from||!from.size)return;
 const sh=$('#shelf');if(!sh)return;sh.classList.add('fly');const E='cubic-bezier(.22,.9,.24,1)';let last;
 [...sh.children].forEach((b,i)=>{const f=from.get(b.dataset.b),r=b.getBoundingClientRect();last=f?b.animate([{transform:`translate(${f.x-r.left-r.width/2}px,${f.y-r.top-r.height/2}px) rotate(${f.r}deg) scale(${f.w/r.width})`},{transform:'none'}],{duration:620,delay:i*40,easing:E,fill:'backwards'}):b.animate([{transform:'translateX(80px)',opacity:0},{transform:'none',opacity:1}],{duration:420,delay:260,easing:E,fill:'backwards'})});
 $('.plank').animate([{transform:'scaleX(0)',transformOrigin:'0 50%'},{transform:'none',transformOrigin:'0 50%'}],{duration:560,delay:120,easing:E,fill:'backwards'});
 $('#all').animate([{transform:'translateY(46px)',opacity:0},{transform:'none',opacity:1}],{duration:480,delay:420,easing:E,fill:'backwards'});
 const end=()=>sh.classList.remove('fly');last?.finished.then(end,end);setTimeout(end,1500)}
function closeCol(){const c=page,sh=$('#shelf'),from=sh&&spots([...sh.children].slice(0,S.v===2?4:3));page=null;q='';draw();main().scrollTop=homeY;if(calm()||!from)return;
 const card=$(`[data-a=col][data-i="${c.id}"]`);if(!card)return;const clip=[card,card.querySelector('.mz'),card.closest('.ys')].filter(Boolean);clip.forEach(x=>x.style.overflow='visible');card.style.zIndex=3;
 let last;card.querySelectorAll('[data-b]').forEach(e=>{const f=from.get(e.dataset.b);if(!f)return;const r=e.getBoundingClientRect(),st=getComputedStyle(e).transform;last=e.animate([{transform:`translate(${f.x-r.left-r.width/2}px,${f.y-r.top-r.height/2}px) scale(${f.w/e.offsetWidth})`},{transform:st}],{duration:520,easing:'cubic-bezier(.22,.9,.24,1)'})});
 const end=()=>{clip.forEach(x=>x.style.overflow='');card.style.zIndex=''};last?last.finished.then(end,end):end()}
/* ---------- dialogs ---------- */
function show(h){$('#dlg').innerHTML=h;if(!$('#dlg').open)$('#dlg').showModal()}
function dlgBook(){show(`<form class="mk" id="fb" method="dialog"><h3>Edit book</h3><div><label for="bn">Title</label><input class="inp" id="bn" value="${esc(D.n)}" autocomplete="off"></div><div><label for="bb">Author</label><input class="inp" id="bb" value="${esc(D.by)}" autocomplete="off"></div>
 ${S.cols.length?`<div><span class="lab">Collections</span><div class="pick">${S.cols.map(c=>`<button type="button" class="kind" data-a="dcol" data-i="${c.id}" aria-pressed="${D.cols.includes(c.id)}">${esc(c.n)}</button>`).join('')}</div></div>`:''}
 <div><span class="lab">Progress</span><div class="pick"><button type="button" class="kind" data-a="dpct" data-i="0">Start again</button><button type="button" class="kind" data-a="dpct" data-i="100">Mark as finished</button></div></div>
 <div class="end"><button type="button" class="pill del" data-a="bdel">Delete book</button><button type="button" class="pill soft" data-a="close">Cancel</button><button class="pill">Save</button></div></form>`)}
function dlgCol(){show(`<form class="mk" id="fc" method="dialog"><h3>${D.id?'Edit collection':'New collection'}</h3><div><label for="cn">Name</label><input class="inp" id="cn" maxlength="40" value="${esc(D.n)}" placeholder="Like Economics" autocomplete="off"></div><div><label for="cd">Short note</label><input class="inp" id="cd" maxlength="70" value="${esc(D.note)}" placeholder="Optional" autocomplete="off"></div>
 <div><span class="lab">Colour</span><div class="pick">${Object.entries(COL).map(([k,c])=>`<button type="button" class="sw" style="background:${c[0]}" data-a="ccol" data-i="${k}" aria-label="${c[2]}" aria-pressed="${D.c===k}"></button>`).join('')}</div></div>
 ${B.length?`<div><span class="lab">Books inside</span><div class="pbs">${recent(B).map(b=>`<button type="button" data-a="cbook" data-i="${b.id}" aria-label="${esc(b.n)}" aria-pressed="${D.books.includes(b.id)}">${cover(b)}</button>`).join('')}</div></div>`:''}
 <div class="end">${D.id?'<button type="button" class="pill del" data-a="cdel">Delete collection</button>':''}<button type="button" class="pill soft" data-a="close">Cancel</button><button class="pill" id="ok" ${D.n.trim()?'':'disabled'}>${D.id?'Save':'Create'}</button></div></form>`);if(!D.id)$('#cn').focus()}
const flip=(L,x)=>L.includes(x)?L.filter(y=>y!==x):[...L,x];
/* ---------- reader ---------- */
let R=null;const pf=()=>S.pref;
function putLoc(now){if(!R)return;const b=R.b;clearTimeout(R.t);const f=()=>putBook(b);now?f():R.t=setTimeout(f,500)}
async function openBook(b){const el=$('#rd');el.hidden=false;el.className='rd';el.dataset.th=pf().th;b.read=Date.now();const me=R={b,toc:[],pan:null};
 el.innerHTML=`<header><button class="ib" data-a="rclose" aria-label="Close book">${ic('cl',21)}</button><div class="tt">${esc(b.n)}<small id="rch"></small></div><div><button class="ib" data-a="pan" data-i="toc" aria-label="Contents and bookmarks" aria-expanded="false">${ic('lines',20)}</button><button class="ib" data-a="mark" aria-label="Bookmark this page" aria-pressed="false" id="rmk">${ic('mark',20)}</button><button class="ib" data-a="pan" data-i="set" aria-label="Reading settings" aria-expanded="false">${ic('aa',21)}</button></div></header><div class="stage" id="stage"><div class="msg">Opening your book</div></div><footer><span id="rl"></span><label><input type="range" id="rs" min="0" max="1000" value="0" aria-label="Position in book"></label><span id="rp"></span></footer><div class="pan" id="pan" hidden></div>`;
 el.querySelector('[data-a=rclose]').focus({preventScroll:true});putBook(b);
 try{const blob=await tx(['files'],s=>s.get(b.id));if(!blob)throw Error('missing');const buf=await blob.arrayBuffer();if(R!==me)return;await(b.type==='pdf'?rdPdf(me,buf):rdText(me,b.type==='epub'?await epub(buf):txt(buf)))}
 catch(e){console.warn('open failed',e);if(R===me)$('#stage').innerHTML='<div class="msg">This book would not open. Try adding the file again.</div>'}}
function closeBook(){if(!R)return;putLoc(true);const r=R;R=null;r.stop?.();$('#rd').hidden=true;$('#rd').innerHTML='';draw()}
function paint(){const r=R;if(!r||!r.info)return;const i=r.info();r.b.loc=i.loc;r.b.pct=i.pct;$('#rl').textContent=i.left;$('#rp').textContent=Math.round(i.pct)+'%';$('#rch').textContent=i.ch||'';const s=$('#rs');if(!r.drag)s.value=i.pct*10;s.style.setProperty('--v',s.value/10+'%');$('#rmk').setAttribute('aria-pressed',r.b.marks.some(m=>r.same(m.loc,i.loc)));putLoc()}
/* text books: pages made with CSS columns inside a script-free frame */
async function rdText(r,bk){const st=$('#stage');st.innerHTML=`<button class="turn l" data-a="turn" data-i="-1" aria-label="Page before">${ic('cl',24)}</button><iframe id="fr" title="Book text" sandbox="allow-same-origin"></iframe><button class="turn r" data-a="turn" data-i="1" aria-label="Next page">${ic('cr',24)}</button>`;
 const fr=$('#fr'),sum=[0];bk.ch.forEach((c,i)=>sum.push(sum[i]+c.size));const tot=sum.at(-1);let c=0,p=0,N=1,step=1,doc,tk=0,W,H;r.toc=await bk.toc();
 const G=64,theme=()=>{const s=getComputedStyle($('#rd'));return `html,body{color:${s.getPropertyValue('--fg')}!important}a{color:${pf().th==='night'?'#E9A9CF':'#A83E7C'}!important}`};
 const lay=()=>{const sw=st.clientWidth,ph=sw<760,two=sw>=1080;W=ph?sw-44:Math.min(two?1080:680,sw-170);H=st.clientHeight-(ph?12:28);Object.assign(fr.style,{width:W+'px',height:H+'px',left:(sw-W)/2+'px',top:(ph?6:14)+'px'});const cw=two?(W-G)/2:W;step=W+G;
  doc.getElementById('lay').textContent=`body{height:${H}px!important;column-width:${cw}px!important;column-gap:${G}px!important;font-size:${pf().fs}px!important;font-family:${pf().ff==='serif'?'Georgia,"Noto Serif",serif':'Figtree,system-ui,sans-serif'}!important}img,svg,image{max-width:${cw}px!important;max-height:${H-8}px!important}${theme()}`;
  N=Math.max(1,Math.round((doc.body.scrollWidth+G)/step))};
 const move=(n,anim)=>{p=Math.max(0,Math.min(N-1,n));doc.body.style.transition=anim&&!calm()?'transform .34s cubic-bezier(.2,.8,.2,1)':'none';doc.body.style.transform=`translateX(${-p*step}px)`;
  $('.turn.l').disabled=!c&&!p;$('.turn.r').disabled=c===bk.ch.length-1&&p===N-1;if(R===r)paint()};
 const load=async(i,at)=>{const t=++tk;fr.style.opacity=0;const{css,html}=await bk.html(i);if(t!==tk||R!==r)return;c=i;
  const O=location.origin;await new Promise(ok=>{fr.onload=ok;fr.srcdoc=`<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src blob: data:;style-src 'unsafe-inline' ${O};font-src ${O}"><link rel="stylesheet" href="${new URL('vendor/fonts.css',location.href)}"><style>${css}</style><style>html{height:100%;overflow:hidden!important;background:transparent!important}body{margin:0!important;padding:0!important;width:auto!important;max-width:none!important;column-fill:auto!important;line-height:1.62!important;overflow:visible!important;overflow-wrap:break-word;hyphens:auto;background:transparent!important}body *{color:inherit!important;background-color:transparent!important;font-family:inherit!important}p{orphans:2;widows:2;margin:0 0 .85em}h1,h2,h3{line-height:1.2;break-after:avoid;margin:.4em 0 .8em}img,svg{height:auto;object-fit:contain;break-inside:avoid}pre{white-space:pre-wrap}table{max-width:100%}</style><style id="lay"></style></head><body>${html}</body></html>`});
  if(t!==tk||R!==r)return;doc=fr.contentDocument;await Promise.race([Promise.all([doc.fonts.ready,...[...doc.images].map(x=>x.decode().catch(()=>{}))]),new Promise(k=>setTimeout(k,2500))]);if(t!==tk||R!==r)return;
  wire();lay();let n=0;if(at.end)n=N-1;else if(at.h){const e=doc.getElementById(at.h);if(e)n=Math.floor((e.getBoundingClientRect().left-doc.body.getBoundingClientRect().left+2)/step)}else n=Math.floor((at.f||0)*N+.001);move(n);fr.style.opacity=1};
 const turn=d=>{if(!doc)return;const n=p+d;if(n<0){if(c)load(c-1,{end:true})}else if(n>=N){if(c<bk.ch.length-1)load(c+1,{})}else move(n,true)};
 const tap=x=>{if(R.pan)return setPan(null);if(x<.3)turn(-1);else if(x>.7)turn(1);else $('#rd').classList.toggle('calm')};
 const wire=()=>{let sx,sy,sw=0;doc.addEventListener('click',e=>{if(sw){sw=0;return}const a=e.target.closest?.('a');if(a){e.preventDefault();const h=a.getAttribute('href')||a.getAttribute('xlink:href')||'',l=bk.link(c,h);if(l)load(l.c,l.h?{h:l.h}:{});else if(/^https?:/i.test(h))window.open(h,'_blank','noopener');return}if(String(doc.getSelection()))return;tap(e.clientX/W)});
  doc.addEventListener('touchstart',e=>{sw=0;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});doc.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(t.clientY-sy)*1.4&&!String(doc.getSelection())){sw=1;setTimeout(()=>sw=0,400);turn(dx<0?1:-1)}},{passive:true});doc.addEventListener('keydown',keys)};
 st.onclick=e=>{if(e.target===st)tap(e.offsetX/st.clientWidth)};
 let wt=0;const wh=e=>{const n=Date.now();if(n-wt<380||Math.abs(e.deltaY)+Math.abs(e.deltaX)<8)return;wt=n;turn((e.deltaY||e.deltaX)>0?1:-1)};st.addEventListener('wheel',wh,{passive:true});fr.addEventListener('load',()=>fr.contentDocument.addEventListener('wheel',wh,{passive:true}));
 let rt,last='';const ro=new ResizeObserver(()=>{const k=st.clientWidth+'x'+st.clientHeight;if(!doc||k===last)return void(last=k);last=k;clearTimeout(rt);rt=setTimeout(()=>r.relay(),120)});ro.observe(st);
 const chn=()=>{let t='';for(const x of r.toc)if(x.c<=c)t=x.t;return t};
 Object.assign(r,{turn,relay(){if(R!==r||!doc)return;const f=(p+.001)/N;lay();move(Math.floor(f*N+.0005))},
  info(){const e=(p+1)/N,end=c===bk.ch.length-1&&p===N-1,st0=!c&&!p&&!end;return{loc:{c,f:p/N},pct:end?100:st0?0:Math.min(99,(sum[c]+bk.ch[c].size*e)/tot*100),left:N-1-p?`${N-1-p} ${N-1-p===1?'page':'pages'} left in chapter`:'Last page of chapter',ch:chn()}},
  same:(a,b)=>a.c===b.c&&Math.floor(a.f*N+.001)===Math.floor(b.f*N+.001),name:()=>chn()||'Part '+(c+1),
  jump:l=>l.c===c&&!l.h?move(Math.floor(l.f*N+.001)):load(l.c,l),
  seek(v){let x=v*tot,i=0;while(i<bk.ch.length-1&&x>=sum[i+1])i++;const f=Math.min(.999,(x-sum[i])/bk.ch[i].size);i===c&&doc?move(Math.floor(f*N)):load(i,{f})},
  stop(){tk++;ro.disconnect();bk.close()}});
 const l=r.b.loc;await load(l&&l.c<bk.ch.length?l.c:0,l||{})}
/* pdf: one long scroll, only nearby pages are drawn */
async function rdPdf(r,buf){const d=await pdfOpen(buf);if(R!==r)return void d.loadingTask.destroy();const n=d.numPages,p1=(await d.getPage(1)).getViewport({scale:1}),ra=Array(n).fill(p1.height/p1.width),live=new Map();
 const st=$('#stage');st.innerHTML='<div class="scr" id="scr" tabindex="0" aria-label="Book pages"></div>';const sc=$('#scr');sc.innerHTML=ra.map((_,i)=>`<div class="pg" data-n="${i}"></div>`).join('');const el=[...sc.children];let w=0,cur=0,quiet=false;
 const size=()=>{const sw=sc.clientWidth;w=Math.round(Math.min(sw<760?sw:sw-80,900)*pf().z);el.forEach((e,i)=>{e.style.width=w+'px';e.style.height=Math.round(w*ra[i])+'px'})};
 const drop=i=>{const j=live.get(i);if(j){j.dead=1;j.task?.cancel();live.delete(i);el[i].innerHTML=''}};
 const drawPg=async i=>{const old=live.get(i);if(old&&old.w===w)return;if(old){old.dead=1;old.task?.cancel()}const j={w};live.set(i,j);try{const pg=await d.getPage(i+1);if(j.dead)return;const v0=pg.getViewport({scale:1}),q=v0.height/v0.width;if(Math.abs(q-ra[i])>.002){ra[i]=q;el[i].style.height=Math.round(w*q)+'px'}
   const s=Math.min(devicePixelRatio||1,2,Math.sqrt(12e6/(w*w*q)))*w/v0.width,v=pg.getViewport({scale:s}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;j.task=pg.render({canvas:c,canvasContext:c.getContext('2d'),viewport:v});await j.task.promise;if(!j.dead)el[i].replaceChildren(c)}catch(e){if(e.name!=='RenderingCancelledException')console.warn(e)}};
 const near=()=>{const a=sc.scrollTop-sc.clientHeight,b=sc.scrollTop+sc.clientHeight*2,on=new Set;el.forEach((e,i)=>{if(e.offsetTop+e.offsetHeight>a&&e.offsetTop<b)on.add(i)});[...live.keys()].forEach(i=>on.has(i)||drop(i));on.forEach(drawPg)};
 const at=()=>{const m=sc.scrollTop+sc.clientHeight*.4;let lo=0,hi=n-1;while(lo<hi){const x=(lo+hi+1)>>1;el[x].offsetTop<=m?lo=x:hi=x-1}cur=lo;if(sc.scrollTop+sc.clientHeight>=sc.scrollHeight-4)cur=n-1};
 const to=(i,f=0)=>{i=Math.max(0,Math.min(n-1,i));sc.scrollTop=el[i].offsetTop-8+f*el[i].offsetHeight;cur=i;tick()};
 let raf=0;const tick=()=>{raf=0;if(R!==r)return;at();paint();clearTimeout(near.t);near.t=setTimeout(near,70)};
 sc.onscroll=()=>{raf=raf||requestAnimationFrame(tick)};let dn;sc.onpointerdown=e=>dn=[e.clientX,e.clientY];sc.onclick=e=>{if(R.pan)return setPan(null);if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<6)$('#rd').classList.toggle('calm')};
 let sw0=0;const ro=new ResizeObserver(()=>{if(sc.clientWidth!==sw0){sw0=sc.clientWidth;r.relay()}});
 const dest=async x=>{const a=typeof x==='string'?await d.getDestination(x):x;return a?(typeof a[0]==='object'?await d.getPageIndex(a[0]):a[0]):null};
 try{const f=async(L,k)=>{for(const o of L||[]){if(r.toc.length>300)return;try{const pg=await dest(o.dest);if(pg!=null)r.toc.push({t:(k?'– ':'')+o.title,p:pg,f:0})}catch(_){}if(!k)await f(o.items,1)}};await f(await d.getOutline(),0)}catch(_){}
 if(R!==r)return void d.loadingTask.destroy();
 Object.assign(r,{turn:x=>{const s=sc.clientHeight*.88;sc.scrollBy({top:x*s,behavior:calm()?'auto':'smooth'})},relay(){const e=el[cur],f=e.offsetHeight?(sc.scrollTop+8-e.offsetTop)/e.offsetHeight:0;size();to(cur,f);sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)/2},
  info(){let ch='';for(const x of r.toc)if(x.p<=cur)ch=x.t.replace(/^– /,'');const e=el[cur];return{loc:{p:cur,f:(sc.scrollTop+8-e.offsetTop)/e.offsetHeight},pct:cur===n-1&&n>1?100:n===1?(sc.scrollTop+sc.clientHeight>=sc.scrollHeight-4?100:1):cur/n*100,left:`Page ${cur+1} of ${n}`,ch}},
  same:(a,b)=>a.p===b.p,name:()=>'Page '+(cur+1),jump:l=>to(l.p,l.f),seek:v=>to(Math.min(n-1,Math.floor(v*n))),stop(){ro.disconnect();live.forEach((_,i)=>drop(i));d.loadingTask.destroy()}});
 size();sw0=sc.clientWidth;const l=r.b.loc;to(l?l.p:0,l?l.f:0);ro.observe(sc);sc.focus({preventScroll:true})}
let ptab='toc';
function setPan(k){const r=R,el=$('#pan');r.pan=k;$$('.rd [data-a=pan]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.i===k));el.hidden=!k;if(!k)return;
 if(k==='toc'){const M=[...r.b.marks].sort((a,b)=>a.pct-b.pct);el.innerHTML=`<div class="seg"><button class="${ptab==='toc'?'on':''}" data-a="ptab" data-i="toc">Contents</button><button class="${ptab==='mk'?'on':''}" data-a="ptab" data-i="mk">Bookmarks</button></div>`+(ptab==='toc'?r.toc.map((x,i)=>`<button class="ln" data-a="jtoc" data-i="${i}"><span>${esc(x.t)}</span>${x.p!=null?`<small>${x.p+1}</small>`:''}</button>`).join('')||'<p>This file has no contents list. Use the slider to move around.</p>':M.map(m=>`<button class="ln" data-a="jmk" data-i="${m.id}"><span>${esc(m.t)}</span><small>${Math.round(m.pct)}%</small></button>`).join('')||'<p>No bookmarks yet. Tap the ribbon at the top to save a page.</p>');return}
 const p=pf(),pdf=r.b.type==='pdf';el.innerHTML=`<div class="set"><h4>Page colour</h4><div class="tri">${[['white','White','#fff','#231F1B'],['cream','Cream','#F7EFE2','#231F1B'],['night','Night','#181614','#DDD3C4']].map(([v,l,b,f])=>`<button data-a="pf" data-i="th:${v}" style="background:${b};color:${f}" aria-pressed="${p.th===v}">${l}</button>`).join('')}</div></div>
 <div class="set"><h4>${pdf?'Zoom':'Text size'}</h4><div class="tri"><button data-a="${pdf?'zoom':'fs'}" data-i="-1" aria-label="Smaller">−</button><output>${pdf?Math.round(p.z*100)+'%':p.fs}</output><button data-a="${pdf?'zoom':'fs'}" data-i="1" aria-label="Bigger">+</button></div></div>
 ${pdf?'':`<div class="set"><h4>Font</h4><div class="tri"><button data-a="pf" data-i="ff:serif" style="font-family:Georgia,serif" aria-pressed="${p.ff==='serif'}">Classic</button><button data-a="pf" data-i="ff:sans" aria-pressed="${p.ff==='sans'}">Simple</button></div></div>`}`}
function setPref(o){Object.assign(S.pref,o);save();$('#rd').dataset.th=pf().th;R.relay?.();setPan('set')}
function keys(e){if(!R||$('#dlg').open)return;const el=e.composedPath()[0];if(e.key==='Escape'){R.pan?setPan(null):closeBook();return}if(el.matches?.('input,button')&&e.key===' ')return;if(el.id==='rs')return;const d={ArrowRight:1,PageDown:1,' ':e.shiftKey?-1:1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();R.turn?.(d)}}
document.addEventListener('keydown',keys);
/* ---------- events ---------- */
on('click',e=>{const b=e.target.closest('[data-a]');if(!b){if(e.target===$('#dlg'))$('#dlg').close();return}const a=b.dataset.a,i=b.dataset.i;
 const A={add:()=>$('#file').click(),ver(){S.v=S.v===2?1:2;draw();main().scrollTop=0},wide(){wide=!wide;draw()},read:()=>openBook(book(i)),col:()=>openCol(S.cols.find(c=>c.id===i),b),back:closeCol,
  flt(){flt=i;draw()},close:()=>$('#dlg').close(),
  bedit(){const x=book(i);D={id:i,n:x.n,by:x.by,cols:S.cols.filter(c=>c.books.includes(i)).map(c=>c.id),pct:null};sure=false;dlgBook()},
  dcol(){D.cols=flip(D.cols,i);b.setAttribute('aria-pressed',D.cols.includes(i))},dpct(){D.pct=D.pct===+i?null:+i;$$('[data-a=dpct]').forEach(x=>x.setAttribute('aria-pressed',D.pct===+x.dataset.i))},
  async bdel(){if(!sure){sure=true;b.textContent='Tap again to delete';return}const id=D.id;await tx(['books','files'],(x,y)=>{x.delete(id);y.delete(id)});B=B.filter(x=>x.id!==id);S.cols.forEach(c=>c.books=c.books.filter(x=>x!==id));$('#dlg').close();draw();toast('Book deleted')},
  cnew(){D={n:'',note:'',c:TN[S.cols.length%TN.length],books:[]};sure=false;dlgCol()},cedit(){D={...page,books:[...page.books]};sure=false;dlgCol()},
  ccol(){D.c=i;$$('[data-a=ccol]').forEach(x=>x.setAttribute('aria-pressed',x===b))},cbook(){D.books=flip(D.books,i);b.setAttribute('aria-pressed',D.books.includes(i))},
  cdel(){if(!sure){sure=true;b.textContent='Tap again. Books stay';return}S.cols=S.cols.filter(c=>c.id!==D.id);page=null;$('#dlg').close();draw();toast('Collection deleted. Your books are still here')},
  rclose:closeBook,turn:()=>R.turn(+i),pan:()=>R.info&&setPan(R.pan===i?null:i),ptab(){ptab=i;setPan('toc')},
  jtoc(){const x=R.toc[+i];setPan(null);R.jump(x)},jmk(){const m=R.b.marks.find(x=>x.id===i);setPan(null);R.jump(m.loc)},
  mark(){if(!R.info)return;const n=R.info(),h=R.b.marks.find(m=>R.same(m.loc,n.loc));if(h){R.b.marks=R.b.marks.filter(m=>m!==h);toast('Bookmark removed')}else{R.b.marks.push({id:uid(),t:R.name(),loc:n.loc,pct:n.pct});toast('Page bookmarked')}paint();putLoc(true);if(R.pan==='toc')setPan('toc')},
  pf(){const[k,v]=i.split(':');setPref({[k]:v})},fs:()=>setPref({fs:Math.max(14,Math.min(32,pf().fs+ +i))}),zoom:()=>setPref({z:Math.max(.5,Math.min(3,Math.round((pf().z+i*.25)*100)/100))})};A[a]?.()});
on('input',e=>{const t=e.target;if(t.id==='q'){q=t.value;$('#grid').innerHTML=gridHTML();if($('#shs'))$('#shs').hidden=!!q.trim()}if(t.id==='cn'){D.n=t.value;$('#ok').disabled=!D.n.trim()}if(t.id==='cd')D.note=t.value;if(t.id==='bn')D.n=t.value;if(t.id==='bb')D.by=t.value;
 if(t.id==='rs'&&R?.seek){R.drag=1;t.style.setProperty('--v',t.value/10+'%');$('#rp').textContent=Math.round(t.value/10)+'%';clearTimeout(R.sk);R.sk=setTimeout(()=>{if(R)R.seek(t.value/1000)},90)}});
on('change',e=>{if(e.target.id==='file'){addFiles(e.target.files);e.target.value=''}if(e.target.id==='rs'&&R)setTimeout(()=>{if(R)R.drag=0},200)});
on('submit',e=>{e.preventDefault();if(e.target.id==='fb'){const x=book(D.id);x.n=D.n.trim()||x.n;x.by=D.by.trim();if(D.pct!=null){x.pct=D.pct;if(!D.pct)x.loc=null}S.cols.forEach(c=>{const has=c.books.includes(x.id),w=D.cols.includes(c.id);if(has!==w){c.books=flip(c.books,x.id);c.at=Date.now()}});putBook(x)}
 if(e.target.id==='fc'){if(!D.n.trim())return;const v={n:D.n.trim(),note:D.note.trim(),c:D.c,books:D.books,at:Date.now()};if(D.id)Object.assign(S.cols.find(c=>c.id===D.id),v);else S.cols.push({id:'c'+uid(),...v})}$('#dlg').close();draw()});
let dc=0;const hasF=e=>host.isConnected&&[...e.dataTransfer?.types||[]].includes('Files')&&!R;
addEventListener('dragenter',e=>{if(hasF(e)){dc++;$('#drop').hidden=false}});addEventListener('dragleave',e=>{if(hasF(e)&&--dc<=0){dc=0;$('#drop').hidden=true}});addEventListener('dragover',e=>{if(hasF(e))e.preventDefault()});addEventListener('drop',e=>{if(!hasF(e))return;e.preventDefault();dc=0;$('#drop').hidden=true;if(!R)addFiles(e.dataTransfer.files)});
addEventListener('pagehide',()=>putLoc(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)putLoc(true)});
let ready=false;
const load=()=>{if(ready)return;ready=true;tx(['books'],s=>s.getAll()).then(L=>{B=L||[];draw()}).catch(()=>{draw();toast('This browser is blocking storage, so books cannot be saved')})};
window.EiraBooks={
 /* called after every app render while the Books page is open; keeps the page exactly as it was */
 mount(os){const slot=os.el.querySelector('[data-books]');if(!slot)return;const f=A1.activeElement;slot.replaceWith(host);load();if(f&&f.isConnected)f.focus({preventScroll:true})},
 /* Android back button: true when something here was closed */
 back(){if($('#dlg').open){$('#dlg').close();return true}if(R){R.pan?setPan(null):closeBook();return true}if(page&&host.isConnected){closeCol();return true}return false}};
})();
