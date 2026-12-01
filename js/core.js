(function(){
"use strict";
const PC=window.PC={};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
PC.$=$;PC.esc=esc;PC.windows=[];PC.z=10;PC.active=null;PC.state={day:1,opened:[],searches:[],birdBest:0,birdPlayed:false,notesSaved:0,characterSeen:false,glitchLevel:0,flags:{},ending:null,started:Date.now(),installedApps:[],settings:{dark:true,notifications:true,diagnostics:false,autoUpdate:true,sound:true,volume:55,wallpaper:"default",lowPower:false},power:{battery:100,charging:false,lastTick:Date.now(),warned:false}};
PC.apps=[
{id:"files",name:"ファイル",icon:"▤",title:"ファイル エクスプローラー"},
{id:"browser",name:"Northstar",icon:"◎",title:"Northstar ブラウザー"},
{id:"notes",name:"メモ帳",icon:"▧",title:"メモ帳"},
{id:"bird",name:"BIRD HOP",icon:"🐦",title:"BIRD HOP"},
{id:"terminal",name:"ターミナル",icon:"›_",title:"システム ターミナル"},
{id:"settings",name:"設定",icon:"⚙",title:"設定"},
{id:"store",name:"アプリ ストア",icon:"▣",title:"Northstar アプリ ストア"}
];
PC.appCatalog=[
{id:"calculator",name:"電卓+",icon:"＋",title:"電卓+",desc:"四則演算と計算履歴。",category:"ツール"},
{id:"fortune",name:"今日の運勢",icon:"✦",title:"今日の運勢",desc:"毎回ちがう運勢を占います。",category:"エンタメ"},
{id:"reaction",name:"反射神経テスト",icon:"⚡",title:"反射神経テスト",desc:"合図が出たら素早くタップ。",category:"ゲーム"},
{id:"memory",name:"記憶力カード",icon:"▦",title:"記憶力カード",desc:"カードをめくってペアを探そう。",category:"ゲーム"},
{id:"dice",name:"ダイスラボ",icon:"⚄",title:"ダイスラボ",desc:"サイコロを振って遊ぼう。",category:"エンタメ"},
{id:"paint",name:"ペイント",icon:"🎨",title:"Northstar ペイント",desc:"自由に描いて画像として保存できます。",category:"制作"},
{id:"music",name:"ミュージック",icon:"♫",title:"Northstar ミュージック",desc:"オリジナルの電子音楽を再生・停止。",category:"エンタメ"},
{id:"mines",name:"マインスイーパー",icon:"▦",title:"マインスイーパー",desc:"地雷を避けてマスを開こう。",category:"ゲーム"},
{id:"2048",name:"2048",icon:"🔢",title:"2048",desc:"数字を合体させて2048を目指そう。",category:"ゲーム"},
{id:"stopwatch",name:"ストップウォッチ",icon:"◷",title:"ストップウォッチ",desc:"時間を計測できます。",category:"ツール"}
];
PC.fs={
"デスクトップ":{type:"folder",items:["はじめに.txt","仕事のメモ.txt"]},
"ドキュメント":{type:"folder",items:["購入明細.txt","readme.txt"]},
"ダウンロード":{type:"folder",items:[]},
"ごみ箱":{type:"trash",items:[]},
"はじめに.txt":{type:"text",content:"新しいPCへようこそ。\n\nNorthstar OS 4.17\n\nこのPCはあなた専用に設定されています。\n困ったことがあれば、デスクトップのアプリを使ってください。\n\n— NORTHSTAR"},
"仕事のメモ.txt":{type:"text",content:"買い物\n・牛乳\n・電池\n\nあとで友人にお礼を言う。"},
"購入明細.txt":{type:"text",content:"NORTHSTAR PERSONAL COMPUTER\n購入日: 2026/04/17\n販売店: STAR ELECTRONICS\n\n贈呈者: —"},
"readme.txt":{type:"text",content:"このフォルダはまだ空です。"}
};
PC.meta={"はじめに.txt":{date:"09:12"},"仕事のメモ.txt":{date:"09:14"},"購入明細.txt":{date:"09:16"},"readme.txt":{date:"09:16"}};
PC.save=()=>{try{localStorage.setItem("northstar-save",JSON.stringify({fs:PC.fs,state:PC.state,meta:PC.meta}));}catch(e){}};
PC.load=()=>{try{const d=JSON.parse(localStorage.getItem("northstar-save"));if(d){PC.fs=d.fs||PC.fs;PC.state=Object.assign(PC.state,d.state||{});PC.meta=d.meta||PC.meta;}}catch(e){}PC.state.installedApps=Array.isArray(PC.state.installedApps)?PC.state.installedApps:[];PC.state.settings=Object.assign({dark:true,notifications:true,diagnostics:false,autoUpdate:true,sound:true,volume:55,wallpaper:"default",lowPower:false},PC.state.settings||{});PC.state.power=Object.assign({battery:100,charging:false,lastTick:Date.now(),warned:false,emptyNotified:false},PC.state.power||{});PC.state.power.lastTick=Date.now();PC.syncInstalledApps();PC.applySettings();};
PC.syncInstalledApps=()=>{PC.state.installedApps.forEach(id=>{const a=PC.appCatalog.find(x=>x.id===id);if(a&&!PC.apps.some(x=>x.id===id))PC.apps.push(a);});};
PC.refreshAppMenus=()=>{PC.renderIcons();$("start-menu").innerHTML='<div class="start-head">NORTHSTAR / APPS</div><div class="start-grid">'+PC.apps.map(a=>'<button class="start-entry" data-app="'+a.id+'"><span>'+a.icon+'</span>'+a.name+"</button>").join("")+'</div><div class="start-foot">ユーザー　　ローカル アカウント</div>';$("start-menu").querySelectorAll("[data-app]").forEach(b=>b.onclick=()=>{$("start-menu").classList.add("hidden");PC.openApp(b.dataset.app);});};
PC.installApp=id=>{const a=PC.appCatalog.find(x=>x.id===id);if(!a||PC.state.installedApps.includes(id))return;PC.playSound("install");PC.state.installedApps.push(id);PC.syncInstalledApps();PC.save();PC.refreshAppMenus();PC.toast("アプリ ストア",a.name+" をインストールしました。");};
PC.uninstallApp=id=>{if(!PC.state.installedApps.includes(id))return;PC.state.installedApps=PC.state.installedApps.filter(x=>x!==id);PC.apps=PC.apps.filter(x=>x.id!==id);PC.windows.filter(w=>w.id===id).forEach(PC.close);PC.save();PC.refreshAppMenus();PC.toast("アプリ ストア","アプリをアンインストールしました。");};
PC.boot=()=>{
PC.load();setTimeout(()=>{$("boot-status").textContent="ユーザー環境を読み込んでいます...";},850);
setTimeout(()=>{$("boot").classList.add("hidden");$("desktop").classList.remove("hidden");PC.renderIcons();PC.updateClock();PC.updateBattery();setInterval(PC.updateClock,1000);setInterval(PC.powerTick,15000);PC.toast("NORTHSTAR OS","ようこそ。新しいPCの準備ができました。");if(PC.state.settings.autoUpdate)setTimeout(()=>PC.toast("Northstar Update","インストール済みアプリは最新の状態です。"),5200);PC.story&&PC.story.start();},3000);
};

PC.applySettings=()=>{
 const s=PC.state.settings||{};
 document.documentElement.dataset.theme=s.dark?"dark":"light";
 document.documentElement.style.setProperty("--accent",s.dark?"#8eb6c8":"#477b91");
 const wall=document.querySelector(".desktop-wallpaper");
 if(wall){const presets={default:"radial-gradient(ellipse at 72% 24%,rgba(104,132,139,.24),transparent 38%),linear-gradient(145deg,#1b2a34,#111b25 48%,#0d151e)",dusk:"radial-gradient(ellipse at 70% 25%,#7b5b61,transparent 42%),linear-gradient(145deg,#493b4d,#1b2638 65%,#101722)",forest:"radial-gradient(ellipse at 30% 25%,#526d55,transparent 42%),linear-gradient(145deg,#243b32,#101b20)",plain:"linear-gradient(145deg,#263443,#121b26)"};wall.style.background=presets[s.wallpaper]||presets.default;}
 document.body.classList.toggle("light-mode",!s.dark);
};
PC.playSound=(kind="click")=>{
 const s=PC.state.settings||{};if(!s.sound||Number(s.volume)<=0)return;
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;PC.audioContext=PC.audioContext||new C();const ac=PC.audioContext;if(ac.state==="suspended")ac.resume();const osc=ac.createOscillator(),gain=ac.createGain();const now=ac.currentTime;const tones={click:[620,.045],open:[460,.075],notify:[740,.12],install:[880,.15],error:[180,.2]};const t=tones[kind]||tones.click;osc.type="sine";osc.frequency.setValueAtTime(t[0],now);osc.frequency.exponentialRampToValueAtTime(Math.max(70,t[0]*.72),now+t[1]);gain.gain.setValueAtTime((Number(s.volume)/100)*.055,now);gain.gain.exponentialRampToValueAtTime(.001,now+t[1]);osc.connect(gain);gain.connect(ac.destination);osc.start(now);osc.stop(now+t[1]);}catch(e){}
};
PC.updateBattery=()=>{const el=$("battery-status");if(!el)return;const p=PC.state.power;el.textContent=(p.charging?"⚡ ":"▰ ")+Math.round(p.battery)+"%";el.title=p.charging?"接続中・充電しています":"バッテリー残量";el.style.opacity=p.battery<=15?".72":"1";};
PC.powerTick=()=>{
 const p=PC.state.power,s=PC.state.settings;const now=Date.now();const mins=Math.max(0,(now-(p.lastTick||now))/60000);p.lastTick=now;
 if(p.charging)p.battery=Math.min(100,p.battery+mins*1.5);else p.battery=Math.max(0,p.battery-mins*(s.lowPower?.45:1.0));
 if(p.battery<=15&&!p.warned){p.warned=true;PC.toast("バッテリー残量が少なくなっています","電源に接続するか、低電力モードを有効にしてください。");}
 if(p.battery>20)p.warned=false;
 if(p.battery<=0){p.battery=0;if(!p.emptyNotified){p.emptyNotified=true;PC.toast("バッテリー切れ","PCは省電力状態になりました。設定から充電を開始できます。");}}else if(p.battery>2){p.emptyNotified=false;}
 PC.updateBattery();PC.save();
};

PC.updateClock=()=>{const d=new Date();$("clock-time").textContent=d.toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});$("clock-date").textContent=d.toLocaleDateString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit"});};
PC.renderIcons=()=>{$("desktop-icons").innerHTML=PC.apps.map(a=>'<button class="desk-icon" data-app="'+a.id+'"><span class="ico">'+a.icon+'</span><span>'+a.name+'</span></button>').join("")+'<button class="desk-icon" data-app="files" data-folder="デスクトップ"><span class="ico">📁</span><span>デスクトップ</span></button>';
$("desktop-icons").querySelectorAll("[data-app]").forEach(el=>{el.addEventListener("dblclick",()=>PC.openApp(el.dataset.app,el.dataset.folder));el.addEventListener("click",()=>{document.querySelectorAll(".desk-icon").forEach(x=>x.classList.remove("selected"));el.classList.add("selected");});el.addEventListener("contextmenu",e=>{e.preventDefault();PC.context(e.clientX,e.clientY,[["開く",()=>PC.openApp(el.dataset.app,el.dataset.folder)],["名前の変更",()=>PC.renameDesktop(el)],["削除",()=>PC.deleteDesktop(el)]]);});});};
PC.toast=(title,message)=>{if(PC.state.settings&&PC.state.settings.notifications===false)return;PC.playSound("notify");const el=document.createElement("div");el.className="toast";el.innerHTML="<strong>"+esc(title)+"</strong><p>"+esc(message)+"</p>";$("toast-layer").appendChild(el);setTimeout(()=>el.remove(),4800);};
PC.dialog=(title,message,buttons)=>{const layer=$("modal-layer"),shade=document.createElement("div");shade.className="dialog-shade";shade.innerHTML='<section class="dialog"><h2>'+esc(title)+'</h2><p>'+esc(message).replace(/\n/g,"<br>")+'</p><div class="dialog-actions"></div></section>';const actions=shade.querySelector(".dialog-actions");(buttons||[{label:"OK",primary:true}]).forEach((b,i)=>{const btn=document.createElement("button");btn.textContent=b.label;btn.className=b.primary?"primary":"";btn.onclick=()=>{shade.remove();if(b.action)b.action();};actions.appendChild(btn);});layer.appendChild(shade);};
PC.context=(x,y,items)=>{document.querySelector(".context-menu")?.remove();const m=document.createElement("div");m.className="context-menu";m.style.left=Math.min(x,innerWidth-175)+"px";m.style.top=Math.min(y,innerHeight-160)+"px";m.innerHTML=items.map((it,i)=>'<button data-i="'+i+'">'+esc(it[0])+"</button>").join("");m.querySelectorAll("button").forEach(b=>b.onclick=()=>{m.remove();items[+b.dataset.i][1]();});document.body.appendChild(m);setTimeout(()=>document.addEventListener("pointerdown",function close(e){if(!m.contains(e.target)){m.remove();document.removeEventListener("pointerdown",close);}}, {once:true}),0);};
PC.openApp=(id,arg)=>{PC.playSound("open");const old=PC.windows.find(w=>w.id===id&&w.el.isConnected&&(id!=="notes"||w.arg===arg));if(old){PC.focus(old);return old;}const app=PC.apps.find(a=>a.id===id)||{id,name:id,icon:"▣",title:id};const el=document.createElement("section");el.className="window";el.dataset.id=id;const index=PC.windows.length;el.style.left=Math.max(15,Math.min(innerWidth-650,90+index*28))+"px";el.style.top=Math.max(15,Math.min(innerHeight-500,55+index*22))+"px";el.style.zIndex=++PC.z;el.innerHTML='<header class="titlebar"><span class="app-symbol">'+app.icon+'</span><span class="window-title">'+esc(app.title)+'</span><div class="window-controls"><button data-act="min">—</button><button data-act="max">□</button><button class="close" data-act="close">×</button></div></header><div class="window-body"></div>';const w={id,el,app,arg,min:false,max:false,restore:null};PC.windows.push(w);$("windows").appendChild(el);PC.focus(w);el.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{if(b.dataset.act==="close")PC.close(w);if(b.dataset.act==="min"){el.style.display="none";w.min=true;PC.taskbar();}if(b.dataset.act==="max")PC.maximize(w);});el.addEventListener("pointerdown",()=>PC.focus(w));PC.drag(w);PC.taskbar();PC.renderApp(w,arg);PC.state.opened.push(id);PC.state.opened=Array.from(new Set(PC.state.opened));PC.save();PC.story&&PC.story.onOpen(id,arg);return w;};
PC.focus=w=>{PC.windows.forEach(x=>x.el.classList.remove("active"));w.el.style.zIndex=++PC.z;w.el.classList.add("active");PC.active=w;PC.taskbar();};
PC.close=w=>{if(w.cleanup)w.cleanup();w.el.remove();PC.windows=PC.windows.filter(x=>x!==w);if(PC.active===w)PC.active=PC.windows.filter(x=>x.el.isConnected).slice(-1)[0]||null;PC.taskbar();PC.story&&PC.story.onClose(w.id);};
PC.maximize=w=>{if(!w.max){w.restore={left:w.el.style.left,top:w.el.style.top,width:w.el.style.width,height:w.el.style.height};Object.assign(w.el.style,{left:"4px",top:"4px",width:"calc(100% - 8px)",height:"calc(100% - 8px)"});w.max=true;}else{Object.assign(w.el.style,w.restore);w.max=false;}};
PC.drag=w=>{const bar=w.el.querySelector(".titlebar");let start=null;bar.addEventListener("pointerdown",e=>{if(e.target.closest("button")||w.max)return;start={x:e.clientX-parseFloat(w.el.style.left),y:e.clientY-parseFloat(w.el.style.top)};bar.setPointerCapture(e.pointerId);});bar.addEventListener("pointermove",e=>{if(!start)return;w.el.style.left=Math.max(-w.el.offsetWidth+100,Math.min(innerWidth-100,e.clientX-start.x))+"px";w.el.style.top=Math.max(0,Math.min(innerHeight-75,e.clientY-start.y))+"px";});bar.addEventListener("pointerup",()=>start=null);};
PC.taskbar=()=>{$("task-items").innerHTML=PC.windows.map((w,i)=>'<button class="task-item '+(w===PC.active?"active":"")+'" data-i="'+i+'">'+w.app.icon+" "+esc(w.app.name)+"</button>").join("");$("task-items").querySelectorAll("button").forEach(b=>b.onclick=()=>{const w=PC.windows[+b.dataset.i];if(w.min){w.el.style.display="flex";w.min=false;}PC.focus(w);});};
PC.renameDesktop=el=>{const name=prompt("新しい名前",el.querySelector("span:last-child").textContent);if(name)el.querySelector("span:last-child").textContent=name;};
PC.deleteDesktop=el=>{PC.dialog("削除の確認","このショートカットをごみ箱へ移動しますか？",[{label:"キャンセル"},{label:"移動する",primary:true,action:()=>el.remove()}]);};
PC.createFile=(name,content,folder)=>{PC.fs[name]={type:"text",content:content||""};PC.meta[name]={date:PC.updateTime()};const f=PC.fs[folder||"ドキュメント"];if(f&&f.items&&!f.items.includes(name))f.items.push(name);PC.save();};
PC.updateTime=()=>new Date().toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});
PC.renderApp=(w,arg)=>{const body=w.el.querySelector(".window-body");if(w.id==="files")PC.appsRender.files(body,arg);else if(w.id==="browser")PC.appsRender.browser(body);else if(w.id==="notes")PC.appsRender.notes(body,arg);else if(w.id==="bird")PC.appsRender.bird(body);else if(w.id==="terminal")PC.appsRender.terminal(body);else if(w.id==="settings")PC.appsRender.settings(body);else if(w.id==="store")PC.appsRender.store(body);else if(w.id==="calculator")PC.appsRender.calculator(body);else if(w.id==="fortune")PC.appsRender.fortune(body);else if(w.id==="reaction")PC.appsRender.reaction(body);else if(w.id==="memory")PC.appsRender.memory(body);else if(w.id==="dice")PC.appsRender.dice(body);else if(w.id==="paint")PC.appsRender.paint(body);else if(w.id==="music")PC.appsRender.music(body);else if(w.id==="mines")PC.appsRender.mines(body);else if(w.id==="2048")PC.appsRender.game2048(body);else if(w.id==="stopwatch")PC.appsRender.stopwatch(body);};
document.addEventListener("pointerdown",e=>{if(e.target.closest("button")&&!e.target.closest(".bird-canvas"))PC.playSound("click");});
$("start-button").onclick=()=>{$("start-menu").classList.toggle("hidden");$("calendar").classList.add("hidden");PC.refreshAppMenus();};
$("start-menu").innerHTML='<div class="start-head">NORTHSTAR / APPS</div><div class="start-grid">'+PC.apps.map(a=>'<button class="start-entry" data-app="'+a.id+'"><span>'+a.icon+'</span>'+a.name+"</button>").join("")+'</div><div class="start-foot">ユーザー　　ローカル アカウント</div>';
$("start-menu").querySelectorAll("[data-app]").forEach(b=>b.onclick=()=>{$("start-menu").classList.add("hidden");PC.openApp(b.dataset.app);});
$("clock").onclick=()=>{$("calendar").classList.toggle("hidden");$("start-menu").classList.add("hidden");const d=new Date();$("calendar").innerHTML="<h3>"+d.getFullYear()+"年 "+(d.getMonth()+1)+"月</h3><div class='calendar-grid'>"+["日","月","火","水","木","金","土"].map(x=>"<span>"+x+"</span>").join("")+Array.from({length:31},(_,i)=>"<span class='"+(i+1===d.getDate()?"today":"")+"'>"+(i+1)+"</span>").join("")+"</div>";};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){document.querySelector(".context-menu")?.remove();$("start-menu").classList.add("hidden");$("calendar").classList.add("hidden");}});
PC.save();
})();