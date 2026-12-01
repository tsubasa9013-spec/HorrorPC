(function(){
"use strict";const PC=window.PC,$=PC.$,esc=PC.esc;
PC.appsRender={};
PC.appsRender.files=(root,startFolder)=>{
let current=startFolder||"デスクトップ";
const draw=()=>{const folder=PC.fs[current]||PC.fs["デスクトップ"];root.innerHTML='<div class="app-toolbar"><button class="tool-btn" data-new>＋ 新規作成</button><button class="tool-btn" data-up>↑ 上へ</button><span class="muted" style="margin-left:auto;font-size:10px">'+esc(current)+"</span></div><div class='file-layout'><aside class='file-side'>"+["デスクトップ","ドキュメント","ダウンロード","ごみ箱"].map(x=>"<div data-folder='"+x+"'>▣　"+x+"</div>").join("")+"</aside><section class='file-main'><div class='file-grid'>"+(folder.items||[]).map(n=>{const f=PC.fs[n];return f?'<div class="file-card" draggable="true" data-file="'+esc(n)+'"><i>'+(f.type==="folder"?"📁":f.type==="trash"?"🗑️":"▤")+"</i>"+esc(n)+"</div>":"";}).join("")+"</div></section></div>";
root.querySelectorAll("[data-folder]").forEach(b=>{b.onclick=()=>{current=b.dataset.folder;draw();};b.addEventListener("dragover",e=>e.preventDefault());b.addEventListener("drop",e=>{e.preventDefault();const n=e.dataTransfer.getData("text/plain");if(!n||!PC.fs[n]||n===b.dataset.folder)return;const target=PC.fs[b.dataset.folder];if(!target||!target.items)return;folder.items=folder.items.filter(x=>x!==n);if(!target.items.includes(n))target.items.push(n);current=b.dataset.folder;PC.save();draw();});});
root.querySelector("[data-up]").onclick=()=>{current="デスクトップ";draw();};
root.querySelector("[data-new]").onclick=()=>PC.dialog("新規作成","作成する項目を選んでください。",[{label:"キャンセル"},{label:"テキスト ファイル",primary:true,action:()=>{const n=prompt("ファイル名","新しいテキスト.txt");if(n){PC.createFile(n,"",current);draw();}}},{label:"フォルダー",action:()=>{const n=prompt("フォルダー名","新しいフォルダー");if(n){PC.fs[n]={type:"folder",items:[]};folder.items.push(n);PC.save();draw();}}}]);
root.querySelectorAll("[data-file]").forEach(el=>{el.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",el.dataset.file));el.ondblclick=()=>{const n=el.dataset.file,f=PC.fs[n];if(f.type==="folder"||f.type==="trash"){current=n;draw();}else PC.openApp("notes",n);};el.oncontextmenu=e=>{e.preventDefault();const n=el.dataset.file;PC.context(e.clientX,e.clientY,[["開く",()=>el.ondblclick()],["名前の変更",()=>{const nn=prompt("名前",n);if(nn&&nn!==n){PC.fs[nn]=PC.fs[n];delete PC.fs[n];folder.items=folder.items.map(x=>x===n?nn:x);PC.save();draw();}}],["コピーを作成",()=>{const nn=prompt("コピーの名前",n.replace(/(\\.[^.]+)$/," - コピー$1"));if(nn){const f=PC.fs[n];PC.fs[nn]=f.type==="text"?{type:"text",content:f.content}:{type:f.type,items:(f.items||[]).slice()};folder.items.push(nn);PC.save();draw();}}],["削除 / ごみ箱へ",()=>{if(current==="ごみ箱"){delete PC.fs[n];folder.items=folder.items.filter(x=>x!==n);}else{PC.fs["ごみ箱"].items.push(n);folder.items=folder.items.filter(x=>x!==n);}PC.save();draw();}]]);};});
};draw();
};
PC.appsRender.notes=(root,file)=>{
let name=file&&PC.fs[file]?file:null;let content=name?PC.fs[name].content:"";
root.innerHTML='<div class="app-toolbar"><button class="tool-btn" data-save>保存</button><span class="muted" style="font-size:10px">'+(name?esc(name):"無題")+"</span></div><textarea class='note-editor' spellcheck='false'></textarea>";
const ta=root.querySelector("textarea");ta.value=content;ta.addEventListener("input",()=>{if(name){PC.fs[name].content=ta.value;PC.meta[name]={date:PC.updateTime()};PC.save();}});
root.querySelector("[data-save]").onclick=()=>{if(!name){name=prompt("ファイル名","メモ.txt");if(!name)return;PC.createFile(name,ta.value);root.querySelector(".muted").textContent=name;}else{PC.fs[name].content=ta.value;PC.meta[name]={date:PC.updateTime()};PC.save();}PC.state.notesSaved++;PC.save();PC.toast("メモ帳","保存しました。");PC.story&&PC.story.onSaveNote(name,ta.value);};
};
PC.appsRender.browser=(root)=>{
root.innerHTML='<div class="browser"><div class="browser-bar"><button class="tool-btn" data-back>←</button><input aria-label="アドレスまたは検索語句" placeholder="検索または URL を入力"></div><div class="browser-content"><div class="browser-home"><div style="font-size:30px;color:#9cbac7">◎</div><h1>NORTHSTAR</h1><p class="muted">あなたのための検索エンジン</p><input data-search placeholder="ウェブを検索"></div><div data-results></div></div></div>';
const input=root.querySelector(".browser-bar input"),search=root.querySelector("[data-search]"),results=root.querySelector("[data-results]");
const go=q=>{q=(q||"").trim();if(!q)return;input.value=q;search.value=q;PC.state.searches.push(q);PC.save();results.innerHTML="";const box=document.createElement("div");box.className="browser-result";
let html="";
if(/ありがとう|3LT|ちすにきちからな/i.test(q)){html='<h3>検索結果</h3><p>「ありがとう」— キーボードの刻印を確認してください。</p><p class="muted">関連する結果は見つかりませんでした。</p>';}
else if(/northstar|north star/i.test(q)){html="<h3>NORTHSTAR — サポート</h3><p>システムは正常に動作しています。</p>";}
else if(/天気|ニュース|猫|ゲーム/.test(q)){html="<h3>検索結果</h3><p>ローカル インデックスに一致するページはありません。</p>";}
else{html="<h3>検索結果</h3><p>一致するページが見つかりませんでした。</p><p class='muted'>入力内容を確認して、もう一度検索してください。</p>";}
box.innerHTML=html;results.appendChild(box);PC.story&&PC.story.onSearch(q);};
input.addEventListener("keydown",e=>{if(e.key==="Enter")go(input.value);});search.addEventListener("keydown",e=>{if(e.key==="Enter")go(search.value);});root.querySelector("[data-back]").onclick=()=>{input.value="";search.value="";results.innerHTML="";};
};
PC.appsRender.terminal=(root)=>{
root.innerHTML='<div class="terminal"><div>NORTHSTAR OS [Version 4.17.204]</div><div>(c) Northstar Computing. All rights reserved.</div><br><div data-log>Type "help" for available commands.</div><div>NS:\\Users\\Guest&gt; <input aria-label="コマンド" autocomplete="off"></div></div>';
const input=root.querySelector("input"),log=root.querySelector("[data-log]");
input.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const cmd=input.value.trim();input.value="";let out="";if(cmd==="help")out="help  about  dir  whoami  date  cls";else if(cmd==="about")out="Northstar OS 4.17 / Kernel: NSK-4 / User: Guest";else if(cmd==="dir")out=Object.keys(PC.fs).join("    ");else if(cmd==="whoami")out="Guest";else if(cmd==="date")out=new Date().toString();else if(cmd==="cls")log.textContent="";else if(cmd)out="'"+cmd+"' は認識されていないコマンドです。";log.textContent+="\nNS> "+cmd+"\n"+out;root.scrollTop=root.scrollHeight;});
};
PC.appsRender.settings=(root)=>{
root.innerHTML='<div class="app-pad"><h2 style="font-weight:400">設定</h2><p class="muted">NORTHSTAR OS の環境設定</p>'+[["外観","ダーク モード"],["通知","システム通知"],["プライバシー","診断データ"],["システム","自動更新"]].map((x,i)=>'<div class="settings-row"><span><b>'+x[0]+"</b><br><small class='muted'>"+x[1]+"</small></span><button class='switch "+(i===1?"on":"")+"' data-switch></button></div>").join("")+'<p class="muted" style="margin-top:24px;font-size:10px">デバイス名: NORTHSTAR-PC<br>OS バージョン: 4.17.204</p></div>';
root.querySelectorAll("[data-switch]").forEach(b=>b.onclick=()=>b.classList.toggle("on"));
};
PC.appsRender.bird=(root)=>{
root.innerHTML='<div class="bird-wrap"><div class="bird-hud"><b>BIRD HOP</b><span>BEST <strong data-best>0</strong>　 SCORE <strong data-score>0</strong></span></div><canvas class="bird-canvas" width="720" height="420"></canvas><div class="bird-help">クリック / タップ / Space で鳥が浮上します。土管の間を通り抜けよう。</div></div>';
const canvas=root.querySelector("canvas"),ctx=canvas.getContext("2d"),scoreEl=root.querySelector("[data-score]"),bestEl=root.querySelector("[data-best]");
let bird={x:155,y:190,v:0},pipes=[],score=0,playing=false,dead=false,frame=0;bestEl.textContent=PC.state.birdBest;
const reset=()=>{bird={x:155,y:190,v:0};pipes=[];score=0;frame=0;dead=false;playing=true;PC.state.flags.birdRoundEnded=false;scoreEl.textContent="0";};
const flap=()=>{if(!playing||dead){reset();return;}bird.v=-5.5;};
canvas.addEventListener("pointerdown",flap);document.addEventListener("keydown",function key(e){if(e.code==="Space"&&root.isConnected){e.preventDefault();flap();}});
function draw(){if(!root.isConnected)return;const w=720,h=420;ctx.clearRect(0,0,w,h);ctx.fillStyle="#b7c9c4";ctx.fillRect(0,0,w,h);ctx.fillStyle="#dce0cf";for(let i=0;i<12;i++){ctx.fillRect((i*91-frame*.4)%800,60+(i%4)*25,45,2);}
if(playing&&!dead){frame++;bird.v+=.27;bird.y+=bird.v;if(frame%105===1)pipes.push({x:740,gap:125+Math.random()*115});pipes.forEach(p=>p.x-=2.5);pipes=pipes.filter(p=>p.x>-70);pipes.forEach(p=>{if(!p.passed&&p.x<bird.x){p.passed=true;score++;scoreEl.textContent=score;}if(bird.x+13>p.x&&bird.x-13<p.x+54&&(bird.y-11<p.gap||bird.y+11>p.gap+130))dead=true;});if(bird.y<0||bird.y>h-25)dead=true;}
ctx.fillStyle="#667e72";pipes.forEach(p=>{ctx.fillRect(p.x,0,54,p.gap);ctx.fillRect(p.x,p.gap+130,54,h-p.gap-130);ctx.fillStyle="#526b60";ctx.fillRect(p.x-5,p.gap-18,64,18);ctx.fillRect(p.x-5,p.gap+130,64,18);ctx.fillStyle="#667e72";});
ctx.fillStyle="#e6b64f";ctx.beginPath();ctx.ellipse(bird.x,bird.y,15,11,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#f5eee0";ctx.beginPath();ctx.arc(bird.x+6,bird.y-4,4,0,7);ctx.fill();ctx.fillStyle="#29343a";ctx.beginPath();ctx.arc(bird.x+7,bird.y-4,1.7,0,7);ctx.fill();ctx.fillStyle="#bd7449";ctx.fillRect(bird.x+12,bird.y,9,4);
ctx.fillStyle="#6e8069";ctx.fillRect(0,h-24,w,24);
if(!playing||dead){ctx.fillStyle="#17252bcc";ctx.fillRect(140,150,440,105);ctx.fillStyle="#f4f0df";ctx.textAlign="center";ctx.font="22px sans-serif";ctx.fillText(dead?"GAME OVER":"BIRD HOP",360,190);ctx.font="13px sans-serif";ctx.fillText(dead?"クリックしてもう一度":"クリックしてスタート",360,222);}
if(dead&&!PC.state.flags.birdRoundEnded){PC.state.flags.birdRoundEnded=true;PC.story&&PC.story.onBirdScore(score);}if(dead&&PC.state.birdBest<score){PC.state.birdBest=score;bestEl.textContent=score;PC.save();PC.story&&PC.story.onBirdScore(score);}
if(!playing&&!dead){}requestAnimationFrame(draw);}
playing=false;draw();PC.state.birdPlayed=true;PC.save();PC.story&&PC.story.onBirdStart();
};

PC.appsRender.store=(root)=>{
const draw=()=>{
const installed=PC.state.installedApps||[];
root.innerHTML='<div class="app-pad"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div><div style="font-size:20px">▣ Northstar Store</div><div class="muted" style="font-size:11px;margin-top:4px">アプリを追加して、このPCをもっと楽しもう。</div></div><span style="font-size:10px;color:#9db8c5">LOCAL STORE</span></div><h3 style="font-size:13px;font-weight:500;margin:22px 0 10px">おすすめアプリ</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px">'+PC.appCatalog.map(x=>'<article style="padding:13px;background:#ffffff09;border:1px solid #ffffff18;border-radius:7px;min-height:122px"><div style="font-size:23px">'+x.icon+'</div><b style="font-size:12px">'+esc(x.name)+'</b><div class="muted" style="font-size:10px;margin:5px 0 10px">'+esc(x.desc)+'</div><button class="tool-btn" data-install="'+x.id+'" style="width:100%">'+(installed.includes(x.id)?"インストール済み":"インストール")+'</button></article>').join("")+'</div><h3 style="font-size:13px;font-weight:500;margin:22px 0 10px">インストール済み</h3><div style="display:flex;flex-wrap:wrap;gap:7px">'+(installed.length?installed.map(id=>{const x=PC.appCatalog.find(z=>z.id===id);return x?'<span style="padding:7px 9px;background:#ffffff0a;border:1px solid #ffffff18;border-radius:5px;font-size:11px">'+x.icon+' '+esc(x.name)+' <button class="tool-btn" data-remove="'+id+'" style="margin-left:8px;padding:3px 6px">削除</button></span>':"";}).join(""):'<span class="muted" style="font-size:11px">まだアプリはありません。</span>')+'</div><p class="muted" style="font-size:10px;margin-top:18px">すべてNorthstar内で動作するアプリです。実際のPCには何もインストールされません。</p></div>';
root.querySelectorAll("[data-install]").forEach(b=>b.onclick=()=>{if(!installed.includes(b.dataset.install))PC.installApp(b.dataset.install);draw();});
root.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>PC.dialog("アンインストール","このアプリを削除しますか？",[{label:"キャンセル"},{label:"削除する",primary:true,action:()=>{PC.uninstallApp(b.dataset.remove);draw();}}]));
};draw();
};
PC.appsRender.calculator=(root)=>{
root.innerHTML='<div class="app-pad" style="max-width:340px;margin:auto"><h2 style="font-weight:400">電卓+</h2><input data-display value="0" readonly style="width:100%;padding:14px;background:#0c151e;color:#e8edf0;border:1px solid #52616b;border-radius:5px;text-align:right;font-size:25px;margin:8px 0 12px"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">'+["7","8","9","÷","4","5","6","×","1","2","3","−","C","0",".","+","="].map(x=>'<button class="tool-btn" data-key="'+x+'" style="padding:14px 4px;font-size:15px">'+x+'</button>').join("")+'</div><p class="muted" style="font-size:10px">基本的な四則演算に対応</p></div>';
const d=root.querySelector("[data-display]");let first=null,op=null,reset=false;
root.querySelectorAll("[data-key]").forEach(b=>b.onclick=()=>{const k=b.dataset.key;if(k==="C"){d.value="0";first=null;op=null;reset=false;return;}if(["+","−","×","÷"].includes(k)){first=Number(d.value);op=k;reset=true;return;}if(k==="="){if(first!==null&&op){const n=Number(d.value);const v=op==="+"?first+n:op==="−"?first-n:op==="×"?first*n:n===0?NaN:first/n;d.value=Number.isFinite(v)?String(Number(v.toFixed(8))):"エラー";first=null;op=null;reset=true;}return;}if(k==="."){if(reset){d.value="0.";reset=false;}else if(!d.value.includes("."))d.value+=".";return;}if(reset||d.value==="0"||d.value==="エラー"){d.value=k;reset=false;}else if(d.value.length<14)d.value+=k;});
};
PC.appsRender.fortune=(root)=>{
const fortunes=[["大吉","今日は新しいことを始めるのに良い日。"],["中吉","焦らず進めれば、思わぬ発見がありそう。"],["小吉","小さな成功を大切に。"],["吉","いつも通りが幸運の近道。"],["末吉","後半に流れが変わるかも。"],["凶","今日は慎重に。休憩も忘れずに。"]];
root.innerHTML='<div class="app-pad" style="text-align:center;padding-top:35px"><div style="font-size:38px">✦</div><h2 style="font-weight:400">今日の運勢</h2><p class="muted">ボタンを押して占ってみよう。</p><div data-result style="margin:28px auto;min-height:95px;max-width:360px;padding:20px;background:#ffffff0a;border:1px solid #ffffff18;border-radius:8px"><span class="muted">まだ占っていません</span></div><button class="tool-btn" data-draw style="padding:11px 28px">占う</button></div>';
root.querySelector("[data-draw]").onclick=()=>{const f=fortunes[Math.floor(Math.random()*fortunes.length)];root.querySelector("[data-result]").innerHTML='<div style="font-size:27px;color:#c2d9e2">'+f[0]+'</div><p style="font-size:12px">'+f[1]+'</p>';};
};
PC.appsRender.dice=(root)=>{
root.innerHTML='<div class="app-pad" style="text-align:center;padding-top:35px"><h2 style="font-weight:400">ダイスラボ</h2><p class="muted">サイコロを振ろう。</p><div data-die style="font-size:100px;margin:25px">⚄</div><div data-number style="font-size:14px">結果待ち</div><button class="tool-btn" data-roll style="margin-top:20px;padding:10px 30px">振る！</button><div style="margin-top:18px"><button class="tool-btn" data-count="1">1個</button> <button class="tool-btn" data-count="2">2個</button> <button class="tool-btn" data-count="3">3個</button></div></div>';
let count=1;root.querySelectorAll("[data-count]").forEach(b=>b.onclick=()=>{count=Number(b.dataset.count);root.querySelectorAll("[data-count]").forEach(x=>x.style.background=x===b?"#526b78":"");});
root.querySelector("[data-roll]").onclick=()=>{const vals=Array.from({length:count},()=>1+Math.floor(Math.random()*6));root.querySelector("[data-die]").textContent=vals.map(v=>["","⚀","⚁","⚂","⚃","⚄","⚅"][v]).join(" ");root.querySelector("[data-number]").textContent=vals.join(" + ")+" = "+vals.reduce((x,y)=>x+y,0);};
};
PC.appsRender.reaction=(root)=>{
root.innerHTML='<div class="app-pad" style="text-align:center;padding-top:35px"><h2 style="font-weight:400">反射神経テスト</h2><p class="muted">開始を押し、画面が緑になったらすぐ押そう。</p><button data-hit style="width:min(360px,100%);height:190px;border:1px solid #718995;border-radius:9px;background:#34434b;font-size:16px">開始</button><p data-result class="muted">フライングに注意！</p></div>';
const b=root.querySelector("[data-hit]"),out=root.querySelector("[data-result]");let mode="idle",timer=0,start=0;
b.onclick=()=>{if(mode==="wait"){clearTimeout(timer);mode="idle";b.style.background="#34434b";b.textContent="開始";out.textContent="フライング！ もう一度挑戦。";return;}if(mode==="ready"){const ms=Math.round(performance.now()-start);mode="idle";b.style.background="#34434b";b.textContent="開始";out.textContent="反応時間："+ms+" ms";return;}mode="wait";b.style.background="#8a574d";b.textContent="待って…";out.textContent="合図が出るまで押さないで！";timer=setTimeout(()=>{if(mode!=="wait")return;mode="ready";start=performance.now();b.style.background="#477e65";b.textContent="今！";out.textContent="";},1000+Math.random()*2500);};
};
PC.appsRender.memory=(root)=>{
const symbols=["◆","●","▲","★","♥","☀"];let cards=[],opened=[],matched=[],locked=false,moves=0;
const start=()=>{cards=[...symbols,...symbols].sort(()=>Math.random()-.5);opened=[];matched=[];locked=false;moves=0;draw();};
const draw=()=>{root.innerHTML='<div class="app-pad"><div style="display:flex;justify-content:space-between;align-items:center"><div><h2 style="font-weight:400;margin:0">記憶力カード</h2><p class="muted" style="font-size:11px">同じマークを2枚見つけよう。</p></div><span data-moves>手数 '+moves+'</span></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:440px;margin:18px auto">'+cards.map((v,i)=>'<button data-card="'+i+'" style="aspect-ratio:1;border:1px solid #718995;border-radius:7px;background:'+(matched.includes(i)?"#314d43":"#263744")+';font-size:25px">'+(matched.includes(i)||opened.includes(i)?v:"？")+'</button>').join("")+'</div><div style="text-align:center"><button class="tool-btn" data-restart>最初から</button><p data-status class="muted" style="font-size:11px"></p></div></div>';
root.querySelectorAll("[data-card]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.card);if(locked||opened.includes(i)||matched.includes(i))return;opened.push(i);if(opened.length===2){moves++;if(cards[opened[0]]===cards[opened[1]]){matched.push(...opened);opened=[];if(matched.length===cards.length)root.querySelector("[data-status]").textContent="クリア！ "+moves+"手で完成。";}else{locked=true;setTimeout(()=>{opened=[];locked=false;draw();},750);}}draw();});
root.querySelector("[data-restart]").onclick=start;
};start();
};

})();