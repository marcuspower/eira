/* Eira · Schedule page (timeline of time blocks) with the motion from schedule-preview.html.
   Uses the app's own data: S.tasks[day] items. A task with `at` ("HH:MM") is a time block;
   tasks without `at` sit in the Backlog. `star` marks a favourite. Loaded before the main script;
   only touches the app's globals (S, persist, today, addDays, esc, TM, saveTM) when it runs. */
(function () {
  const CSS = `
.sc{--lime1:#E3F59B;--lime2:#C9EC6E;--limeIn:#F6FBE4;--sg:#2F5A12;--sblue:#1463E6;--sblueS:#E7F0FF;--sline:#E4E7EC;--smut:#8A9099;--sink2:#3B4048;
 --spring:cubic-bezier(.34,1.56,.64,1);display:flex;flex-direction:column;width:100%;max-width:620px;margin:0 auto;padding-bottom:150px;color:var(--ink)}
.sc button,.sc-layer button{font:inherit;border:0;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sc-hero{background:linear-gradient(160deg,var(--lime1),var(--lime2));border-radius:24px;padding:16px 14px 12px;box-shadow:inset 0 0 0 1px rgba(80,120,20,.18)}
.sc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.sc-meta{font-size:10.5px;font-weight:700;letter-spacing:.06em;color:var(--sink2)}
.sc-hero h1{font-family:var(--fb);font-weight:800;font-size:31px;letter-spacing:-.035em;line-height:1.05;margin:2px 0 0}
.sc-seg{position:relative;display:flex;background:rgba(255,255,255,.75);border-radius:999px;padding:3px;margin-top:4px;flex:none}
.sc-knob{position:absolute;top:3px;bottom:3px;left:0;border-radius:999px;background:#111418;transition:transform .45s var(--spring),width .45s var(--spring)}
.sc-seg button{position:relative;z-index:1;padding:7px 14px;font-size:12.5px;font-weight:700;color:var(--sink2);transition:color .3s}
.sc-seg button.on{color:#fff}
.sc-days{position:relative;display:flex;justify-content:space-between;background:var(--limeIn);border-radius:16px;padding:6px;margin-top:12px;box-shadow:inset 0 0 0 1px rgba(80,120,20,.15)}
.sc-dpill{position:absolute;top:6px;bottom:6px;left:0;width:40px;border-radius:12px;background:var(--sg);box-shadow:0 4px 10px rgba(47,90,18,.35);transition:transform .55s var(--spring)}
.sc-day{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:2px;width:40px;padding:6px 0 5px}
.sc-day small{font-size:10.5px;font-weight:700;color:var(--sink2);transition:color .3s}
.sc-day b{font-size:15px;font-weight:800;transition:color .3s}
.sc-day i{width:4px;height:4px;border-radius:50%;background:var(--sg);opacity:0;transition:.3s}
.sc-day.has i{opacity:1}.sc-day.on small,.sc-day.on b{color:#fff}.sc-day.on i{background:#fff}
.sc-bar{display:flex;align-items:center;gap:10px;margin-top:12px;padding-top:11px;border-top:1px solid rgba(47,90,18,.15)}
.sc-cells{display:flex;gap:4px;flex:1}
.sc-cells i{flex:1;height:12px;border-radius:3px;background:rgba(47,90,18,.18);transition:background .25s}
.sc-cells i.f{background:var(--sg)}
.sc-bar span{font-size:11.5px;font-weight:700;color:var(--sink2);white-space:nowrap;font-variant-numeric:tabular-nums}
.sc-th{display:flex;justify-content:space-between;align-items:baseline;margin:16px 4px 10px;padding-bottom:9px;border-bottom:1px solid var(--line,#E4E7EC)}
.sc-th h2{font-size:13.5px;font-weight:700;font-family:var(--fb);margin:0;letter-spacing:0}
.sc-th span{font-size:11.5px;color:var(--smut);font-weight:600}
.sc-blk{position:relative;background:#fff;border-radius:18px;padding:13px 13px 12px 18px;margin-bottom:11px;box-shadow:0 1px 2px rgba(16,24,40,.05),inset 0 0 0 1px var(--sline)}
.sc-blk::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:3.5px;border-radius:0 3px 3px 0;background:var(--c)}
.sc-blk.done{background:#EEF0F3}.sc-blk.done h3{text-decoration:line-through;color:var(--smut)}
.sc-row{display:flex;justify-content:space-between;align-items:center;gap:10px}
.sc-time{font-size:11.5px;color:var(--smut);font-variant-numeric:tabular-nums}
.sc-blk h3{font-family:var(--fb);font-size:15.5px;font-weight:800;letter-spacing:-.01em;margin:7px 0 11px}
.sc-star{position:relative;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:#F4F5F7;box-shadow:inset 0 0 0 1px var(--sline);flex:none}
.sc-star svg{width:14px;height:14px;position:relative;z-index:1}
.sc-star.on{background:#FFF1D6;box-shadow:inset 0 0 0 1px #F2D59A}
.sc-ring{position:absolute;inset:-2px;border-radius:50%;border:2px solid #F2B637;pointer-events:none}
.sc-who{display:flex;align-items:center;gap:8px}
.sc-dot{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:10px;font-weight:800;color:#fff;background:var(--c)}
.sc-tag{font-size:10.5px;font-weight:700;background:#F1F3F6;padding:4px 8px;border-radius:999px;color:var(--sink2);text-transform:uppercase;letter-spacing:.03em}
.sc-act{font-size:12px;font-weight:700;padding:6px 11px;border-radius:999px;background:#F4F5F7;box-shadow:inset 0 0 0 1px var(--sline);transition:transform .15s}
.sc-act:active{transform:scale(.94)}
.sc-act.done{background:#EDF7DF;color:#3F7A12;box-shadow:inset 0 0 0 1px #CDE7AE}
.sc-acts{display:flex;gap:6px}
.sc-now{display:flex;align-items:center;gap:8px;margin:2px 0 12px}
.sc-now b{font-size:10.5px;font-weight:800;background:var(--sblue);color:#fff;padding:4px 9px;border-radius:999px;letter-spacing:.02em}
.sc-now i{flex:1;height:1.5px;background:var(--sblue);opacity:.45}
.sc-empty{text-align:center;color:var(--smut);font-size:14px;padding:34px 10px;line-height:1.5}
.sc-fab{pointer-events:auto;position:absolute;left:50%;bottom:calc(98px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;align-items:center;gap:7px;background:var(--sblue);color:#fff;font-weight:700;font-size:14px;padding:13px 22px;border-radius:999px;box-shadow:0 10px 24px rgba(20,99,230,.35);transition:transform .2s var(--spring)}
.sc-fab:active{transform:translateX(-50%) scale(.93)}
@media (min-width:761px){.sc-fab{bottom:30px;left:auto;right:40px;transform:none}.sc-fab:active{transform:scale(.93)}}
.sc-fab.hide,.sc-layer.open .sc-fab{display:none}
.sc-chip,.sc-add,.sc-act,.sc-pills button{text-align:center;justify-content:center}
.sc-layer{--spring:cubic-bezier(.34,1.56,.64,1);--sblue:#1463E6;--sblueS:#E7F0FF;--sline:#E4E7EC;--smut:#8A9099;--sink2:#3B4048;position:fixed;inset:0;z-index:300;pointer-events:none;font-family:var(--fb);color:#111418}
.sc-scrim{position:absolute;inset:0;background:rgba(40,46,56,.32);opacity:0;transition:opacity .4s}
.sc-layer.open{pointer-events:auto}.sc-layer.open .sc-scrim{opacity:1}
.sc-pane{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:460px;visibility:hidden}
.sc-tcard{background:#fff;border-radius:18px;padding:13px 14px 10px;margin:0 12px 12px;box-shadow:0 12px 30px rgba(16,24,40,.18);opacity:0}
.sc-tcard .sc-row b{font-size:13.5px;font-weight:800}
.sc-rng{font-size:11px;font-weight:700;color:var(--sblue);background:var(--sblueS);padding:3px 8px;border-radius:999px;font-variant-numeric:tabular-nums}
.sc-rail{position:relative;height:30px;margin-top:11px;border-radius:9px;background:repeating-linear-gradient(90deg,#EEF1F5 0 1px,transparent 1px 33.333%),#F7F8FA;box-shadow:inset 0 0 0 1px var(--sline)}
.sc-tb{position:absolute;top:4px;bottom:4px;border-radius:7px;background:var(--sblue);color:#fff;font-size:10.5px;font-weight:800;display:grid;place-items:center;box-shadow:0 3px 8px rgba(20,99,230,.35);white-space:nowrap;overflow:hidden}
.sc-tb::before,.sc-tb::after{content:"";position:absolute;top:7px;bottom:7px;width:2px;border-radius:2px;background:rgba(255,255,255,.7)}
.sc-tb::before{left:4px}.sc-tb::after{right:4px}
.sc-ticks{display:flex;justify-content:space-between;font-size:9.5px;color:var(--smut);margin-top:5px;font-variant-numeric:tabular-nums}
.sc-sheet{background:#fff;border-radius:26px 26px 0 0;padding:10px 18px calc(22px + env(safe-area-inset-bottom,0px));transform:translateY(105%);box-shadow:0 -10px 30px rgba(16,24,40,.12)}
.sc-grab{width:38px;height:4px;border-radius:4px;background:#D9DDE3;margin:0 auto 14px}
.sc-sheet h3{font-size:16px;font-weight:800;margin:0;font-family:var(--fb);letter-spacing:0}
.sc-x{width:26px;height:26px;border-radius:50%;background:#F2F4F7;display:grid;place-items:center;font-size:13px;color:var(--smut)}
.sc-lbl{font-size:11px;color:var(--smut);font-weight:600;margin:14px 0 6px}
.sc-field{height:40px;border-radius:11px;background:#F5F6F8;box-shadow:inset 0 0 0 1px var(--sline);display:flex;align-items:center;padding:0 12px;font-size:14px;font-weight:600;position:relative}
.sc-field input{all:unset;flex:1;min-width:0;font:inherit;font-size:14px;font-weight:600;transition:opacity .2s}
.sc-chips{display:flex;gap:8px}
.sc-chip{flex:1;height:32px;border-radius:10px;background:#F5F6F8;box-shadow:inset 0 0 0 1px var(--sline);font-size:11.5px;font-weight:700;color:var(--sink2);transition:.3s}
.sc-chip.on{background:var(--sblueS);color:var(--sblue);box-shadow:inset 0 0 0 1px #BCD3FB}
.sc-line{display:flex;align-items:center;gap:10px;margin-top:14px}
.sc-line .sc-lbl{margin:0;width:34px;flex:none}
.sc-pills{position:relative;display:flex;flex:1}
.sc-pk{position:absolute;top:0;bottom:0;left:0;width:33.333%;border-radius:10px;background:var(--sblueS);box-shadow:inset 0 0 0 1.5px var(--sblue);transition:transform .5s var(--spring)}
.sc-pills button{position:relative;z-index:1;flex:1;height:32px;font-size:11.5px;font-weight:700;color:var(--sink2);display:flex;align-items:center;justify-content:center;gap:6px;transition:color .3s}
.sc-pills button::before{content:"";width:6px;height:6px;border-radius:50%;background:#111418}
.sc-pills button.on{color:var(--sblue)}.sc-pills button.on::before{background:var(--sblue)}
.sc-line .sc-field{flex:1;justify-content:space-between;font-variant-numeric:tabular-nums}
.sc-step{display:flex;gap:6px}.sc-step button{width:28px;height:28px;border-radius:8px;background:#fff;box-shadow:inset 0 0 0 1px var(--sline);font-weight:800}
.sc-add{width:100%;height:46px;margin-top:16px;border-radius:13px;background:var(--sblue)!important;color:#fff!important;font-weight:800;font-size:14px;transition:transform .15s}
.sc-add:active{transform:scale(.97)}
.sc-fly{position:fixed;left:0;top:0;z-index:320;pointer-events:none;background:#1463E6;color:#fff;font:800 11px var(--fb);padding:6px 12px;border-radius:999px;box-shadow:0 8px 18px rgba(20,99,230,.4);white-space:nowrap}
.sc-spark{position:fixed;z-index:321;pointer-events:none;width:3px;height:9px;border-radius:3px}

/* desktop: centred dialog */
@media (min-width:761px){.sc-pane{top:50%;bottom:auto;transform:translateY(-50%)}.sc-sheet{border-radius:22px;padding-bottom:20px}.sc-grab{display:none}.sc-sheet .sc-row:first-of-type{margin-top:4px}}
.sc-ghost{flex:none;font-size:12px;font-weight:700;color:#C2402F;padding:0 4px}
.sc-sheet .sc-foot{display:flex;gap:8px;align-items:center}.sc-foot .sc-add{flex:1}
.sc-unsch{height:46px;margin-top:16px;padding:0 14px;border-radius:13px;background:#F5F6F8;box-shadow:inset 0 0 0 1px var(--sline);font-weight:700;font-size:13px;color:var(--sink2)}
/* ===== laptop: week view (Notion-style system, Eira look) ===== */
.scw{--lime1:#E3F59B;--lime2:#C9EC6E;--limeIn:#F6FBE4;--sg:#2F5A12;--sb:#1463E6;--nl:#E4E7EC;--nt:#111418;--nm:#8A9099;--H:52px;display:grid;grid-template-columns:260px minmax(0,1fr);gap:16px;height:calc(100dvh - 48px);min-height:520px;color:var(--nt);font-family:var(--fb)}
.scw button{font:inherit;border:0;background:none;color:inherit;cursor:pointer}
.scw-side{background:#fff;border-radius:24px;box-shadow:0 1px 2px rgba(16,24,40,.05),inset 0 0 0 1px var(--nl);padding:16px 14px;display:flex;flex-direction:column;gap:18px;overflow:auto}
.scw-new{display:flex;align-items:center;justify-content:center;gap:7px;height:44px;border-radius:999px;background:var(--sb)!important;color:#fff!important;font-weight:800;font-size:14px;box-shadow:0 10px 22px -8px rgba(20,99,230,.6);transition:transform .2s cubic-bezier(.34,1.56,.64,1)}
.scw-new:active{transform:scale(.95)}
.scw-mh{display:flex;align-items:center;justify-content:space-between;font-weight:800;font-size:14px;margin-bottom:8px}
.scw-mh div{display:flex;gap:4px}.scw-mh button{width:26px;height:26px;border-radius:8px;background:#F4F5F7;color:#3B4048;font-weight:800}
.scw-mini{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center;font-size:12px;background:var(--limeIn);border-radius:16px;padding:8px;box-shadow:inset 0 0 0 1px rgba(80,120,20,.15)}
.scw-mini b{font-weight:700;color:#3B4048;font-size:10.5px;padding:3px 0}
.scw-mini button{height:28px;border-radius:9px;font-weight:700;position:relative;transition:background .2s}
.scw-mini button:hover{background:rgba(47,90,18,.1)}
.scw-mini button.out{color:#B9BEB0}
.scw-mini button.wk{background:rgba(201,236,110,.55)}
.scw-mini button.td{background:var(--sg);color:#fff;box-shadow:0 4px 10px rgba(47,90,18,.35)}
.scw-mini button.has::after{content:"";position:absolute;left:50%;bottom:3px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--sg)}
.scw-mini button.td.has::after{background:#fff}
.scw-sec h4{font-size:13.5px;font-weight:800;margin:0 0 8px;font-family:var(--fb);letter-spacing:0;display:flex;justify-content:space-between}
.scw-un{display:flex;flex-direction:column;gap:8px}
.scw-un button{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:10px 12px 10px 16px;border-radius:14px;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,.05),inset 0 0 0 1px var(--nl);transition:transform .2s,box-shadow .2s}
.scw-un button::before{content:"";position:absolute;left:0;top:10px;bottom:10px;width:3.5px;border-radius:0 3px 3px 0;background:var(--c)}
.scw-un button:hover{transform:translateY(-1px);box-shadow:0 8px 18px -10px rgba(16,24,40,.3),inset 0 0 0 1px var(--nl)}
.scw-un b{font-size:13px;font-weight:800}.scw-un small{font-size:11px;color:var(--nm);font-weight:600}
.scw-none{font-size:12.5px;color:var(--nm)}
.scw-legend{display:flex;flex-wrap:wrap;gap:6px}.scw-legend span{font-size:11px;font-weight:700;background:#F1F3F6;color:#3B4048;padding:4px 9px;border-radius:999px;text-transform:uppercase;letter-spacing:.03em}.scw-legend i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;background:var(--c)}
.scw-main{display:flex;flex-direction:column;gap:12px;min-width:0;min-height:0}
.scw-top{display:flex;align-items:center;gap:14px;padding:16px 18px 14px;background:linear-gradient(160deg,var(--lime1),var(--lime2));border-radius:24px;box-shadow:inset 0 0 0 1px rgba(80,120,20,.18);flex-wrap:wrap}
.scw-tt{display:flex;flex-direction:column}
.scw-meta{font-size:10.5px;font-weight:700;letter-spacing:.06em;color:#3B4048}
.scw-top h1{font-family:var(--fb);font-size:30px;font-weight:800;letter-spacing:-.035em;margin:0;line-height:1.05}
.scw-top .sp{flex:1}
.scw-cellsw{display:flex;align-items:center;gap:10px;min-width:220px;flex:0 1 320px}
.scw-cells{display:flex;gap:4px;flex:1}.scw-cells i{flex:1;height:12px;border-radius:3px;background:rgba(47,90,18,.18);transition:background .25s}.scw-cells i.f{background:var(--sg)}
.scw-chip{font-size:11.5px;font-weight:700;color:#3B4048;white-space:nowrap;font-variant-numeric:tabular-nums}
.scw-nav{display:flex;background:rgba(255,255,255,.75);border-radius:999px;padding:3px;gap:2px}
.scw-btn{height:30px;padding:0 14px;border-radius:999px;background:#111418!important;color:#fff!important;font-size:12.5px;font-weight:700}
.scw-ic{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:#3B4048;font-size:17px;font-weight:800}
.scw-ic:hover{background:rgba(47,90,18,.12)}
.scw-card{flex:1;min-height:0;display:flex;flex-direction:column;background:#fff;border-radius:24px;box-shadow:0 1px 2px rgba(16,24,40,.05),inset 0 0 0 1px var(--nl);overflow:hidden}
.scw-hd{display:grid;grid-template-columns:56px repeat(7,minmax(0,1fr));border-bottom:1px solid var(--nl);padding:8px var(--sbw,0px) 8px 0;background:#fff}
.scw-hd div{display:flex;flex-direction:column;align-items:center;gap:1px;font-size:10.5px;font-weight:700;color:#3B4048;padding:5px 0;margin:0 4px;border-radius:13px;transition:.3s}
.scw-hd div b{font-size:16px;font-weight:800;color:var(--nt)}
.scw-hd div small{font-size:10px;color:var(--nm);font-weight:700;font-variant-numeric:tabular-nums;min-height:12px}
.scw-hd div.td{background:var(--sg);color:#fff;box-shadow:0 4px 10px rgba(47,90,18,.3)}.scw-hd div.td b,.scw-hd div.td small{color:#fff}
.scw-hd div:first-child{background:none;box-shadow:none}
.scw-body{flex:1;overflow-y:auto;position:relative;scrollbar-width:thin}
.scw-grid{display:grid;grid-template-columns:56px repeat(7,minmax(0,1fr));position:relative;height:calc(var(--H)*24)}
.scw-gut{position:relative}
.scw-gut span{position:absolute;right:9px;transform:translateY(-50%);font-size:10.5px;color:var(--nm);font-weight:600;font-variant-numeric:tabular-nums}
.scw-col{position:relative;border-left:1px solid #EEF1F5;background:repeating-linear-gradient(180deg,#EEF1F5 0 1px,transparent 1px var(--H));cursor:copy}
.scw-col.td{background-color:#FAFDEE}
.scw-col.past{background-color:#FAFAFB}
.scw-ghost{position:absolute;left:4px;right:6px;height:calc(var(--H)/2);border-radius:10px;background:#E7F0FF;box-shadow:inset 0 0 0 1.5px #BCD3FB;font-size:11px;font-weight:800;color:var(--sb);padding:4px 8px;pointer-events:none;opacity:0;transition:opacity .15s}
.scw-col:hover .scw-ghost{opacity:1}
.scw-b{position:absolute;left:4px;right:6px;border-radius:12px;padding:5px 8px 5px 12px;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,.06),inset 0 0 0 1px var(--nl);overflow:hidden;cursor:grab;user-select:none;transition:box-shadow .2s,transform .2s}
.scw-b::before{content:"";position:absolute;left:0;top:6px;bottom:6px;width:3.5px;border-radius:0 3px 3px 0;background:var(--c)}
.scw-b:hover{box-shadow:0 10px 22px -10px rgba(16,24,40,.35),inset 0 0 0 1px #D5DAE1;z-index:3}
.scw-b b{display:block;font-size:12.5px;font-weight:800;line-height:1.25;color:var(--nt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.scw-b span{display:block;font-size:10.5px;color:var(--nm);font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.scw-b.short{display:flex;align-items:center;gap:6px;padding-top:1px;padding-bottom:1px}.scw-b.short b{flex:1;min-width:0}.scw-b.short::before{top:4px;bottom:4px}
.scw-b.done{background:#EEF0F3}.scw-b.done b{text-decoration:line-through;color:var(--nm)}
.scw-b .st{position:absolute;right:7px;top:5px;font-size:11px;font-style:normal;color:#E0A21B}
.scw-b .rs{position:absolute;left:0;right:0;bottom:0;height:7px;cursor:ns-resize}
.scw-b.drag{cursor:grabbing;z-index:9;box-shadow:0 18px 34px -10px rgba(16,24,40,.45),inset 0 0 0 1.5px var(--sb);transform:scale(1.03) rotate(-.6deg)}
.scw-now{position:absolute;left:-1px;right:0;height:0;border-top:1.5px solid var(--sb);z-index:4;pointer-events:none}
.scw-now::before{content:"";position:absolute;left:-4px;top:-5px;width:8px;height:8px;border-radius:50%;background:var(--sb)}
.scw-nowt{position:absolute;left:4px;top:-10px;font-size:9.5px;font-weight:800;color:#fff;background:var(--sb);padding:2px 7px;border-radius:999px;white-space:nowrap}
@media (max-width:1180px){.scw{grid-template-columns:220px minmax(0,1fr)}}
`;
  const TRACKS = [
    { k: 'study', l: 'Study', c: '#2B5BB8' },
    { k: 'work', l: 'Work', c: '#2F5A12' },
    { k: 'health', l: 'Health', c: '#8A2C52' },
  ];
  const TAGC = { study: '#2B5BB8', work: '#2F5A12', health: '#8A2C52', reading: '#C98A12', personal: '#6B4FA8' };
  const PRE = [
    { name: 'Deep study', chip: 'Study · 50m', track: 0, min: 50 },
    { name: 'Work sprint', chip: 'Work · 1h', track: 1, min: 60 },
    { name: 'Workout', chip: 'Workout · 45m', track: 2, min: 45 },
  ];
  const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const FULLD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const MONS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const st = { day: null, view: 'timeline', busy: false, open: false, I: null, root: null, pre: 0, track: 0, start: 9, min: 50, fromId: null };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const p2 = (n) => String(n).padStart(2, '0');
  const fmt = (h) => { h = ((h % 24) + 24) % 24; const m = Math.round((h % 1) * 60); return `${p2(Math.floor(h) + (m === 60 ? 1 : 0))}:${p2(m === 60 ? 0 : m)}`; };
  const toH = (s) => { const [a, b] = String(s).split(':').map(Number); return a + (b || 0) / 60; };
  const dObj = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const wIdx = (s) => (dObj(s).getDay() + 6) % 7; // Mon=0
  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => [...(r || document).querySelectorAll(s)];
  const starSvg = (on) => `<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="${on ? '#E0A21B' : 'none'}" stroke="${on ? '#C98A12' : '#8A9099'}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  const list = (d) => S.tasks[d] || [];
  const timed = (d) => list(d).filter((t) => t.at).sort((a, b) => toH(a.at) - toH(b.at));
  const untimed = (d) => list(d).filter((t) => !t.at);
  const hours = (d) => timed(d).reduce((s, t) => s + (+t.est || 0) / 60, 0);
  const save = () => { try { persist(); } catch (_) {} };

  function injectCSS() { if (q('#sc-css')) return; const s = document.createElement('style'); s.id = 'sc-css'; s.textContent = CSS; document.head.appendChild(s); }

  function cardHTML(t, backlog) {
    const c = TAGC[t.tag] || '#6B4FA8';
    const time = t.at ? `${t.at} – ${fmt(toH(t.at) + (+t.est || 30) / 60)}` : `${+t.est || 30} min · not scheduled`;
    const act = backlog
      ? `<button class="sc-act" data-sc="plan" data-id="${t.id}">Schedule</button>`
      : t.done ? `<button class="sc-act done" data-sc="done" data-id="${t.id}">✓ Done</button>`
        : `<span class="sc-acts"><button class="sc-act" data-sc="done" data-id="${t.id}" aria-label="Mark done">✓</button><button class="sc-act" data-sc="focus" data-id="${t.id}">Start Focus</button></span>`;
    return `<article class="sc-blk ${t.done ? 'done' : ''}" data-id="${t.id}" style="--c:${c}">
      <div class="sc-row"><span class="sc-time">${time}</span><button class="sc-star ${t.star ? 'on' : ''}" data-sc="star" data-id="${t.id}" aria-label="Star">${starSvg(t.star)}</button></div>
      <h3>${esc(t.t)}</h3>
      <div class="sc-row"><div class="sc-who"><span class="sc-dot" style="--c:${c}">${esc((t.tag || 'p')[0].toUpperCase())}</span><span class="sc-tag">${esc(t.tag || 'personal')}</span></div>${act}</div></article>`;
  }
  function listHTML() {
    const d = st.day;
    if (st.view === 'backlog') {
      const u = untimed(d);
      return u.length ? u.map((t) => cardHTML(t, true)).join('') : `<div class="sc-empty">Backlog is empty.<br>Tasks without a time land here.</div>`;
    }
    const L = timed(d);
    if (!L.length) return `<div class="sc-empty">No time blocks yet.<br>Tap <b>New Block</b> to plan one.</div>`;
    let out = '', nowDone = d !== today();
    const n = nowH();
    L.forEach((t) => {
      if (!nowDone && toH(t.at) > n) { out += `<div class="sc-now"><b>NOW • ${fmt(n)}</b><i></i></div>`; nowDone = true; }
      out += cardHTML(t, false);
    });
    if (!nowDone) out += `<div class="sc-now"><b>NOW • ${fmt(n)}</b><i></i></div>`;
    return out;
  }
  function weekDays() { const m = addDays(st.day, -wIdx(st.day)); return WD.map((_, i) => addDays(m, i)); }

  function header(animate) {
    const r = st.root; if (!r) return;
    const d = st.day, D = dObj(d), L = timed(d);
    const span = L.length ? `${L[0].at}–${fmt(Math.max(...L.map((t) => toH(t.at) + (+t.est || 30) / 60)))}` : 'open day';
    q('.sc-meta', r).textContent = `${MONS[D.getMonth()]} ${D.getDate()} • ${span}`;
    const n = st.view === 'backlog' ? untimed(d).length : L.length;
    q('.sc-th h2', r).textContent = st.view === 'backlog' ? `${FULLD[wIdx(d)]} Backlog` : `${FULLD[wIdx(d)]} Execution Track`;
    q('.sc-th span', r).textContent = `${n} ${st.view === 'backlog' ? 'task' : 'block'}${n === 1 ? '' : 's'}`;
    const days = qa('.sc-day', r);
    days.forEach((b) => { b.classList.toggle('on', b.dataset.d === d); b.classList.toggle('has', timed(b.dataset.d).length > 0); });
    const on = days.find((b) => b.dataset.d === d);
    if (on) q('.sc-dpill', r).style.transform = `translateX(${on.offsetLeft}px)`;
    const h = hours(d), target = Math.min(15, Math.round((h / 8) * 15));
    q('.sc-bar span', r).textContent = `${h.toFixed(1)}h planned`;
    const cells = qa('.sc-cells i', r);
    cells.forEach((c, i) => { const f = i < target; if (c.classList.contains('f') !== f) { if (animate) setTimeout(() => c.classList.toggle('f', f), (f ? i : cells.length - i) * 28); else c.classList.toggle('f', f); } });
  }
  function seg() { const r = st.root, b = q(`.sc-seg button[data-v="${st.view}"]`, r), k = q('.sc-knob', r); qa('.sc-seg button', r).forEach((x) => x.classList.toggle('on', x === b)); k.style.width = b.offsetWidth + 'px'; k.style.transform = `translateX(${b.offsetLeft}px)`; }
  function staggerIn(from) {
    [...q('.sc-list', st.root).children].slice(from || 0).forEach((el, i) => el.animate(
      [{ opacity: 0, transform: 'translateX(-18px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
      { duration: 520, delay: i * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  }
  async function swapList() {
    const box = q('.sc-list', st.root), kids = [...box.children];
    kids.forEach((el, i) => el.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateX(14px)', filter: 'blur(5px)' }], { duration: 220, delay: i * 25, easing: 'ease-in', fill: 'forwards' }));
    await wait(240 + kids.length * 25);
    box.innerHTML = listHTML(); staggerIn();
  }

  function mount(I) {
    injectCSS();
    st.I = I; if (!st.day) st.day = today();
    const r = q('[data-sched]', I.el); if (!r) return;
    st.root = r;
    st.wide = I.el.clientWidth >= 961;
    q('.sc-fab', layer()).classList.toggle('hide', !!I.ui.modal || st.wide);
    if (st.wide) { r.classList.remove('sc'); return mountWeek(r); }
    r.classList.add('sc');
    r.innerHTML = `<section class="sc-hero"><div class="sc-top"><div><div class="sc-meta"></div><h1>Schedule</h1></div>
      <div class="sc-seg"><span class="sc-knob"></span><button data-sc="view" data-v="timeline">Timeline</button><button data-sc="view" data-v="backlog">Backlog</button></div></div>
      <div class="sc-days"><span class="sc-dpill"></span>${weekDays().map((d, i) => `<button class="sc-day" data-sc="day" data-d="${d}"><small>${WD[i]}</small><b>${p2(dObj(d).getDate())}</b><i></i></button>`).join('')}</div>
      <div class="sc-bar"><div class="sc-cells">${'<i></i>'.repeat(15)}</div><span></span></div></section>
      <div class="sc-th"><h2></h2><span></span></div><div class="sc-list">${listHTML()}</div>
`;
    header(false); seg();
    if (!r._sc) { r._sc = 1; }
    r.onclick = onClick;
  }

  function burst(x, y, colors, n, dist) {
    colors = colors || ['#F2B637', '#F7CF5C', '#E0A21B']; n = n || 8; dist = dist || 26;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'sc-spark'; s.style.background = colors[i % colors.length];
      const a = (i / n) * Math.PI * 2, dx = Math.cos(a) * dist, dy = Math.sin(a) * dist, deg = (a * 180) / Math.PI + 90;
      s.style.left = x - 1.5 + 'px'; s.style.top = y - 4.5 + 'px'; document.body.appendChild(s);
      s.animate([{ transform: `translate(0,0) rotate(${deg}deg) scaleY(.2)`, opacity: 1 }, { transform: `translate(${dx * 0.7}px,${dy * 0.7}px) rotate(${deg}deg) scaleY(1)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(${deg}deg) scaleY(.2)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => s.remove();
    }
  }
  const box = (el) => el.getBoundingClientRect();
  function flyPill(text, from, to, dur, lift) {
    dur = dur || 640; lift = lift == null ? 70 : lift;
    const f = document.createElement('div'); f.className = 'sc-fly'; f.textContent = text; document.body.appendChild(f);
    const fw = f.offsetWidth, fh = f.offsetHeight;
    const x0 = from.left + from.width / 2 - fw / 2, y0 = from.top + from.height / 2 - fh / 2, x1 = to.left + to.width / 2 - fw / 2, y1 = to.top + to.height / 2 - fh / 2;
    const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - lift;
    return f.animate([
      { transform: `translate(${x0}px,${y0}px) scale(.6)`, opacity: 0 },
      { transform: `translate(${x0}px,${y0 - 6}px) scale(1) rotate(-4deg)`, opacity: 1, offset: 0.12 },
      { transform: `translate(${mx}px,${my}px) scale(1.06) rotate(-8deg)`, offset: 0.55 },
      { transform: `translate(${x1}px,${y1}px) scale(1) rotate(0)`, opacity: 1, offset: 0.9 },
      { transform: `translate(${x1}px,${y1}px) scale(.85)`, opacity: 0 }], { duration: dur, easing: 'cubic-bezier(.45,.05,.3,1)' }).finished.then(() => f.remove());
  }

  /* ---------- sheet ---------- */
  function layer() {
    let L = q('#sc-layer');
    if (L) return L;
    L = document.createElement('div'); L.id = 'sc-layer'; L.className = 'sc-layer';
    L.innerHTML = `<button class="sc-fab hide" data-sc="new"><span style="font-size:19px;line-height:0">+</span> New Block</button><div class="sc-scrim" data-sc="close"></div><div class="sc-pane">
      <div class="sc-tcard"><div class="sc-row"><b class="sc-tday"></b><span class="sc-rng"></span></div><div class="sc-rail"><div class="sc-tb"></div></div><div class="sc-ticks"><span></span><span></span><span></span><span></span></div></div>
      <div class="sc-sheet"><div class="sc-grab"></div><div class="sc-row"><h3>Schedule time block</h3><button class="sc-x" data-sc="close" aria-label="Close">✕</button></div>
       <div class="sc-lbl">Block title</div><div class="sc-field sc-title"><input class="sc-in" maxlength="120" placeholder="What will you do?"></div>
       <div class="sc-lbl">Presets</div><div class="sc-chips">${PRE.map((p, i) => `<button class="sc-chip" data-sc="pre" data-i="${i}">${p.chip.split(' · ')[0]}</button>`).join('')}</div>
       <div class="sc-line"><div class="sc-lbl">Track</div><div class="sc-pills"><span class="sc-pk"></span>${TRACKS.map((t, i) => `<button data-sc="track" data-i="${i}">${t.l}</button>`).join('')}</div></div>
       <div class="sc-line"><div class="sc-lbl">Time</div><div class="sc-field"><span class="sc-ttxt"></span><span class="sc-step"><button data-sc="shift" data-d="-0.25" aria-label="Earlier">−</button><button data-sc="shift" data-d="0.25" aria-label="Later">+</button></span></div></div>
       <div class="sc-line"><div class="sc-lbl">Length</div><div class="sc-field"><span class="sc-ltxt"></span><span class="sc-step"><button data-sc="len" data-d="-15" aria-label="Shorter">−</button><button data-sc="len" data-d="15" aria-label="Longer">+</button></span></div></div>
       <div class="sc-line"><div class="sc-lbl">Remind</div><div class="sc-field"><span class="sc-rtxt"></span><span class="sc-step"><button data-sc="rem" data-d="-1" aria-label="Less">−</button><button data-sc="rem" data-d="1" aria-label="More">+</button></span></div></div>
       <div class="sc-foot"><button class="sc-unsch" data-sc="unsch">Unschedule</button><button class="sc-add" data-sc="add">Add to Schedule</button></div></div></div>`;
    document.body.appendChild(L);
    L.addEventListener('click', onClick);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.open) closeSheet(); if (e.key === 'Enter' && st.open && e.target.classList.contains('sc-in')) addBlock(); });
    return L;
  }
  function railStart() { return Math.max(0, Math.min(21, Math.floor(st.start) - (st.start % 1 === 0 && st.start > 0 ? 0 : 0))); }
  function paintBlock(animate) {
    const L = layer(), tb = q('.sc-tb', L), rail = tb.parentElement.clientWidth || 300;
    const r0 = railStart(), left = ((st.start - r0) / 3) * rail, w = Math.max(28, (st.min / 60 / 3) * rail);
    qa('.sc-ticks span', L).forEach((s, i) => (s.textContent = fmt(r0 + i)));
    if (animate) {
      const from = { l: tb.offsetLeft, w: tb.offsetWidth }, m0 = parseInt(tb.textContent) || st.min;
      tb.animate([{ left: from.l + 'px', width: from.w + 'px' }, { left: left + 'px', width: w + 'px' }], { duration: 700, easing: 'cubic-bezier(.34,1.4,.64,1)' });
      const t0 = performance.now(), m1 = st.min;
      (function tick(t) { const k = Math.min(1, (t - t0) / 650); tb.textContent = Math.round(m0 + (m1 - m0) * (1 - Math.pow(1 - k, 3))) + ' min'; if (k < 1) requestAnimationFrame(tick); })(t0);
    } else tb.textContent = st.min + ' min';
    tb.style.left = left + 'px'; tb.style.width = w + 'px';
    const rng = `${fmt(st.start)} – ${fmt(st.start + st.min / 60)}`;
    q('.sc-rng', L).textContent = rng; q('.sc-ttxt', L).textContent = rng; q('.sc-ltxt', L).textContent = `${st.min} min`;
    qa('.sc-pills button', L).forEach((b, i) => b.classList.toggle('on', i === st.track));
    q('.sc-pk', L).style.transform = `translateX(${st.track * 100}%)`;
    qa('.sc-chip', L).forEach((c, i) => c.classList.toggle('on', i === st.pre));
    q('.sc-rtxt', L).textContent = REM[st.rem][1];
  }
  function nextSlot() {
    const L = timed(st.day);
    let s = L.length ? Math.max(...L.map((t) => toH(t.at) + (+t.est || 30) / 60)) : 9;
    if (st.day === today()) s = Math.max(s, Math.ceil(nowH() * 4) / 4);
    return Math.min(23, Math.ceil(s * 4) / 4);
  }
  async function openSheet(fromTask, opt) {
    if (st.open || st.busy) return; st.busy = true; st.open = true;
    const L = layer(); opt = opt || {};
    st.fromId = fromTask ? fromTask.id : null; st.fromDay = st.day;
    const editing = !!(fromTask && fromTask.at);
    q('.sc-sheet h3', L).textContent = editing ? 'Edit time block' : 'Schedule time block';
    q('.sc-add', L).textContent = editing ? 'Save block' : 'Add to Schedule';
    q('.sc-unsch', L).style.display = editing ? '' : 'none';
    st.rem = remIdx(fromTask ? fromTask.rem : undefined);
    st.pre = fromTask ? -1 : 0;
    const p = PRE[0];
    st.track = fromTask ? Math.max(0, TRACKS.findIndex((t) => t.k === fromTask.tag)) : p.track;
    st.min = fromTask ? Math.max(15, +fromTask.est || 30) : p.min;
    st.start = editing ? toH(fromTask.at) : opt.start != null ? opt.start : nextSlot();
    q('.sc-in', L).value = fromTask ? fromTask.t : p.name;
    const D = dObj(st.day); q('.sc-tday', L).textContent = `${FULLD[wIdx(st.day)]} · ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][D.getMonth()]} ${D.getDate()}`;
    L.classList.add('open'); q('.sc-pane', L).style.visibility = 'visible';
    q('.sc-sheet', L).animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 560, easing: 'cubic-bezier(.22,1.2,.36,1)', fill: 'forwards' });
    q('.sc-tcard', L).animate([{ opacity: 0, transform: 'translateY(40px) scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 120, easing: 'cubic-bezier(.34,1.3,.64,1)', fill: 'forwards' });
    paintBlock(false);
    [...q('.sc-sheet', L).children].slice(1).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 140 + i * 35, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    await wait(650); st.busy = false;
  }
  async function closeSheet() {
    if (!st.open) return; st.open = false; const L = layer();
    L.classList.remove('open');
    q('.sc-sheet', L).animate([{ transform: 'translateY(0)' }, { transform: 'translateY(105%)' }], { duration: 380, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
    q('.sc-tcard', L).animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px) scale(.95)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' });
    await wait(380); if (!st.open) q('.sc-pane', L).style.visibility = 'hidden';
  }
  async function pickPreset(i) {
    if (st.busy || i === st.pre) return; st.busy = true; st.pre = i;
    const L = layer(), chip = qa('.sc-chip', L)[i], title = q('.sc-title', L), inp = q('.sc-in', L);
    chip.animate([{ transform: 'scale(1)' }, { transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 260 });
    qa('.sc-chip', L).forEach((c, k) => c.classList.toggle('on', k === i));
    inp.style.opacity = 0;
    await flyPill(PRE[i].chip, box(chip), box(title));
    inp.value = PRE[i].name; inp.style.opacity = 1;
    inp.animate([{ transform: 'translateY(6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
    const t = box(title); burst(t.right - 26, t.top + t.height / 2, ['#1463E6', '#5B97F5', '#9CC0FA'], 10, 20);
    st.track = PRE[i].track; st.min = PRE[i].min; paintBlock(true);
    await wait(450); st.busy = false;
  }
  async function addBlock() {
    if (st.busy) return;
    const L = layer(), inp = q('.sc-in', L), name = inp.value.trim();
    if (!name) { inp.focus(); q('.sc-title', L).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); return; }
    st.busy = true;
    const from = box(q('.sc-title', L));
    q('.sc-add', L).animate([{ transform: 'scale(1)' }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 220 });
    const d = st.day, tag = TRACKS[st.track].k, rem = REM[st.rem][0];
    let task = st.fromId ? list(d).find((t) => t.id === st.fromId) : null;
    if (task) Object.assign(task, { t: name.slice(0, 120), tag, est: st.min, at: fmt(st.start), rem });
    else { task = { id: uid(), t: name.slice(0, 120), pri: 'normal', tag, est: st.min, done: false, subs: [], at: fmt(st.start), rem }; (S.tasks[d] = S.tasks[d] || []).push(task); }
    save(); askWebPermission(rem); syncReminders(true);
    await wait(120);
    closeSheet();
    if (st.wide) { renderWeek(false, task.id); header2(); try { st.I.toast(`Saved for ${fmt(st.start)}${rem == null ? '' : ' · reminder on'}`); } catch (_) {} await wait(300); st.busy = false; return; }
    if (st.view !== 'timeline') { st.view = 'timeline'; seg(); }
    q('.sc-list', st.root).innerHTML = listHTML();
    const card = q(`.sc-blk[data-id="${task.id}"]`, st.root);
    if (card) {
      card.style.opacity = 0;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await wait(420);
      await flyPill(`${name.slice(0, 22)} · ${st.min >= 60 && st.min % 60 === 0 ? st.min / 60 + 'h' : st.min + 'm'}`, from, box(card), 620, 40);
      card.style.opacity = '';
      card.animate([{ opacity: 0, transform: 'translateY(10px) scale(.96)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 520, easing: 'cubic-bezier(.34,1.3,.64,1)' });
      const r = box(card); burst(r.left + r.width / 2, r.top + r.height / 2, ['#1463E6', '#5B97F5', '#C9EC6E'], 12, 40);
    }
    header(true);
    try { st.I.toast(`Block added for ${fmt(st.start)}${rem == null ? '' : ' · reminder on'}`); } catch (_) {}
    await wait(400); st.busy = false;
  }

  function toggleStar(btn) {
    const t = list(st.day).find((x) => x.id === btn.dataset.id); if (!t) return;
    t.star = !t.star; save();
    btn.classList.toggle('on', t.star); btn.innerHTML = starSvg(t.star);
    const svg = q('svg', btn);
    if (t.star) {
      svg.animate([{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'scale(1.45) rotate(12deg)', offset: 0.55 }, { transform: 'scale(1) rotate(0)' }], { duration: 560, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      const r = document.createElement('span'); r.className = 'sc-ring'; btn.appendChild(r);
      r.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 480, easing: 'ease-out' }).onfinish = () => r.remove();
      const b = box(btn); burst(b.left + b.width / 2, b.top + b.height / 2);
    } else svg.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  }

  async function onClick(e) {
    const b = e.target.closest('[data-sc]'); if (!b) return;
    e.stopPropagation();
    const a = b.dataset.sc;
    if (a === 'day') { if (b.dataset.d === st.day || st.busy) return; st.busy = true; st.day = b.dataset.d; header(true); await swapList(); st.busy = false; }
    else if (a === 'view') { if (b.dataset.v === st.view || st.busy) return; st.busy = true; st.view = b.dataset.v; seg(); header(false); await swapList(); st.busy = false; }
    else if (a === 'star') toggleStar(b);
    else if (a === 'new') { b.animate([{ scale: 1 }, { scale: 0.93 }, { scale: 1 }], { duration: 220 }); openSheet(null); }
    else if (a === 'plan') { const t = list(st.day).find((x) => x.id === b.dataset.id); if (t) openSheet(t); }
    else if (a === 'close') closeSheet();
    else if (a === 'pre') pickPreset(+b.dataset.i);
    else if (a === 'track') { st.track = +b.dataset.i; paintBlock(false); }
    else if (a === 'shift') { st.start = Math.max(0, Math.min(23.75, st.start + +b.dataset.d)); paintBlock(true); }
    else if (a === 'len') { st.min = Math.max(15, Math.min(240, st.min + +b.dataset.d)); paintBlock(true); }
    else if (a === 'add') addBlock();
    else if (a === 'rem') { st.rem = Math.max(0, Math.min(REM.length - 1, st.rem + +b.dataset.d)); paintBlock(false); }
    else if (a === 'unsch') { const t = list(st.day).find((x) => x.id === st.fromId); if (t) { delete t.at; save(); syncReminders(true); } await closeSheet(); if (st.wide) { renderWeek(false); header2(); } else if (st.root) { q('.sc-list', st.root).innerHTML = listHTML(); header(true); } }
    else if (a === 'wnav') { st.day = addDays(st.day, 7 * +b.dataset.d); renderWeek(+b.dataset.d); header2(); }
    else if (a === 'wtoday') { const dir = today() < st.day ? -1 : 1; st.day = today(); renderWeek(dir); header2(); }
    else if (a === 'mnav') { st.mini = addMonths(st.mini || st.day, +b.dataset.d); paintMini(); }
    else if (a === 'mday') { const old = st.day; st.day = b.dataset.d; renderWeek(b.dataset.d < old ? -1 : 1); header2(); }
    else if (a === 'unplan') { st.day = b.dataset.d; const t = list(st.day).find((x) => x.id === b.dataset.id); if (t) openSheet(t); }
    else if (a === 'done') {
      const t = list(st.day).find((x) => x.id === b.dataset.id); if (!t) return;
      t.done = !t.done; if (t.done && S.active === t.id) S.active = null; save();
      const card = b.closest('.sc-blk'), html = cardHTML(t, false), tmp = document.createElement('div'); tmp.innerHTML = html; const nc = tmp.firstElementChild;
      card.replaceWith(nc); nc.animate([{ transform: 'scale(.97)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      if (t.done) { const r = box(nc); burst(r.right - 50, r.bottom - 24, ['#7BB33A', '#C9EC6E', '#3F7A12'], 10, 26); }
    }
    else if (a === 'focus') {
      const id = b.dataset.id; try { stepTimer(); flushFocus(true); } catch (_) {} S.active = id; TM.kind = 'pomo'; TM.phase = 'work'; TM.remaining = TM.dur.work * 60; TM.running = true; TM.last = Date.now(); saveTM(); save();
      st.I.go('home', { mode: 'focus' });
    }
  }

  /* ================= reminders ================= */
  const REM = [[null, 'Off'], [0, 'At start'], [5, '5 min before'], [10, '10 min before'], [15, '15 min before'], [30, '30 min before'], [60, '1 hour before']];
  function remIdx(v) { if (v === undefined) v = 10; const i = REM.findIndex((r) => r[0] === v); return i < 0 ? 3 : i; }
  const remOf = (t) => (t.rem === undefined ? 10 : t.rem);
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function upcoming() {
    if (typeof S === 'undefined' || !S || !S.tasks) return [];
    const out = [], now = Date.now(), T = today();
    for (let i = 0; i < 8; i++) {
      const d = addDays(T, i);
      timed(d).forEach((t) => {
        const r = remOf(t); if (r == null || t.done) return;
        const D = dObj(d), h = toH(t.at); D.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0);
        const at = D.getTime() - r * 60000; if (at <= now - 60000) return;
        const end = fmt(h + (+t.est || 30) / 60);
        out.push({ id: 100000 + (hash(t.id + '@' + d + t.at + r) % 99999), key: `${t.id}@${d}@${t.at}@${r}`, at,
          title: r ? `${t.t} in ${r >= 60 ? r / 60 + ' hour' : r + ' min'}` : `${t.t} starts now`,
          body: `${t.at}–${end} · ${(t.tag || 'personal').replace(/^./, (c) => c.toUpperCase())} block` });
      });
    }
    return out.sort((a, b) => a.at - b.at);
  }
  let lastSig = '';
  function syncReminders(force) {
    const L = upcoming(), sig = L.map((n) => n.key).join('|');
    if (window.EiraNative && EiraNative.isNative && EiraNative.syncBlocks) {
      if (force || sig !== lastSig) { lastSig = sig; EiraNative.syncBlocks(L.map(({ id, title, body, at }) => ({ id, title, body, at }))); }
      return;
    }
    lastSig = sig;
    const now = Date.now(); let fired = {};
    try { fired = JSON.parse(localStorage.getItem('eira-remfired') || '{}'); } catch (_) {}
    L.forEach((n) => {
      if (n.at <= now && now - n.at < 120000 && !fired[n.key]) {
        fired[n.key] = now;
        try { if ('Notification' in window && Notification.permission === 'granted') new Notification(n.title, { body: n.body, icon: 'icons/icon-192.png', tag: n.key }); } catch (_) {}
        try { if (typeof chime === 'function') chime(); instances.forEach((i) => i.toast(`⏰ ${n.title}`)); } catch (_) {}
      }
    });
    Object.keys(fired).forEach((k) => { if (now - fired[k] > 864e5 * 2) delete fired[k]; });
    try { localStorage.setItem('eira-remfired', JSON.stringify(fired)); } catch (_) {}
  }
  function askWebPermission(rem) {
    if (rem == null || (window.EiraNative && EiraNative.isNative)) return;
    try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (_) {}
  }
  setInterval(() => { try { syncReminders(false); } catch (_) {} }, 15000);
  setTimeout(() => { try { syncReminders(true); } catch (_) {} }, 2500);

  /* ================= laptop: Notion-style week ================= */
  const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const addMonths = (s, n) => { const D = dObj(s); D.setDate(1); D.setMonth(D.getMonth() + n); return `${D.getFullYear()}-${p2(D.getMonth() + 1)}-01`; };
  function weekOf(d) { const m = addDays(d, -wIdx(d)); return WD.map((_, i) => addDays(m, i)); }
  function mountWeek(r) {
    st.mini = st.day;
    r.innerHTML = `<div class="scw">
      <aside class="scw-side">
        <button class="scw-new" data-sc="new"><span style="font-size:17px;line-height:0">+</span> New block</button>
        <div class="scw-sec"><div class="scw-mh"><span class="scw-mt"></span><div><button data-sc="mnav" data-d="-1" aria-label="Previous month">‹</button><button data-sc="mnav" data-d="1" aria-label="Next month">›</button></div></div><div class="scw-mini"></div></div>
        <div class="scw-sec"><h4>Unscheduled <span class="scw-unn" style="color:#8A9099"></span></h4><div class="scw-un"></div></div>
        <div class="scw-sec"><h4>Tracks</h4><div class="scw-legend">${Object.entries(TAGC).map(([k, c]) => `<span><i style="--c:${c}"></i>${k[0].toUpperCase() + k.slice(1)}</span>`).join('')}</div></div>
      </aside>
      <section class="scw-main">
        <header class="scw-top"><div class="scw-tt"><span class="scw-meta"></span><h1>Schedule</h1></div><span class="sp"></span>
          <div class="scw-cellsw"><div class="scw-cells">${'<i></i>'.repeat(15)}</div><span class="scw-chip scw-ph"></span></div>
          <div class="scw-nav"><button class="scw-ic" data-sc="wnav" data-d="-1" aria-label="Previous week">‹</button><button class="scw-btn" data-sc="wtoday">Today</button><button class="scw-ic" data-sc="wnav" data-d="1" aria-label="Next week">›</button></div></header>
        <div class="scw-card"><div class="scw-hd"></div>
        <div class="scw-body"><div class="scw-grid"></div></div></div>
      </section></div>`;
    r.onclick = onClick;
    const body = q('.scw-body', r);
    body.addEventListener('pointerdown', onGridDown);
    body.addEventListener('mousemove', onGridHover);
    renderWeek(0); header2();
    const L = timed(st.day), first = L.length ? toH(L[0].at) : 8;
    body.scrollTop = Math.max(0, (Math.min(first, st.day === today() ? nowH() : first) - 1.2) * hpx());
    const sbw = body.offsetWidth - body.clientWidth; q('.scw-hd', r).style.setProperty('--sbw', sbw + 'px');
  }
  const hpx = () => (st.root && parseFloat(getComputedStyle(q('.scw', st.root)).getPropertyValue('--H'))) || 52;
  function header2() {
    const r = st.root; if (!r || !st.wide) return;
    const W = weekOf(st.day), D0 = dObj(W[0]), D6 = dObj(W[6]);
    q('.scw-meta', r).textContent = `${MONS[D0.getMonth()]} ${D0.getDate()} – ${D0.getMonth() === D6.getMonth() ? '' : MONS[D6.getMonth()] + ' '}${D6.getDate()} • ${D6.getFullYear()}`;
    const h = W.reduce((a, d) => a + hours(d), 0), n = W.reduce((a, d) => a + timed(d).length, 0);
    q('.scw-ph', r).textContent = `${n} block${n === 1 ? '' : 's'} · ${h.toFixed(1)}h planned`;
    const tgt = Math.min(15, Math.round((h / 40) * 15)), cells = qa('.scw-cells i', r);
    cells.forEach((c, i) => { const f = i < tgt; if (c.classList.contains('f') !== f) setTimeout(() => c.classList.toggle('f', f), (f ? i : cells.length - i) * 28); });
    const T = today();
    q('.scw-hd', r).innerHTML = `<div></div>` + W.map((d, i) => `<div class="${d === T ? 'td' : ''}">${WD[i]}<b>${p2(dObj(d).getDate())}</b><small>${hours(d) ? hours(d).toFixed(1) + 'h' : ''}</small></div>`).join('');
    const un = W.flatMap((d) => untimed(d).filter((t) => !t.done).map((t) => ({ t, d })));
    q('.scw-unn', r).textContent = un.length || '';
    q('.scw-un', r).innerHTML = un.length ? un.slice(0, 14).map(({ t, d }) => `<button data-sc="unplan" data-d="${d}" data-id="${t.id}" style="--c:${TAGC[t.tag] || '#6B4FA8'}"><b>${esc(t.t)}</b><small>${WD[wIdx(d)]} ${dObj(d).getDate()} · ${+t.est || 30} min</small></button>`).join('') : `<div class="scw-none">Everything has a time. Nice.</div>`;
    st.mini = st.day; paintMini();
  }
  function paintMini() {
    const r = st.root; if (!r) return;
    const m = dObj(addMonths(st.mini || st.day, 0)), T = today(), W = weekOf(st.day);
    q('.scw-mt', r).textContent = `${MONL[m.getMonth()]} ${m.getFullYear()}`;
    const start = addDays(`${m.getFullYear()}-${p2(m.getMonth() + 1)}-01`, -wIdx(`${m.getFullYear()}-${p2(m.getMonth() + 1)}-01`));
    let h = WD.map((w) => `<b>${w[0]}</b>`).join('');
    for (let i = 0; i < 42; i++) { const d = addDays(start, i), D = dObj(d); h += `<button data-sc="mday" data-d="${d}" class="${D.getMonth() !== m.getMonth() ? 'out' : ''} ${W.includes(d) ? 'wk' : ''} ${d === T ? 'td' : ''} ${timed(d).length ? 'has' : ''}">${D.getDate()}</button>`; }
    q('.scw-mini', r).innerHTML = h;
  }
  function blockHTML(t, d) {
    const c = TAGC[t.tag] || '#6B4FA8', H = hpx(), h = toH(t.at), len = +t.est || 30, top = h * H, ht = Math.max(H / 2 - 3, (len / 60) * H - 3);
    const short = len < 45;
    return `<div class="scw-b ${t.done ? 'done' : ''} ${short ? 'short' : ''}" data-id="${t.id}" data-d="${d}" style="--c:${c};top:${top + 1}px;height:${ht}px">${t.star ? '<i class="st">★</i>' : ''}<b>${esc(t.t)}</b><span>${t.at}${short ? '' : ' – ' + fmt(h + len / 60)}</span><i class="rs"></i></div>`;
  }
  function renderWeek(dir, popId) {
    const r = st.root; if (!r || !st.wide) return;
    const grid = q('.scw-grid', r), W = weekOf(st.day), T = today(), H = hpx();
    const html = `<div class="scw-gut">${Array.from({ length: 23 }, (_, i) => `<span style="top:${(i + 1) * H}px">${p2(i + 1)}:00</span>`).join('')}</div>` +
      W.map((d) => `<div class="scw-col ${d === T ? 'td' : ''} ${d < T ? 'past' : ''}" data-d="${d}"><div class="scw-ghost"></div>${timed(d).map((t) => blockHTML(t, d)).join('')}${d === T ? `<div class="scw-now" style="top:${nowH() * H}px"><b class="scw-nowt">NOW • ${fmt(nowH())}</b></div>` : ''}</div>`).join('');
    const paint = () => {
      grid.innerHTML = html;
      layoutOverlaps(grid);
      const bl = qa('.scw-b', grid);
      bl.forEach((b, i) => { const pop = popId && b.dataset.id === popId; b.animate(pop ? [{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.6 }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: pop ? 560 : 380, delay: pop ? 80 : Math.min(i * 22, 300), easing: 'cubic-bezier(.34,1.3,.64,1)', fill: 'backwards' }); if (pop) setTimeout(() => { const x = box(b); burst(x.left + x.width / 2, x.top + Math.min(x.height, 40) / 2, ['#1463E6', '#5B97F5', '#C9EC6E'], 12, 34); }, 300); });
      if (popId) { const b = q(`.scw-b[data-id="${popId}"]`, grid); if (b) { const body = q('.scw-body', r), y = b.offsetTop; if (y < body.scrollTop || y > body.scrollTop + body.clientHeight - 80) body.scrollTo({ top: y - 120, behavior: 'smooth' }); } }
    };
    if (dir) {
      grid.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 28}px)` }], { duration: 160, easing: 'ease-in' }).onfinish = () => {
        paint(); grid.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
        q('.scw-hd', r).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      };
    } else paint();
  }
  function layoutOverlaps(grid) {
    qa('.scw-col', grid).forEach((col) => {
      const bs = qa('.scw-b', col).map((el) => ({ el, a: el.offsetTop, b: el.offsetTop + el.offsetHeight })).sort((x, y) => x.a - y.a);
      let group = [], end = -1;
      const flush = () => { const cols = []; group.forEach((g) => { let k = cols.findIndex((e) => e <= g.a); if (k < 0) { k = cols.length; cols.push(0); } cols[k] = g.b; g.k = k; }); group.forEach((g) => { if (cols.length > 1) { const w = 100 / cols.length; g.el.style.left = `calc(${g.k * w}% + 3px)`; g.el.style.right = 'auto'; g.el.style.width = `calc(${w}% - 6px)`; } }); group = []; };
      bs.forEach((x) => { if (x.a >= end) { flush(); end = -1; } group.push(x); end = Math.max(end, x.b); }); flush();
    });
  }
  function slotAt(col, clientY) { const H = hpx(), y = clientY - col.getBoundingClientRect().top; return Math.max(0, Math.min(23.75, Math.floor((y / H) * 4) / 4)); }
  function onGridHover(e) {
    const col = e.target.closest('.scw-col'); if (!col || e.target.closest('.scw-b')) return;
    const g = q('.scw-ghost', col), s = slotAt(col, e.clientY); g.style.top = s * hpx() + 'px'; g.textContent = `+ ${fmt(s)}`;
  }
  function onGridDown(e) {
    if (e.button !== 0) return;
    const blk = e.target.closest('.scw-b'), col = e.target.closest('.scw-col'); if (!col) return;
    if (!blk) { st.day = col.dataset.d; return openSheet(null, { start: slotAt(col, e.clientY) }); }
    e.preventDefault();
    const resize = e.target.classList.contains('rs'), d0 = blk.dataset.d, t = list(d0).find((x) => x.id === blk.dataset.id); if (!t) return;
    const H = hpx(), y0 = e.clientY, x0 = e.clientX, h0 = toH(t.at), len0 = +t.est || 30, top0 = blk.offsetTop, ht0 = blk.offsetHeight;
    const cols = qa('.scw-col', st.root); let moved = false, nh = h0, nlen = len0, nd = d0;
    try { blk.setPointerCapture(e.pointerId); } catch (_) {}
    const mv = (ev) => {
      const dy = ev.clientY - y0, dx = ev.clientX - x0;
      if (!moved && Math.abs(dy) + Math.abs(dx) < 5) return;
      if (!moved) { moved = true; blk.classList.add('drag'); }
      if (resize) { nlen = Math.max(15, Math.round((len0 + (dy / H) * 60) / 15) * 15); blk.style.height = Math.max(H / 2 - 3, (nlen / 60) * H - 3) + 'px'; q('span', blk).textContent = `${t.at} – ${fmt(h0 + nlen / 60)}`; return; }
      nh = Math.max(0, Math.min(24 - len0 / 60, Math.round((h0 + dy / H) * 4) / 4));
      const over = cols.find((c) => { const b = box(c); return ev.clientX >= b.left && ev.clientX < b.right; });
      if (over && over.dataset.d !== nd) { nd = over.dataset.d; over.appendChild(blk); blk.style.left = '3px'; blk.style.right = '5px'; blk.style.width = ''; }
      blk.style.top = nh * H + 1 + 'px'; q('span', blk).textContent = `${fmt(nh)} – ${fmt(nh + len0 / 60)}`;
    };
    const up = () => {
      blk.removeEventListener('pointermove', mv); blk.removeEventListener('pointerup', up); blk.removeEventListener('pointercancel', up);
      blk.classList.remove('drag');
      if (!moved) { st.day = d0; return openSheet(t); }
      if (resize) t.est = nlen; else { t.at = fmt(nh); if (nd !== d0) { const a = S.tasks[d0]; a.splice(a.indexOf(t), 1); (S.tasks[nd] = S.tasks[nd] || []).push(t); } }
      save(); syncReminders(true);
      renderWeek(0); header2();
      const nb = q(`.scw-b[data-id="${t.id}"]`, st.root); if (nb) nb.animate([{ transform: 'scale(1.04)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      try { st.I.toast(resize ? `${t.t}: ${nlen} min` : `Moved to ${WD[wIdx(nd)]} ${t.at}`); } catch (_) {}
    };
    blk.addEventListener('pointermove', mv); blk.addEventListener('pointerup', up); blk.addEventListener('pointercancel', up);
  }
  let lastWide = null;
  window.addEventListener('resize', () => { if (!st.I || !st.root || !document.body.contains(st.root)) return; const w = st.I.el.clientWidth >= 961; if (w !== st.wide) mount(st.I); });
  setInterval(() => { if (st.wide && st.root && document.body.contains(st.root)) { const n = q('.scw-now', st.root); if (n) { n.style.top = nowH() * hpx() + 'px'; const t = q('.scw-nowt', n); if (t) t.textContent = `NOW • ${fmt(nowH())}`; } } }, 30000);

  window.EiraSchedule = { mount, close: () => { const L = q('#sc-layer'); if (L) q('.sc-fab', L).classList.add('hide'); st.root = null; if (st.open) closeSheet(); } };
})();
