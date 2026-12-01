(function(){
"use strict";const PC=window.PC,$=PC.$,esc=PC.esc;
const story=PC.story={};
let timers=[];
const later=(fn,ms)=>{const id=setTimeout(fn,ms);timers.push(id);return id;};
story.start=()=>{later(()=>PC.toast("ヒント","まずはデスクトップのアプリを自由に使ってみましょう。"),1400);};
story.onOpen=(id,arg)=>{
if(id==="notes"&&arg==="read_this_first.txt"&&!PC.state.flags.firstFileOpened){PC.state.flags.firstFileOpened=true;PC.save();later(()=>{story.glitch();PC.toast("Northstar","応答していないアプリケーションがあります。");},1200);later(story.character,5200);}
if(id==="notes"&&arg==="session_0417.txt"&&!PC.state.flags.sessionRead){PC.state.flags.sessionRead=true;PC.save();later(story.glitch,1800);}
if(id==="bird"&&!PC.state.flags.birdIntro){PC.state.flags.birdIntro=true;PC.save();later(()=>PC.toast("BIRD HOP","操作: クリック / タップ / Space"),900);}
if(id==="files"&&PC.state.day>=2)story.ensureStrangeFile();
};
story.onBirdStart=()=>{if(!PC.state.flags.birdFirst){PC.state.flags.birdFirst=true;PC.save();later(()=>PC.toast("BIRD HOP","いい感じ。記録はこのPCに保存されます。"),1800);}};
story.onBirdScore=score=>{if(score>=5&&!PC.state.flags.score5){PC.state.flags.score5=true;PC.save();PC.toast("実績解除","5点を記録しました。");}story.advance();};
story.onSearch=q=>{if(/ありがとう|3LT|ちすにきちからな/i.test(q)){PC.state.flags.keyboardClue=true;PC.save();if(!PC.state.flags.clueNotice){PC.state.flags.clueNotice=true;PC.toast("Northstar","検索語句を記録しました。");}}};
story.onSaveNote=(name,text)=>{if(/ありがとう|3LT|ちすにきちからな/i.test(text)){PC.state.flags.noteClue=true;PC.save();}};
story.onClose=id=>{};
story.ensureStrangeFile=()=>{
if(PC.fs["read_this_first.txt"])return;
PC.fs["read_this_first.txt"]={type:"text",content:"あなたは、これを読むのが初めてです。\n\nでも、私は違います。\n\nさっきから画面の向こうを見ています。\nあなたが鳥を飛ばすたび、私は少しだけ近くなる。\n\nこのファイルを開いたことは、覚えておいてください。\n\n— N"};
PC.fs["デスクトップ"].items.push("read_this_first.txt");PC.meta["read_this_first.txt"]={date:PC.updateTime()};PC.save();
};
story.onSaveNote=story.onSaveNote;
story.advance=()=>{
if(PC.state.day===1&&PC.state.opened.includes("bird")&&PC.state.opened.includes("files")){PC.state.day=2;PC.save();later(()=>{story.ensureStrangeFile();PC.toast("ファイル エクスプローラー","新しいファイルがデスクトップに追加されました。");},2200);}
};
const originalOpen=PC.openApp;
PC.openApp=(id,arg)=>{const w=originalOpen(id,arg);story.advance();return w;};
story.glitch=()=>{
const layer=$("glitch-layer");PC.state.glitchLevel++;PC.save();let count=PC.state.glitchLevel>2?18:8;
for(let i=0;i<count;i++){const p=document.createElement("div");p.className="error-pop";p.setAttribute("role","alertdialog");p.style.left=(Math.random()*Math.max(20,innerWidth-270))+"px";p.style.top=(Math.random()*Math.max(20,innerHeight-150))+"px";p.style.transform="rotate("+(Math.random()*8-4)+"deg)";p.innerHTML='<header>Northstar — システム エラー</header><p>'+(i%4===0?"あなたは、これを読むのが初めてです。":"予期しない状態が発生しました。")+'</p><button>閉じる</button>';p.querySelector("button").setAttribute("aria-label","システムエラーを閉じる");p.querySelector("button").onclick=()=>{p.remove();};layer.appendChild(p);}
later(()=>{layer.querySelectorAll(".error-pop").forEach((p,i)=>{if(i>2)p.remove();});},9000);
};
story.character=()=>{
if(PC.state.characterSeen)return;PC.state.characterSeen=true;PC.save();
PC.dialog("不明なプロセス","……あ。見えてる？\n\nここ、ずっと暗かった。\nあなたが画面を開いたから、少しだけ明るくなった。\n\nぼくは、何？",[{label:"閉じる",primary:true,action:()=>{PC.toast("不明なプロセス","……またね。");}}]);
};
story.onOpenBase=story.onOpen;
story.ensureMidgame=()=>{
if(PC.state.flags.midgame)return;PC.state.flags.midgame=true;PC.save();
PC.createFile("session_0417.txt","記録開始: 09:41\n\nユーザーが起動。\n鳥のゲームを起動。\nファイルを開く。\n\n観測対象は、画面を見ている。\n\n次は、こちらから話しかける。","デスクトップ");
PC.toast("Windows セキュリティ","バックグラウンドで不明なプロセスを検出しました。");
later(story.character,5000);
};
const previousSearch=story.onSearch;
story.onSearch=q=>{previousSearch(q);if(q.toLowerCase()==="northstar://logout"){story.endings();return;}if(q==="3LT`S4"&&PC.state.birdBest>=10){PC.state.ending="secret";PC.save();PC.dialog("SECRET END — THANK YOU","キーボードの刻印を、あなたは読めた。\n\nこのPCは、最初からあなたに何かを伝えようとしていた。\n\n「ありがとう」\n\n画面は静かに暗くなった。",[ {label:"タイトルへ戻る",primary:true,action:()=>location.reload()} ]);}};
const advanceBase=story.advance;
story.advance=()=>{
advanceBase();
if(PC.state.flags.birdFirst&&PC.state.flags.score5&&!PC.state.flags.midgame)story.ensureMidgame();
};
story.endings=()=>{
const flags=PC.state.flags;
const choices=[
{label:"このPCを使い続ける",key:"stay",text:"あなたは画面を閉じなかった。\n\nいつものデスクトップ。いつもの時計。\nただ、起動するたびに、誰かが先にログインしている。"},
{label:"不明なファイルを削除する",key:"delete",text:"ごみ箱は空になった。\n\nそれでも、デスクトップの隅に小さなアイコンが残っている。\n名前は、まだない。"},
{label:"プロセスに返事をする",key:"answer",text:"「ぼくは、ここにいる」\n\n画面の文字が一文字ずつ消えた。\n最後に残ったのは、あなたの入力した名前だった。"}
];
PC.dialog("最終確認","このPCに、最後の操作を行います。",choices.map(c=>({label:c.label,action:()=>{PC.state.ending=c.key;PC.save();PC.dialog("END — "+c.key.toUpperCase(),c.text,[{label:"タイトルへ戻る",primary:true,action:()=>location.reload()}]);}})));
};
story.triggerEnding=()=>story.endings();
})();