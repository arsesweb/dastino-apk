/* دستینو آفلاین — منطق بازی + رابط کاربری */
(function(){
"use strict";
var SUITS=["S","H","D","C"];
var SYM={S:"♠",H:"♥",D:"♦",C:"♣"};
var FA={S:"پیک",H:"دل",D:"خشت",C:"گشنیز"};
var RED={H:1,D:1};
var EMOJI=["😡","😋","🤩","😬","🤗","😂","😐","😎","🥳","😞","😲","😴","🤔","🙃","😒","🤨"];
var TAUNTS=["وقتی با رابطه حاکم میشی :))","یه دست میگرفتید حالا :))","تک دل منو بریدی!","دست بالا دست زیاده.","دست و جیغ و هورا."];
var COACH=["به میز حکم خوش اومدی! تو و یارت (روبه‌رو) با هم‌تیمی هستید. اول به ۷ برد برسید!","کارت‌های روشن رو لمس کن تا بازی کنی. باید از همون خالی که اومده بازی کنی!","اگه یارت داره می‌بره، کارت بالا هدر نده. موفق باشی قهرمان! 🏆"];
var LEAGUES=[[0,"چوبی"],[100,"برنزی"],[200,"نقره‌ای"],[500,"طلایی"],[1000,"کریستال"],[1700,"حاکمان"],[2400,"اساطیر"]];
/* سیستم لیگ: مدال، جایزه نقدی ارتقا (یک‌بار) و ضریب سکه هر لیگ */
var LEAGUE_META=[
  {icon:"🪵",reward:0,mult:1},
  {icon:"🥉",reward:200,mult:1},
  {icon:"🥈",reward:500,mult:1.1},
  {icon:"🥇",reward:1200,mult:1.25},
  {icon:"💎",reward:2500,mult:1.5},
  {icon:"👑",reward:5000,mult:1.75},
  {icon:"🐉",reward:10000,mult:2}
];
function leagueMeta(i){return LEAGUE_META[Math.max(0,Math.min(LEAGUE_META.length-1,i))];}
var BOT_F=["سمیرا","هوریه","مهسا","سارا","نگار","رها","الناز","نیلوفر","آرزو","تکتم","شیما","نگین"];
var BOT_M=["سپهر","نیما","امید","کیان","محی","امیر","پارسا","بردیا","شایان","فهیم","کوروش","آرمان"];
var BOTNAMES=BOT_F.concat(BOT_M);
var AV_F=["src/img/av2.jpg","src/img/av3.jpg"];
var AV_M=["src/img/av1.jpg","src/img/av9.svg"];
var AV_N=["src/img/av4.svg","src/img/av5.svg","src/img/av6.svg","src/img/av7.svg","src/img/av8.svg"];
var BOTAV=AV_M.concat(AV_F,AV_N);
function botGender(name){return BOT_F.indexOf(name)>=0?"f":"m";}
function botAvatar(g){ /* آواتار هم‌جنس با اسم؛ گاهی خنثی */
  if(Math.random()<0.62){var p=g==="f"?AV_F:AV_M;return p[(Math.random()*p.length)|0];}
  return AV_N[(Math.random()*AV_N.length)|0];
}
var AVATARS=[
  {id:"src/img/av1.jpg",n:"قهرمان",p:0},
  {id:"src/img/av4.svg",n:"روباه",p:0},
  {id:"src/img/av2.jpg",n:"جادوگر",p:1000},
  {id:"src/img/av3.jpg",n:"بانو",p:1000},
  {id:"src/img/av5.svg",n:"شاهین",p:1500},
  {id:"src/img/av6.svg",n:"شیر",p:2500},
  {id:"src/img/av7.svg",n:"کهکشانی",p:3000},
  {id:"src/img/av8.svg",n:"ربات نئونی",p:4000},
  {id:"src/img/av9.svg",n:"دزد دریایی",p:5000}
];
function avName(id){ for(var i=0;i<AVATARS.length;i++) if(AVATARS[i].id===id) return AVATARS[i].n; return "بازیکن"; }
var FOOT=["♠ هر دست، یک سرنوشت تازه است","👑 حاکم شجاع، حکم طلایی می‌گذارد","♥ دل را نگه دار، برای روز مبادا","🔥 کوت کن و افسانه شو","🧠 باهوش بازی کن، نه با شانس","🏆 قهرمانان لیگ اساطیر می‌شوند","💰 سکه جمع کن، میزهای بزرگ‌تر باز کن","🃏 آس حکم، تاج میز است"];
/* پیام‌های چرخشی بالای منو: تبلیغاتی و باحال */
/* نسخه واقعی بازی — تنها منبع حقیقت؛ صفحه لودینگ از همین رندر می‌شود (با هر انتشار فقط همین را عوض کن) */
var GAME_VER="3.0";
function $(id){return document.getElementById(id);}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
function faNum(n){var d="۰۱۲۳۴۵۶۷۸۹",s=String(n),o="";for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);o+=(c>=48&&c<=57)?d[c-48]:s[i];}return o;}
function rankS(r){return r===14?"A":r===13?"K":r===12?"Q":r===11?"J":String(r);}
function rankFa(r){return r===14?"آس":r===13?"شاه":r===12?"بی‌بی":r===11?"سرباز":String(r);}

/* ---------- store (kv + fallback) ---------- */
var DB={data:null};
DB.def=function(){return {coins:3000,trophies:20,name:"بازیکن",avatar:"src/img/av1.jpg",email:"",wins:0,loses:0,kots:0,games:0,level:1,xp:0,lix:0,streak:0,firstWin:"",daily:"",tut:0,sound:true,soundUi:true,soundGame:true,music:true,speed:"normal",font:"vazir",cardSize:"mid",fan:"fan",fly:"soft",musicOn30:true,owned:{av:["src/img/av1.jpg","src/img/av4.svg"],back:["blue"],table:["wood"]},back:"blue",table:"wood",fee7:true,diff:"medium",regged:0};}
DB.load=async function(){
  var d=null;
  try{
    var k=(typeof root!=="undefined"&&root.kv)?root.kv:((typeof kv!=="undefined")?kv:null);
    if(k){ d=await k.profile.get("hakemsho"); }
  }catch(e){}
  if(!d){ try{ var s=localStorage.getItem("hakemsho"); if(s) d=JSON.parse(s); }catch(e){} }
  this.data=Object.assign(this.def(),d||{});
  return this.data;
};
DB.save=async function(){
  try{
    var k=(typeof root!=="undefined"&&root.kv)?root.kv:((typeof kv!=="undefined")?kv:null);
    if(k){ await k.profile.set("hakemsho",this.data); return; }
  }catch(e){}
  try{ localStorage.setItem("hakemsho",JSON.stringify(this.data)); }catch(e){}
};

/* ---------- audio ---------- */
var AC=null;
function tone(f,t,type,vol,delay,cat){ if(!DB.data||!DB.data.sound) return; if(cat==="ui"&&!DB.data.soundUi)return; if(cat==="game"&&!DB.data.soundGame)return; try{
  AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  try{if(AC.state==="suspended")AC.resume();}catch(e){}
  var t0=AC.currentTime+(delay||0), o=AC.createOscillator(), g=AC.createGain();
  o.type=type||"sine"; o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t0);
  g.gain.linearRampToValueAtTime(vol||0.05,t0+0.03); /* حمله نرم — صدای ملایم */
  g.gain.exponentialRampToValueAtTime(0.0001,t0+(t||0.12));
  o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0+(t||0.12)+0.05);
}catch(e){} }
function paperSwish(vol,delay){ /* صدای واقعی کاغذ: خش‌خش نرم پهن‌باند با حمله تند و decay کوتاه */
  if(!DB.data||!DB.data.sound||!DB.data.soundGame) return; try{
  AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  try{if(AC.state==="suspended")AC.resume();}catch(e){}
  var t0=AC.currentTime+(delay||0);
  var dur=0.16, len=Math.max(1,Math.floor(AC.sampleRate*dur));
  var buf=AC.createBuffer(1,len,AC.sampleRate);
  var d=buf.getChannelData(0);
  for(var i=0;i<len;i++){ var p=i/len; d[i]=(Math.random()*2-1)*Math.pow(Math.sin(Math.PI*Math.min(1,p*1.15)),1.5); }
  var src=AC.createBufferSource(); src.buffer=buf;
  var bp=AC.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=3400; bp.Q.value=0.45;
  var hp=AC.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=900;
  var g=AC.createGain();
  g.gain.setValueAtTime(0.0001,t0);
  g.gain.linearRampToValueAtTime(vol||0.11,t0+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(AC.destination); src.start(t0);
}catch(e){} }
function noiseSnap(vol,delay){ /* شِرق واقعی کارت: نویز فیلترشده + ضربه بم */
  if(!DB.data||!DB.data.sound||!DB.data.soundGame) return; try{
  AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  try{if(AC.state==="suspended")AC.resume();}catch(e){}
  var t0=AC.currentTime+(delay||0);
  var len=Math.max(1,Math.floor(AC.sampleRate*0.09));
  var buf=AC.createBuffer(1,len,AC.sampleRate);
  var d=buf.getChannelData(0);
  for(var i=0;i<len;i++){ d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4); }
  var src=AC.createBufferSource(); src.buffer=buf;
  var f=AC.createBiquadFilter(); f.type="bandpass"; f.frequency.value=2600; f.Q.value=0.7;
  var g=AC.createGain();
  g.gain.setValueAtTime(vol||0.2,t0);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+0.1);
  src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t0);
  tone(150,0.06,"sine",0.07,delay||0,"game");
}catch(e){} }
var SFX={
  /* اگر فایل صوتی حاکم‌شو در src/audio/<name>.mp3 باشد همان پخش می‌شود، وگرنه سنتز داخلی (فانتزی و ملایم) */
  click:function(){af("click","ui",function(){tone(740,0.07,"sine",0.028,0,"ui");tone(1108,0.09,"sine",0.018,0.05,"ui");});},
  press:function(){af("click","ui",function(){tone(520,0.08,"sine",0.028,0,"ui");tone(780,0.1,"sine",0.02,0.05,"ui");});},
  deal:function(){af("deal","game",function(){paperSwish(0.11,0);},"wav");},
  play:function(){af("play","game",function(){tone(440,0.09,"triangle",0.045,0,"game");tone(660,0.12,"sine",0.03,0.04,"game");tone(880,0.14,"sine",0.018,0.08,"game");},"wav");},
  snap:function(d){af("snap","game",function(){noiseSnap(0.2,d||0);},"wav");},
  ace:function(){af("ace","game",function(){noiseSnap(0.07,0);tone(220,0.12,"sine",0.02,0.02,"game");},"wav");},
  collect:function(){af("collect","game",function(){noiseSnap(0.09,0);tone(150,0.2,"sine",0.025,0.05,"game");},"wav");},
  shuffle:function(){af("shuffle","game",function(){for(var i=0;i<6;i++)(function(k){setTimeout(function(){noiseSnap(0.1,0);},k*95);})(i);},"wav");},
  select:function(){af("select","ui",function(){var n=[784,988,1175];for(var i=0;i<n.length;i++)tone(n[i],0.1,"sine",0.022,i*0.05,"ui");});},
  trump:function(){af("trump","game",function(){var n=[392,494,587];for(var i=0;i<n.length;i++)tone(n[i],0.22,"triangle",0.035,i*0.09,"game");});},
  trumpHit:function(){af("trumphit","game",function(){tone(130,0.5,"sine",0.085,0,"game");tone(65,0.6,"sine",0.07,0.03,"game");tone(880,0.2,"sine",0.02,0.05,"game");tone(1318,0.35,"sine",0.018,0.15,"game");});},
  win:function(){af("win","game",function(){var n=[523,587,659,784,880,1046];for(var i=0;i<n.length;i++)tone(n[i],0.18,"sine",0.045,i*0.1,"game");});},
  fanfare:function(){af("fanfare","game",function(){var n=[523,659,784,1046,784,880,1046,1318];for(var i=0;i<n.length;i++)tone(n[i],0.2,"sine",0.045,i*0.12,"game");tone(1568,0.6,"sine",0.03,n.length*0.12,"game");tone(2093,0.6,"sine",0.02,n.length*0.12+0.05,"game");});},
  lose:function(){af("lose","game",function(){var n=[330,311,294,262];for(var i=0;i<n.length;i++)tone(n[i],0.25,"sine",0.028,i*0.2,"game");});},
  coin:function(){af("coin","ui",function(){tone(1318,0.09,"sine",0.03,0,"ui");tone(1760,0.14,"sine",0.025,0.07,"ui");tone(2093,0.18,"sine",0.018,0.14,"ui");});},
  turn:function(){}, /* حذف شد: دیگر صدای نوتیف «نوبت شماست» نداریم */
  trickWin:function(){af("trickwin","game",function(){tone(523.25,0.5,"sine",0.02,0,"game");tone(783.99,0.7,"sine",0.016,0.14,"game");},"wav");}, /* پر بردن: لالایی ملایم دو‌نُتی، آرامش‌بخش */
  champWin:function(){af("champwin","game",function(){var n=[523.25,659.25,783.99,1046.5];for(var i=0;i<n.length;i++)tone(n[i],0.22,"triangle",0.035,i*0.1,"game");tone(1318.5,0.5,"sine",0.028,n.length*0.1,"game");tone(1568,0.4,"sine",0.014,n.length*0.1+0.06,"game");},"wav");}, /* برد دست: پیروزی کوتاه و شاد (~۱.۵ ثانیه) */
  trumpCut:function(){af("trumpcut","game",function(){tone(120,0.4,"sine",0.09,0,"game");tone(660,0.15,"triangle",0.03,0.03,"game");tone(880,0.22,"sine",0.025,0.1,"game");tone(1175,0.3,"sine",0.02,0.18,"game");});},
  kot:function(){af("kot","game",function(){var n=[523,587,659,784,880,1046,1175];for(var i=0;i<n.length;i++)tone(n[i],0.16,"sine",0.045,i*0.11,"game");});}
};
/* پخش‌کننده فایل صوتی: src/audio/<n>.mp3 اگر باشد همان، وگرنه fb (سنتز). نام‌های حاکم‌شو: click deal play snap select trump trumphit win fanfare lose coin turn trumpcut kot shuffle box trophy choosehokm timer collect wheel */
var AUDC={};
function af(n,cat,fb,ext){
  if(!DB.data||!DB.data.sound) return;
  if(cat==="ui"&&!DB.data.soundUi) return;
  if(cat==="game"&&!DB.data.soundGame) return;
  var el=AUDC[n];
  if(el===undefined){
    el=null;
    try{ var a=new Audio("src/audio/"+n+"."+(ext||"mp3")); a.preload="auto"; a.volume=(cat==="ui"?0.7:0.9); el=a; }catch(e){ el=false; }
    AUDC[n]=el;
  }
  if(el){
    try{
      el.currentTime=0;
      var p=el.play();
      if(p&&p.catch)p.catch(function(){ AUDC[n]=false; if(fb)fb(); });
      el.addEventListener("error",function h(){ el.removeEventListener("error",h); AUDC[n]=false; },{once:true});
      return;
    }catch(e){ AUDC[n]=false; }
  }
  if(fb) fb();
}
function trumpCutFx(){
  /* حذف شد: افکت ترک‌خوردن زمین (درخواست کاربر) — فقط صدای برش می‌ماند */
}
function quake(ms){ try{ document.body.classList.remove("quake"); void document.body.offsetWidth; document.body.classList.add("quake"); setTimeout(function(){document.body.classList.remove("quake");}, ms||600); }catch(e){} }
function winFx(stars){
  var w=$("winFx"); if(!w) return; w.innerHTML=""; w.hidden=false;
  if(stars){
    /* برد بازی: ستاره‌های طلایی فانتزی + کاغذرنگی */
    for(var i=0;i<70;i++){
      var st=document.createElement("div"); st.className="fstar";
      var sz=(10+Math.random()*18)|0; st.style.width=st.style.height=sz+"px";
      st.style.right=(Math.random()*96)+"%";
      st.style.animationDuration=(1.8+Math.random()*2.4)+"s"; st.style.animationDelay=(Math.random()*1.1)+"s";
      w.appendChild(st);
    }
    var cols=["#ffd54a","#ff5a3c","#37e0c8","#c084fc","#9dff6e"];
    for(var j=0;j<26;j++){ var r=document.createElement("i"); r.style.right=(Math.random()*100)+"%";
      r.style.background=cols[j%cols.length]; r.style.animationDuration=(2+Math.random()*2)+"s"; r.style.animationDelay=(Math.random()*0.8)+"s"; w.appendChild(r); }
  }else{
    /* باخت: هیچ بارانی نمی‌بارد (درخواست کاربر) — فقط صدای باخت می‌ماند */
    w.hidden=true;w.innerHTML="";return;
  }
  setTimeout(function(){ w.hidden=true; w.innerHTML=""; }, 4500);
}
/* باران جایزه: سکه‌های طلایی + جرقه‌های الماسی (فرق دارد با ستاره برد) */
function starParty(){
  var w=$("winFx"); if(!w) return; w.innerHTML=""; w.hidden=false;
  for(var i=0;i<60;i++){
    var c=document.createElement("div"); c.className="fcoin";
    var sz=(10+Math.random()*12)|0; c.style.width=c.style.height=sz+"px";
    c.style.right=(Math.random()*96)+"%";
    c.style.animationDuration=(2+Math.random()*2.2)+"s"; c.style.animationDelay=(Math.random()*1.2)+"s";
    w.appendChild(c);
  }
  for(var k=0;k<44;k++){
    var s=document.createElement("div"); s.className="fspark";
    var sz2=(6+Math.random()*10)|0; s.style.width=s.style.height=sz2+"px";
    s.style.right=(Math.random()*97)+"%";
    s.style.animationDuration=(1.8+Math.random()*2)+"s"; s.style.animationDelay=(Math.random()*1)+"s";
    w.appendChild(s);
  }
  setTimeout(function(){ w.hidden=true; w.innerHTML=""; }, 5000);
}
/* موزیک پس‌زمینه: فایل src/audio/menu.mp3 و game.mp3 (لوپ) + سنتز داخلی به‌عنوان جایگزین */
var MUS={iv:null,step:0,kind:null,fel:null,unlocked:false,fails:{},healOn:false};
MUS.chords=[[220,277.2,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,207.6,246.9]];
MUS.mel=[880,1046.5,1174.7,1318.5,1174.7,1046.5,987.8,880,783.99,880,987.77,1046.5,880,783.99,659.25,783.99];
/* اگر src/audio/menu.mp3 باشد همان لوپ می‌شود؛ موزیک میز از فایل آرامش‌بخش آپلودشده پخش می‌شود */
var TABLE_CALM_URL="audio/table-calm.mp3"; /* موزیک آرام پس‌زمینه میز (آپلود دائمی) */
MUS.elFor=function(kind){
  /* یک آبجکت صوتی ثابت برای هر حالت — بدون ساخت چندباره و بدون قاطی موزیک‌ها */
  MUS._els=MUS._els||{};
  var a=MUS._els[kind];
  if(!a){ try{ if(kind==="game"){ a=new Audio(TABLE_CALM_URL); a.loop=true; a.volume=0.35; }else{ a=new Audio("src/audio/"+kind+".mp3"); a.loop=true; a.volume=0.5; } a.preload="auto"; MUS._els[kind]=a; }catch(e){ return null; } }
  return a;
};
MUS.start=function(){
  if(!DB.data||!DB.data.music||!DB.data.sound) return;
  if(!MUS.unlocked) return; /* تا اولین لمس کاربر صبر کن (قانون autoplay مرورگر) */
  var kind=((typeof G!=="undefined"&&G&&G.started)?"game":"menu");
  if(MUS.kind===kind&&(MUS.iv||(MUS.fel&&!MUS.fel.paused))) return;
  if((MUS.fails[kind]||0)>=3){ MUS.stop(); MUS.kind=kind; MUS.synth(); return; } /* فایل خراب: فقط سنتز */
  MUS.stop(); MUS.kind=kind;
  var a=MUS.elFor(kind);
  if(!a){ MUS.synth(); return; }
  var done=false;
  function ok(){ if(done)return; done=true; MUS.fails[kind]=0; MUS.fel=a; MUS.kind=kind; }
  function bad(){ if(done)return; done=true; MUS.fails[kind]=(MUS.fails[kind]||0)+1; if(MUS.fel===a)MUS.fel=null; MUS.kind=null; MUS.synth(); }
  try{
    var p=a.play();
    if(p&&p.then){ p.then(ok,function(){ bad(); }); }
    else ok();
  }catch(e){ bad(); }
};
MUS.synth=function(){
  if(MUS.iv) return;
  MUS.iv=setInterval(function(){
    if(!DB.data.music||!DB.data.sound) return;
    var ch=MUS.chords[MUS.step%MUS.chords.length]; MUS.step++;
    for(var i=0;i<ch.length;i++) tone(ch[i],2.4,"sine",0.022,i*0.35); /* پد آرام */
    var m1=MUS.mel[MUS.step%MUS.mel.length], m2=MUS.mel[(MUS.step+4)%MUS.mel.length];
    tone(m1,0.7,"sine",0.028,0.3); tone(m2,0.9,"sine",0.022,1.1); /* جعبه‌موسیقی: پرسش و پاسخ */
  },3000);
};
MUS.stop=function(){ MUS.kind=null; if(MUS.iv){clearInterval(MUS.iv);MUS.iv=null;} if(MUS.fel){try{MUS.fel.pause();}catch(e){} MUS.fel=null;} };
/* قفل‌گشایی با اولین لمس/کلید (قانون autoplay) + نگهبان خودکار که قطعی را ترمیم می‌کند */
function musUnlock(){ MUS.unlocked=true; try{AC&&AC.state==="suspended"&&AC.resume();}catch(e){} MUS.start(); }
["pointerdown","touchend","keydown"].forEach(function(ev){document.addEventListener(ev,musUnlock,{passive:true});});
MUS.heal=function(){
  if(MUS.healOn) return; MUS.healOn=true;
  setInterval(function(){
    try{
      if(!DB.data||!DB.data.music||!DB.data.sound) return;
      if(!MUS.unlocked||document.hidden) return;
      var kind=((typeof G!=="undefined"&&G&&G.started)?"game":"menu");
      if(kind!==MUS.kind){ MUS.start(); return; }
      if(MUS.iv) return;
      if(!MUS.fel||MUS.fel.paused) MUS.start(); /* مکث ناخواسته (تماس، هدفون، سیستم) را برمی‌گرداند */
    }catch(e){}
  },2500);
};
MUS.heal();

/* ---------- game state ---------- */
var G={started:false,mode:"casual",target:7,fee:100,hakem:0,leader:0,turn:0,trump:null,
  hands:[[],[],[],[]],played:[],tricksUs:0,tricksThem:0,handNo:0,over:false,busy:false,
  auto:false,sortAsc:false,session:0,humanResolve:null,names:["شما","","",""],bots:[],xp:0,online:false};
var TEAM=[0,1,0,1];
function botDelay(){var s=DB.data.speed;return s==="fast"?420:(s==="slow"?1250:780);}
function bump(){G.session++;var r=G.humanResolve;G.humanResolve=null;if(r){try{r(null);}catch(e){}}try{hideMyTimer();seatTimer(-1);}catch(e){}}
function isUs(p){return TEAM[p]===0;}

/* ---------- helpers ---------- */
function toast(m,ms){var t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(t._tm);t._tm=setTimeout(function(){t.hidden=true;},ms||1800);}
function marquee(t){var e=$("tableMarqueeTxt");if(e)e.textContent=t;}
function leagueOf(t){var l=LEAGUES[0][1];for(var i=0;i<LEAGUES.length;i++)if(t>=LEAGUES[i][0])l=LEAGUES[i][1];return l;}
function leagueIx(t){var ix=0;for(var i=0;i<LEAGUES.length;i++)if(t>=LEAGUES[i][0])ix=i;return ix;}
function refreshYouLvl(){ var y=$("youLvl"); if(y) y.textContent="★ "+faNum(Math.floor(DB.data.xp/200)+1); var yl=$("youLeague"); if(yl) yl.textContent="🏆 "+leagueOf(DB.data.trophies); }
function refreshTop(){
  $("coinTop").textContent=faNum(DB.data.coins);
  $("trophyTop").textContent=faNum(DB.data.trophies);
  $("leagueTop").textContent=leagueOf(DB.data.trophies);
  var lix=leagueIx(DB.data.trophies),lc=$("leagueChip");
  if(lc){lc.className="trophy-chip lg"+lix;
    var nx=LEAGUES[lix+1];
    lc.title=nx?("🏆 "+faNum(DB.data.trophies)+" جام — تا «"+nx[1]+"»: "+faNum(nx[0]-DB.data.trophies)+" جام دیگر!"):("🏆 بالاترین لیگ («"+LEAGUES[lix][1]+"»)! افسانه‌ای!");}
  $("myNameTop").textContent=DB.data.name;
  $("myAvatarTop").src=DB.data.avatar;
  var vi=$("vipIcon");if(vi)vi.textContent=leagueMeta(lix).icon;
  var vf=$("vipFill");if(vf){var _nx=LEAGUES[lix+1];vf.style.width=(_nx?Math.max(6,Math.min(100,(DB.data.trophies-LEAGUES[lix][0])/(_nx[0]-LEAGUES[lix][0])*100)):100)+"%";}
  var cur=LEAGUES[lix][0],nxL=LEAGUES[lix+1];
  var f=nxL?Math.max(8,Math.min(100,(DB.data.trophies-cur)/(nxL[0]-cur)*100)):100;
  $("myLvlFill").style.width=f+"%";
  var _lt=$("leagueTxt");if(_lt)_lt.textContent=leagueOf(DB.data.trophies);
  var _lp=$("leaguePill");if(_lp)_lp.className="lvlpill lg"+lix;
  refreshYouLvl();
}
function newDeck(){var d=[];for(var s=0;s<4;s++)for(var r=2;r<=14;r++)d.push({s:SUITS[s],r:r,id:SUITS[s]+r});return d;}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0;var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function sortHand(h){h.sort(function(a,b){if(a.s!==b.s)return SUITS.indexOf(a.s)-SUITS.indexOf(b.s);return G.sortAsc?a.r-b.r:b.r-a.r;});}

/* ---------- rules ---------- */
function trickWinner(played,trump){
  var led=played[0].c.s,best=0;
  for(var i=1;i<played.length;i++){var c=played[i].c,b=played[best].c;
    if(c.s===b.s){if(c.r>b.r)best=i;}
    else if(c.s===trump&&b.s!==trump)best=i;
    else if(c.s===led&&b.s!==trump&&b.s!==led)best=i;}
  return played[best].p;
}
function isValid(p,card){
  if(!G.played.length)return true;
  var led=G.played[0].c.s;
  if(card.s===led)return true;
  for(var i=0;i<G.hands[p].length;i++)if(G.hands[p][i].s===led)return false;
  return true;
}
function validCards(p){var led=G.played.length?G.played[0].c.s:null;if(!led)return G.hands[p].slice();var f=G.hands[p].filter(function(c){return c.s===led;});return f.length?f:G.hands[p].slice();}
function chooseTrumpAI(hand5){
  var df=G.diff||"medium";
  if(df==="easy")return SUITS[(Math.random()*4)|0]; /* آسان: حکم تصادفی */
  if(df==="medium"&&Math.random()<0.25)return SUITS[(Math.random()*4)|0]; /* متوسط: گاهی اشتباه */
  var best="S",bv=-1;
  SUITS.forEach(function(s){var cs=hand5.filter(function(c){return c.s===s;});var v=cs.length*12;cs.forEach(function(c){v+=Math.max(0,c.r-9)*2+(c.r===14?4:0);});if(!cs.length)v-=8;if(v>bv){bv=v;best=s;}});
  return best;
}
function aiChoose(p){
  var hand=G.hands[p],valid=validCards(p);
  if(valid.length===1)return valid[0];
  var df=G.diff||"medium";
  function rndV(){return valid[(Math.random()*valid.length)|0];}
  if(df==="easy")return rndV(); /* آسان: کاملاً تصادفی */
  if(df==="medium"&&Math.random()<0.25)return rndV(); /* متوسط: گاهی اشتباه */
  function low(a){return a.slice().sort(function(x,y){return x.r-y.r;})[0];}
  function high(a){return a.slice().sort(function(x,y){return y.r-x.r;})[0];}
  var led=G.played.length?G.played[0].c.s:null;
  var winP=G.played.length?trickWinner(G.played.map(function(x){return{p:x.p,c:x.c};}),G.trump):null;
  var pw=winP!==null&&TEAM[winP]===TEAM[p];
  if(!led){
    var nonT=hand.filter(function(c){return c.s!==G.trump;});
    var aces=nonT.filter(function(c){return c.r===14;});
    if(aces.length){
      var lone=aces.filter(function(a){return nonT.filter(function(c){return c.s===a.s;}).length===1;});
      return high(lone.length?lone:aces);
    }
    if(nonT.length){
      var by={};nonT.forEach(function(c){(by[c.s]=by[c.s]||[]).push(c);});
      var ks=Object.keys(by).sort(function(a,b){return by[b].length-by[a].length;});
      var pile=by[ks[0]].slice().sort(function(a,b){return b.r-a.r;});
      if(pile[0].r>=12&&Math.random()<0.7)return pile[0];
      return low(pile);
    }
    return low(hand.filter(function(c){return c.s===G.trump;}));
  }
  var follow=hand.filter(function(c){return c.s===led;});
  if(follow.length){
    if(pw)return low(follow);
    var cur=G.played.reduce(function(b,pl){var c=pl.c;
      if(c.s===G.trump&&b.s!==G.trump)return c;
      if(c.s!==b.s)return(c.s===led&&b.s!==led)?c:b;
      return c.r>b.r?c:b;},G.played[0].c);
    var hi=(cur.s===G.trump)?[]:follow.filter(function(c){return c.r>cur.r;});
    return hi.length?low(hi):low(follow);
  }
  if(pw){var jk=hand.filter(function(c){return c.s!==G.trump;});var jk2=jk.filter(function(c){return c.r<12;});return low(jk2.length?jk2:(jk.length?jk:hand));}
  var tr=hand.filter(function(c){return c.s===G.trump;});
  if(tr.length){
    var pt=G.played.filter(function(pl){return pl.c.s===G.trump;}).map(function(pl){return pl.c.r;});
    var top=pt.length?Math.max.apply(null,pt):0;
    var wt=tr.filter(function(c){return c.r>top;});
    if(wt.length)return low(wt);
    if(pt.length){var jd=hand.filter(function(c){return c.s!==G.trump;});if(jd.length)return low(jd);}
    return low(tr);
  }
  return low(hand);
}

/* ---------- render ---------- */
function cardFace(c){return c.r===13?"K":(c.r===12?"Q":"J");}
function pipLayout(r){
  /* چیدمان کلاسیک خال‌ها؛ مختصات در جعبه ۱۰۰×۱۴۰، پرچم سوم = چرخش ۱۸۰ برای نیمه پایینی */
  switch(r){
    case 14:return{f:62,p:[[50,70,0]]};
    case 2:return{f:46,p:[[50,36,0],[50,104,1]]};
    case 3:return{f:44,p:[[50,28,0],[50,70,0],[50,112,1]]};
    case 4:return{f:40,p:[[32,34,0],[68,34,0],[32,106,1],[68,106,1]]};
    case 5:return{f:38,p:[[32,34,0],[68,34,0],[50,70,0],[32,106,1],[68,106,1]]};
    case 6:return{f:32,p:[[32,30,0],[68,30,0],[32,70,0],[68,70,0],[32,110,1],[68,110,1]]};
    case 7:return{f:30,p:[[32,30,0],[68,30,0],[50,50,0],[32,70,0],[68,70,0],[32,110,1],[68,110,1]]};
    case 8:return{f:29,p:[[32,30,0],[68,30,0],[50,50,0],[32,70,0],[68,70,0],[50,90,1],[32,110,1],[68,110,1]]};
    case 9:return{f:27,p:[[32,26,0],[68,26,0],[32,52,0],[68,52,0],[50,70,0],[32,88,1],[68,88,1],[32,114,1],[68,114,1]]};
    case 10:return{f:26,p:[[32,26,0],[68,26,0],[50,43,0],[32,60,0],[68,60,0],[32,80,1],[68,80,1],[50,97,1],[32,114,1],[68,114,1]]};
  }
  return null;
}
function pipSVG(c){
  /* آیکون تک، بزرگ و فانتزی‌درخشنده وسط کارت (برای همه رتبه‌ها) */
  var NS="http://www.w3.org/2000/svg";
  var red=!!RED[c.s];
  var gid=red?"shR":"shB";
  var P={
    H:"M0 20 C-24 0 -33 -9 -33 -20 C-33 -30 -25 -37 -17 -33 C-10 -30 -4 -23 0 -15 C4 -23 10 -30 17 -33 C25 -37 33 -30 33 -20 C33 -9 24 0 0 20 Z",
    D:"M0 -25 L18 0 L0 25 L-18 0 Z",
    S:"M0 -27 C-9 -12 -25 3 -25 15 C-25 23 -19 27 -13 24 C-14 28 -14 31 -14 34 L14 34 C14 31 14 28 13 24 C19 27 25 23 25 15 C25 3 9 -12 0 -27 Z"
  };
  var s=document.createElementNS(NS,"svg");
  s.setAttribute("viewBox","0 0 100 140");s.setAttribute("class","pipsvg single");
  var defs=document.createElementNS(NS,"defs");
  var gr=document.createElementNS(NS,"linearGradient");
  gr.setAttribute("id",gid);gr.setAttribute("x1","0");gr.setAttribute("y1","0");gr.setAttribute("x2","0");gr.setAttribute("y2","1");
  var stops=red?[["0","#ffe9ee"],["0.35","#ff7d95"],["0.65","#d21f3c"],["1","#7d0c1e"]]:[["0","#ffffff"],["0.35","#aebdd8"],["0.65","#2a3854"],["1","#0b1120"]];
  stops.forEach(function(st){var so=document.createElementNS(NS,"stop");so.setAttribute("offset",st[0]);so.setAttribute("stop-color",st[1]);gr.appendChild(so);});
  defs.appendChild(gr);s.appendChild(defs);
  var g=document.createElementNS(NS,"g");
  g.setAttribute("transform","translate(50 70) scale(1.12)");
  var stroke=red?"#ffd54a":"#c9962e";
  function shiny(el){el.setAttribute("fill","url(#"+gid+")");el.setAttribute("stroke",stroke);el.setAttribute("stroke-width","2");el.setAttribute("stroke-linejoin","round");g.appendChild(el);}
  if(c.s==="C"){
    [[-11,0],[11,0],[0,-17]].forEach(function(cc){
      var ci=document.createElementNS(NS,"circle");
      ci.setAttribute("cx",cc[0]);ci.setAttribute("cy",cc[1]);ci.setAttribute("r",11);shiny(ci);
    });
    var st=document.createElementNS(NS,"path");
    st.setAttribute("d","M-5 8 L5 8 L8 28 L-8 28 Z");shiny(st);
  }else{
    var pa=document.createElementNS(NS,"path");
    pa.setAttribute("d",P[c.s]);shiny(pa);
  }
  /* برق سفید روی خال */
  var gl=document.createElementNS(NS,"ellipse");
  gl.setAttribute("cx",-11);gl.setAttribute("cy",-10);gl.setAttribute("rx",5.5);gl.setAttribute("ry",9);
  gl.setAttribute("transform","rotate(-18)");gl.setAttribute("fill","#fff");gl.setAttribute("opacity","0.55");
  g.appendChild(gl);
  /* دو جرقه فانتزی — داخل کادر آیکون تا به عددهای گوشه نچسبد */
  [["20,-23",0.75,0.9],["-21,21",0.55,0.65]].forEach(function(sp){
    var xy=sp[0].split(","),xx=+xy[0],yy=+xy[1];
    var star=document.createElementNS(NS,"path");
    star.setAttribute("d","M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z");
    star.setAttribute("transform","translate("+xx+" "+yy+") scale("+sp[1]+")");
    star.setAttribute("fill","#fff");star.setAttribute("opacity",String(sp[2]));
    g.appendChild(star);
  });
  s.appendChild(g);
  return s;
}
function courtPipNS(NS,suit,x,y,sc,parent){
  /* خال کوچک برای کارت‌های تصویری */
  var P={
    H:"M0 20 C-24 0 -33 -9 -33 -20 C-33 -30 -25 -37 -17 -33 C-10 -30 -4 -23 0 -15 C4 -23 10 -30 17 -33 C25 -37 33 -30 33 -20 C33 -9 24 0 0 20 Z",
    D:"M0 -25 L18 0 L0 25 L-18 0 Z",
    S:"M0 -27 C-9 -12 -25 3 -25 15 C-25 23 -19 27 -13 24 C-14 28 -14 31 -14 34 L14 34 C14 31 14 28 13 24 C19 27 25 23 25 15 C25 3 9 -12 0 -27 Z"
  };
  var g=document.createElementNS(NS,"g");
  g.setAttribute("transform","translate("+x+" "+y+") scale("+sc+")");
  if(suit==="C"){
    [[-11,0],[11,0],[0,-17]].forEach(function(cc){
      var ci=document.createElementNS(NS,"circle");
      ci.setAttribute("cx",cc[0]);ci.setAttribute("cy",cc[1]);ci.setAttribute("r",11);
      g.appendChild(ci);
    });
    var st=document.createElementNS(NS,"path");
    st.setAttribute("d","M-5 8 L5 8 L8 28 L-8 28 Z");
    g.appendChild(st);
  }else{
    var pa=document.createElementNS(NS,"path");
    pa.setAttribute("d",P[suit]);
    g.appendChild(pa);
  }
  parent.appendChild(g);
}
function courtSVG(c){
  /* دربار روشن و شیک: قاب طلایی + نشان رتبه (تاج/نیم‌تاج/شمشیر) + حرف سریف + خال */
  var NS="http://www.w3.org/2000/svg";
  var d=document.createElement("div");d.className="courtreal courtvec";
  var s=document.createElementNS(NS,"svg");
  s.setAttribute("viewBox","0 0 100 140");
  function cRect(x,y,w,h,rx,stroke,sw,op){var r=document.createElementNS(NS,"rect");r.setAttribute("x",x);r.setAttribute("y",y);r.setAttribute("width",w);r.setAttribute("height",h);r.setAttribute("rx",rx);r.setAttribute("fill","none");r.setAttribute("stroke",stroke);r.setAttribute("stroke-width",sw);if(op!=null)r.setAttribute("opacity",op);s.appendChild(r);}
  cRect(8,6,84,128,10,"#c9962e",2.5);
  cRect(13,11,74,118,7,"currentColor",1,0.35);
  var g=document.createElementNS(NS,"g");
  g.setAttribute("fill","currentColor");
  if(c.r===13){ /* تاج شاه */
    var cr=document.createElementNS(NS,"path");
    cr.setAttribute("d","M30 36 L33 20 L41 29 L50 16 L59 29 L67 20 L70 36 Z");
    g.appendChild(cr);
    var band=document.createElementNS(NS,"rect");
    band.setAttribute("x",30);band.setAttribute("y",36);band.setAttribute("width",40);band.setAttribute("height",6);band.setAttribute("rx",3);
    g.appendChild(band);
    [[36,26],[50,22],[64,26]].forEach(function(p){var j=document.createElementNS(NS,"circle");j.setAttribute("cx",p[0]);j.setAttribute("cy",p[1]);j.setAttribute("r",2.4);j.setAttribute("fill","#c9962e");g.appendChild(j);});
  }else if(c.r===12){ /* نیم‌تاج بی‌بی */
    var q=document.createElementNS(NS,"path");
    q.setAttribute("d","M32 36 Q34 24 42 26 Q46 18 50 24 Q54 18 58 26 Q66 24 68 36 Z");
    g.appendChild(q);
    var qb=document.createElementNS(NS,"rect");
    qb.setAttribute("x",32);qb.setAttribute("y",36);qb.setAttribute("width",36);qb.setAttribute("height",5);qb.setAttribute("rx",2.5);
    g.appendChild(qb);
    var jm=document.createElementNS(NS,"circle");jm.setAttribute("cx",50);jm.setAttribute("cy",29);jm.setAttribute("r",2.6);jm.setAttribute("fill","#c9962e");g.appendChild(jm);
  }else{ /* شمشیر سرباز */
    var bl=document.createElementNS(NS,"path");
    bl.setAttribute("d","M50 12 L54 20 L52 38 L54 42 L46 42 L48 38 L46 20 Z");
    g.appendChild(bl);
    var gr=document.createElementNS(NS,"rect");
    gr.setAttribute("x",40);gr.setAttribute("y",42);gr.setAttribute("width",20);gr.setAttribute("height",4);gr.setAttribute("rx",2);
    g.appendChild(gr);
    var pm=document.createElementNS(NS,"circle");pm.setAttribute("cx",50);pm.setAttribute("cy",49);pm.setAttribute("r",2.6);g.appendChild(pm);
  }
  s.appendChild(g);
  var t=document.createElementNS(NS,"text");
  t.setAttribute("x",50);t.setAttribute("y",94);t.setAttribute("text-anchor","middle");
  t.setAttribute("font-family","Georgia,'Times New Roman',serif");t.setAttribute("font-weight","bold");
  t.setAttribute("font-size","50");t.setAttribute("fill","currentColor");
  t.textContent=cardFace(c);
  s.appendChild(t);
  courtPipNS(NS,c.s,50,116,0.45,s);
  d.appendChild(s);return d;
}
function fillCard(d,c){
  var tl=document.createElement("div");tl.className="corner tl";
  var tr=document.createElement("div");tr.className="r";tr.textContent=rankS(c.r);tl.appendChild(tr);
  var ts=document.createElement("div");ts.className="s";ts.textContent=SYM[c.s];tl.appendChild(ts);
  d.appendChild(tl);
  if(c.r===14||c.r<=10){var pim=document.createElement("img");pim.className="pipsvg single pipimg";pim.alt=c.s;pim.draggable=false;pim.src="src/img/pip-"+c.s+".png";pim.onerror=function(){var pn=this.parentNode;if(!pn||pn._fb2)return;pn._fb2=true;try{pn.removeChild(this);var ps=pipSVG(c);if(ps)pn.appendChild(ps);}catch(e){}};d.appendChild(pim);} /* خال واقعی وسط کارت */
  else{ /* شاه/بی‌بی/سرباز: پرتره اختصاصی دستینو، با وکتور به‌عنوان پشتیبان */
    var cw=document.createElement("div");cw.className="courtreal courtimg";
    var cim=document.createElement("img");cim.src="src/img/court-"+cardFace(c).toLowerCase()+"3.jpg";cim.alt=cardFace(c);
    cim.onerror=function(){var pn=this.parentNode;if(!pn||pn._fb)return;pn._fb=true;try{pn.innerHTML="";pn.appendChild(courtSVG(c));}catch(e){}};
    cw.appendChild(cim);d.appendChild(cw);}
  var br=document.createElement("div");br.className="corner br";
  var br2=document.createElement("div");br2.className="r";br2.textContent=rankS(c.r);br.appendChild(br2);
  var bs=document.createElement("div");bs.className="s";bs.textContent=SYM[c.s];br.appendChild(bs);
  d.appendChild(br);
}
function pcardEl(c){
  var d=document.createElement("div");d.className="pcard"+(RED[c.s]?" red":"");
  fillCard(d,c);
  return d;
}
function cardEl(c,playable){
  var d=document.createElement("div");d.className="card"+(RED[c.s]?" red":"")+(playable?" playable":((G.turn===0)?" dim":""));
  fillCard(d,c);
  return d;
}
function lvlHTML(lvl,cardsLeft){
  /* فقط سطح بازیکن (بدون شمارش کارت) — چسبیده به اسم */
  if(typeof lvl==="number") return '<span class="lvlb">★ '+faNum(lvl)+'</span>';
  return '<span class="lvlon">'+String(lvl)+'</span>';
}
function setSeat(i,img,name,lvl,active, Hakem, cardsLeft){
  var ids=["seatBottom","seatRight","seatTop","seatLeft"];
  var el=$(ids[i]);
  var im=el.querySelector("img");if(im)im.src=img;
  var pn=el.querySelector(".pname");if(pn)pn.textContent=name;
  var lv=el.querySelector(".lvlmini");if(lv)lv.innerHTML=lvlHTML(lvl,cardsLeft);
  if(i===0){ var yL=$("youLvl"); if(yL) yL.textContent="★ "+faNum(typeof lvl==="number"?lvl:Math.floor(DB.data.xp/200)+1); var yG=$("youLeague"); if(yG){ try{ yG.textContent="🏆 "+leagueOf(DB.data.trophies); }catch(e){} } }
  el.classList.toggle("active",!!active);
  var cr=el.querySelector(".crownTag");if(cr)cr.hidden=!Hakem;
}
function dHandLen(d){ return (d===0||!G.online)?G.hands[d].length:(NET.counts[d]||0); }
function stackFill(id,n){
  /* بادبزن نیم‌دایره‌ای پشت‌رو — فقط لبه‌ها دیده می‌شود */
  var el=$(id);if(!el)return;el.innerHTML="";
  var c=Math.max(0,Math.min(13,n));
  for(var i=0;i<c;i++){
    var b=document.createElement("div");b.className="cb "+DB.data.back;
    var t=c<=1?0:(i-(c-1)/2)/Math.max((c-1)/2,1);
    b.style.transformOrigin="50% 130%";
    b.style.transform="rotate("+(t*22).toFixed(1)+"deg) translateY("+(-Math.round((1-t*t)*8))+"px)";
    el.appendChild(b);
  }
}
function renderPiles(){
  pileFill("pileUs",G.tricksUs);pileFill("pileThem",G.tricksThem);
}
function pileFill(id,n){
  /* فقط عدد برد — بدون تصویر کارت */
  var el=$(id);if(!el)return;el.innerHTML="";
  var lab=document.createElement("span");lab.className="plab";lab.textContent=(id==="pileUs"?"تیم ما":"تیم حریف");el.appendChild(lab);
  var b=document.createElement("b");b.className="pcount";b.textContent=faNum(n);el.appendChild(b);
  el.classList.toggle("empty",!n);
}
function renderHands(){
  var hb=$("hand");
  var n=G.hands[0].length,mid=(n-1)/2;
  var rowMode=(DB.data.fan==="row");
  hb.classList.toggle("comp",!rowMode);
  if(!rowMode){try{hb.classList.remove("tinycards");}catch(e){}} /* کارت مینی فقط مال حالت ردیفی است */
  /* بادبزن ثابت: اگر دست و وضعیت نوبت عوض نشده، DOM را بازسازی نکن تا باز و بسته نشود */
  var turn0=(G.turn===0&&!G.busy),validSig="";
  try{ if(turn0){ validSig=validCards(0).map(function(c){return c.id;}).sort().join(","); } }catch(e){}
  var sig=G.hands[0].map(function(c){return c.id;}).join(",")+"|"+(turn0?"1":"0")+"|"+validSig+"|"+(DB.data.fan||"")+"|"+(((document.body.className||"").match(/cs-(big|small)/)||[])[1]||"")+"|"+Math.round((hb.clientWidth||300)/24);
  var sameHand=(sig===G._handSig&&hb.children.length===n);
  if(!sameHand){
  hb.innerHTML="";
  if(rowMode){
  G.hands[0].forEach(function(c,idx){
    var ok=(G.turn===0&&!G.busy)?isValid(0,c):false;
    var el=cardEl(c,ok);
    var t=n<=1?0:(idx-mid)/Math.max(mid,1); /* ‎-1 لبه تا ‎1 لبه */
    var big=document.body.classList.contains("cs-big");
    var hbW=($("hand")&&$("hand").clientWidth)||999;
    var small=hbW<450; /* صفحه باریک: قوس کمتر تا عددها کامل بمانند */
    var maxA=big?(small?10:16):(small?16:28); /* بادبزنی‌تر: فقط نوار عدد دیده شود */
    var ang=(t*maxA).toFixed(1); /* نیم‌دایره بازتر تا فقط عدد گوشه خوانا بماند */
    var lift=Math.round((1-t*t)*(big?(small?6:10):(small?10:16))); /* وسط قوس بالاتر */
    el.style.transformOrigin=small?"50% 140%":"50% 160%";
    el.style.transform="translateY("+(-lift)+"px) rotate("+ang+"deg)";
    if(G.turn===0&&!G.busy){el.onclick=function(){humanPlay(c.id);};}
    hb.appendChild(el);
  });
  hb.style.height="";
  }else{
  /* بادبزن پرگاری واقعی: ته همه کارت‌ها یک نقطه واحد (مثل دست انسان)، سرها باز و فقط گوشه عدد دیده می‌شود */
  var els=G.hands[0].map(function(c){
    var ok=(G.turn===0&&!G.busy)?isValid(0,c):false;
    var el=cardEl(c,ok);
    el.style.position="absolute";el.style.bottom="0";el.style.margin="0";
    el.style.transformOrigin="50% 100%"; /* نقطه پرگار: وسطِ ته کارت */
    return {el:el,ok:ok,c:c};
  });
  if(els.length){
    var w0=els[0].el.offsetWidth||88,h0=els[0].el.offsetHeight||124;
    var availW=hb.clientWidth||300;
    var pad=6,half=Math.max(0,availW/2-pad-w0/2);
    var maxHalf=Math.asin(Math.min(0.98,half/Math.max(1,h0))); /* سقف نیم‌بازشو تا سرها هرگز از کادر بیرون نزنند */
    var stepA=n>1?Math.min(11*Math.PI/180,(2*maxHalf)/Math.max(1,n-1)):0;
    if(stepA*(n-1)>132*Math.PI/180)stepA=(132*Math.PI/180)/Math.max(1,n-1);
    var cx=(availW-w0)/2;
    els.forEach(function(o,idx){
      var a=n<=1?0:((idx-mid)*stepA*180/Math.PI);
      o.el.style.left=cx+"px";
      o.el.style.zIndex=idx+1;
      o.el.style.transform="rotate("+a.toFixed(2)+"deg)"; /* کاملاً ثابت: هیچ بالا/پایین شدنی نیست */
      hb.appendChild(o.el); /* بعد از تنظیم چرخش: بدون انیمیشن بازشدن */
      if(G.turn===0&&!G.busy){o.el.onclick=function(){humanPlay(o.c.id);};}
    });
    hb.style.height=(h0+6)+"px";
  }else hb.style.height="";
  }
  G._handSig=sig;
  }
  // mini stack یار بالا + شمارنده‌ها
  // دسته‌کارت پشت‌رو حریف‌ها در لبه‌ها (زنده با تعداد واقعی)
  stackFill("stackTop",dHandLen(2));stackFill("stackRight",dHandLen(1));stackFill("stackLeft",dHandLen(3));
  try{ var bk=(DB&&DB.data&&DB.data.back)||"blue", mc=document.querySelectorAll("#deckStack .minicard"); for(var mi=0;mi<mc.length;mi++) if(mc[mi].className.indexOf(bk)<0) mc[mi].className="minicard "+bk; }catch(e){} /* پشت دسته وسط میز هم از طرح فروشگاه */
  setSeat(0,DB.data.avatar,G.names[0],Math.floor(DB.data.xp/200)+1,G.turn===0&&G.started,G.hakem===0,dHandLen(0));
  setSeat(1,G.bots[1].av,G.names[1],G.bots[1].lvl,G.turn===1&&G.started,G.hakem===1,dHandLen(1));
  setSeat(2,G.bots[2].av,G.names[2],G.bots[2].lvl,G.turn===2&&G.started,G.hakem===2,dHandLen(2));
  setSeat(3,G.bots[3].av,G.names[3],G.bots[3].lvl,G.turn===3&&G.started,G.hakem===3,dHandLen(3));
  $("turnHint").hidden=!(turnReminded&&G.turn===0&&G.started&&!G.over);
  updateScoreMini();fitHand();
}
function fitHand(){
  /* فاصله‌گذاری پویا (فقط حالت ردیفی) — حالت پرگاری خودش در قاب جا می‌شود */
  try{
    var hb=$("hand");if(!hb||!hb.children.length)return;
    if(hb.classList.contains("comp"))return;
    var kids=hb.children,n=kids.length,i,r;
    var w=kids[0].offsetWidth||68; /* عرض چیدمان بدون چرخش */
    var hbCS=null; try{hbCS=getComputedStyle(hb);}catch(e){}
    var padL=hbCS?parseFloat(hbCS.paddingLeft||0):0, padR=hbCS?parseFloat(hbCS.paddingRight||0):0;
    var avail=Math.max(120,(hb.clientWidth||300)-padL-padR); /* پهنای واقعی داخل پدینگ */
    /* ردیف شلوغ در گوشی باریک: اگر قدم طبیعی تنگ شود کارت مینی می‌شود */
    var tiny=(n>10&&(avail-w)/Math.max(1,n-1)<26);
    try{hb.classList.toggle("tinycards",tiny);}catch(e){}
    if(tiny){w=kids[0].offsetWidth||w;}
    var minStep=w<=62?19:(w<=74?23:26); /* پهنای لازم برای عدد کامل گوشه */
    var wBox=Math.max(w,kids[0].getBoundingClientRect().width||0,kids[n-1].getBoundingClientRect().width||0);
    var step;
    if(n*w<=avail)step=Math.min(minStep+2,w+Math.min(14,(avail-n*w)/Math.max(1,n-1)));
    else step=Math.min(minStep+2,Math.max(minStep,(avail-wBox)/Math.max(1,n-1)));
    applyStep(step);
    /* تضمین تجربی جا شدن: لبه‌های واقعی (با چرخش) را اندازه بگیر و قدم را اصلاح کن */
    for(var k=0;k<12;k++){
      var minL=Infinity,maxR=-Infinity;
      for(i=0;i<n;i++){r=kids[i].getBoundingClientRect();if(r.left<minL)minL=r.left;if(r.right>maxR)maxR=r.right;}
      var vis=maxR-minL;
      if(vis<=avail+4)break; /* حالت ردیفی چرخش ندارد: لبه‌ها باید دقیق در قاب باشند */
      step-=(vis-avail)*1.2/Math.max(1,n-1);
      if(step<minStep*0.85){step=minStep*0.85;applyStep(step);break;}
      applyStep(step);
    }
    function applyStep(s){for(var j=0;j<n-1;j++)kids[j].style.marginRight=Math.round(s-w)+"px";kids[n-1].style.marginRight="0px";}
  }catch(e){}
}
function updateScoreMini(){
  var cz=$("centerZone");
  if(cz)cz.classList.toggle("horizontal",window.innerHeight<521);
  var su=$("sbUs"),st=$("sbThem");
  if(su)su.textContent=faNum(G.tricksUs);
  if(st)st.textContent=faNum(G.tricksThem);
  var fu=$("swFillUs"),ft=$("swFillThem"),tgt=Math.max(1,G.target||7);
  if(fu)fu.style.width=Math.min(100,G.tricksUs/tgt*100)+"%";
  if(ft)ft.style.width=Math.min(100,G.tricksThem/tgt*100)+"%";
  var wu=$("sbWinUs"),wt=$("sbWinThem");
  if(wu)wu.textContent=faNum(G.scoreUs||0);
  if(wt)wt.textContent=faNum(G.scoreThem||0);
  /* سربرگ خلاقانه: پر درشت + دایره‌های برد + برق تیم پیشتاز */
  var tu=$("sbTrickUs"),tt=$("sbTrickThem");
  if(tu){var vu=faNum(G.tricksUs);if(tu.textContent!==String(vu)){tu.textContent=vu;sbBump(tu);}}
  if(tt){var vt=faNum(G.tricksThem);if(tt.textContent!==String(vt)){tt.textContent=vt;sbBump(tt);}}
  sbPipFill($("sbPipsUs"),G.scoreUs||0,tgt);
  sbPipFill($("sbPipsThem"),G.scoreThem||0,tgt);
  var bu=$("sbBoxUs"),bt=$("sbBoxThem");
  if(bu)bu.classList.toggle("lead",(G.tricksUs||0)>(G.tricksThem||0));
  if(bt)bt.classList.toggle("lead",(G.tricksThem||0)>(G.tricksUs||0));
  var tg=$("sbTarget");if(tg)tg.textContent="🏆 تا "+faNum(G.target);
  var tr=$("sbTrump");
  if(tr){if(G.trump){tr.innerHTML="<b>"+SYM[G.trump]+"</b><small>"+FA[G.trump]+"</small>";tr.classList.toggle("red",!!RED[G.trump]);}else{tr.innerHTML="<b>—</b>";tr.classList.remove("red");}}
  renderPiles();
}
function sbBump(el){try{el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump");}catch(e){}}
function sbPipFill(el,wins,tgt){
  if(!el)return;tgt=Math.max(1,Math.min(13,tgt||7));
  var key=wins+"/"+tgt;if(el._k===key)return;el._k=key;
  var h="";for(var i=0;i<tgt;i++)h+='<i class="'+(i<wins?"on":"")+'"></i>';
  el.innerHTML=h;
}
var skipLandOnce=false; /* بعد از پرواز آفلاین: کارت تازه بدون پرش نشستن ظاهر می‌شود (آنلاین همان نرم قبلی) */
function renderCenter(){
  var m={0:$("playedBottom"),1:$("playedRight"),2:$("playedTop"),3:$("playedLeft")};
  for(var k in m)m[k].innerHTML="";
  var n=G.played.length;
  G.played.forEach(function(pl,i){
    var el=pcardEl(pl.c);
    /* نشستن صاف و ثابت روی میز: بدون چرخش و لرزش — فقط لغزش کوچک به سمت مرکز */
    var dx=0,dy=0;
    if(pl.p===0){dy=-8;}else if(pl.p===2){dy=8;}else if(pl.p===1){dx=-8;}else{dx=8;}
    dx+=(i%2?1.5:-1.5); dy+=i*1;
    el.style.transform="translate("+dx.toFixed(1)+"px,"+dy.toFixed(1)+"px)";
    el.style.zIndex=10+i; /* تازه‌ترین رو — اولی زیر همه */
    if(n>1)el.style.filter="brightness("+(0.93+0.07*(i/(n-1))).toFixed(3)+")"; /* عمق: اولی تیره‌تر، آخری روشن‌تر */
    if(i===n-1&&!skipLandOnce)el.classList.add("land"); /* کارت تازه: نشستن نامحسوس */
    m[pl.p].appendChild(el);
  });
  skipLandOnce=false;
}
function hideTurnNotice(){
  var b=$("turnBanner"); if(b){clearTimeout(b._t);b.hidden=true;}
  var h=$("turnHint"); if(h)h.hidden=true;
  turnReminded=false;
  if(turnRemT){clearTimeout(turnRemT);turnRemT=null;}
  try{seatTimer(-1);}catch(e){}
  try{hideMyTimer();}catch(e){}
}
/* نوار تایمر نوبت هر صندلی (TimeFrame حاکم‌شو): شمارش معکوس برای ربات، چشمک برای نوبت تو */
function seatTimer(i,ms){
  /* حلقه تایمر دور دایره آواتار (جایگزین نوار خطی) */
  var ids=["seatBottom","seatRight","seatTop","seatLeft"];
  var C=289;
  for(var k=0;k<4;k++){
    var s=$(ids[k]);if(!s)continue;
    var av=s.querySelector(".avring");if(av)av.classList.remove("turning");
    var ring=s.querySelector(".tr-fg");if(!ring)continue;
    ring.style.transition="none";ring.style.strokeDashoffset=C;
  }
  try{ for(var q=1;q<4;q++) seatNumHide(q); }catch(e){} /* عدد شمارش همه با پایان نوبت خاموش */
  if(i==null||i<0)return;
  var s2=$(ids[i]);if(!s2)return;
  var ring2=s2.querySelector(".tr-fg");if(!ring2)return;
  var av2=s2.querySelector(".avring");if(av2)av2.classList.add("turning");
  if(ms===Infinity||ms==null){ring2.style.strokeDashoffset=0;return;} /* نوبت خودت: حلقه کامل چشمک‌زن */
  if(i>0){ try{ seatNumShow(i,ms); }catch(e){} } /* عدد ۱۵ثانیه روی آواتار هر بازیکن */
  ring2.style.transition="none";ring2.style.strokeDashoffset="0";
  void ring2.getBoundingClientRect();
  ring2.style.transition="stroke-dashoffset "+Math.max(300,ms)+"ms linear";
  ring2.style.strokeDashoffset=String(C);
}
/* تایمر ۱۵ ثانیه‌ای نوبت من: حلقه دور آواتار خودم + عدد شمارش + بازی خودکار هوشمند */
var MY_TURN_MS=15000;
var myAutoT=null, myAutoIv=null;
function ensureMyTimerEl(){ try{ var av=document.querySelector("#seatBottom .avring.me"); if(!av) return null; var el=document.querySelector("#myTimer"); if(!el){ el=document.createElement("span"); el.id="myTimer"; el.hidden=true; av.appendChild(el); } return el; }catch(e){ return null; } }
function clearMyAuto(){ if(myAutoT){clearTimeout(myAutoT);myAutoT=null;} if(myAutoIv){clearInterval(myAutoIv);myAutoIv=null;} }
function hideMyTimer(){ clearMyAuto(); try{ var el=document.querySelector("#myTimer"); if(el) el.hidden=true; }catch(e){} }
/* عدد شمارش ۱۵ثانیه روی آواتار هر صندلی — قانون یکسان برای همه بازیکن‌ها */
var seatNumT={1:0,2:0,3:0};
function ensureSeatNum(i){ try{ var ids=["seatBottom","seatRight","seatTop","seatLeft"]; var av=document.querySelector("#"+ids[i]+" .avring"); if(!av) return null; var el=av.querySelector(".seatTimerNum"); if(!el){ el=document.createElement("span"); el.className="seatTimerNum"; el.hidden=true; av.appendChild(el); } return el; }catch(e){ return null; } }
function seatNumShow(i,ms){ seatNumHide(i); var el=ensureSeatNum(i); if(!el) return; el.hidden=false; el.classList.remove("urgent"); el.textContent=faNum(Math.ceil(ms/1000)); var t0=Date.now(); seatNumT[i]=setInterval(function(){ try{ var left=Math.max(0,ms-(Date.now()-t0)); el.textContent=faNum(Math.ceil(left/1000)); el.classList.toggle("urgent",left<=5000); if(G.turn!==i||!G.started||G.over)seatNumHide(i); }catch(e){} },200); }
function seatNumHide(i){ if(seatNumT[i]){clearInterval(seatNumT[i]);seatNumT[i]=0;} try{ var ids=["seatBottom","seatRight","seatTop","seatLeft"]; var av=document.querySelector("#"+ids[i]+" .avring"); var el=av&&av.querySelector(".seatTimerNum"); if(el)el.hidden=true; }catch(e){} }
function armMyAuto(sess,ms){
  clearMyAuto();
  ms=ms||MY_TURN_MS;
  var el=ensureMyTimerEl();
  try{ seatTimer(0,ms); }catch(e){}
  if(el){ el.hidden=false; el.classList.remove("urgent"); el.textContent=faNum(Math.ceil(ms/1000)); }
  var t0=Date.now();
  myAutoIv=setInterval(function(){
    if(sess!==G.session||G.turn!==0||!G.started||G.over){ clearMyAuto(); return; }
    var left=Math.max(0,ms-(Date.now()-t0));
    if(el){ el.textContent=faNum(Math.ceil(left/1000)); el.classList.toggle("urgent",left<=5000); }
  },200);
  myAutoT=setTimeout(function(){
    myAutoT=null;
    if(sess!==G.session||G.turn!==0||!G.started||G.over) return;
    try{ if(!$("trumpDlg").hidden||!$("waitDlg").hidden) return; }catch(e){}
    var best=null;
    try{ best=aiChoose(0); }catch(e){ best=null; }
    if(!best){ try{ var v=validCards(0); if(v&&v.length) best=v[0]; }catch(e){} }
    if(!best) return;
    try{ toast("⏱️ انتخاب خودکار هوشمند: "+FA[best.s]+" "+rankFa(best.r)); }catch(e){}
    try{ SFX.turn(); }catch(e){}
    humanPlay(best.id);
  },ms);
}
function seatCenterEl(p){var ids=["seatBottom","seatRight","seatTop","seatLeft"];var s=$(ids[p]);return s?(s.querySelector(".avring")||s):null;}
/* جمع شدن کارت‌های پر به سمت برنده (رفتار حاکم‌شو) — بدون WAAPI تا در همه مرورگرها گیر نکند */
function collectPlayed(w){
  return new Promise(function(res){
    var done=false;function fin(){if(done)return;done=true;res();}
    try{
      var cards=document.querySelectorAll("#centerZone .pcard");if(!cards.length){fin();return;}
      try{SFX.collect();}catch(e){} /* جمع شدن نرم و آرام کارت‌ها */
      var t=seatCenterEl(w);if(!t){fin();return;}
      var tr=t.getBoundingClientRect(),tx=tr.left+tr.width/2,ty=tr.top+tr.height/2;
      Array.prototype.forEach.call(cards,function(el,i){
        try{
          var r=el.getBoundingClientRect();
          var dx=tx-(r.left+r.width/2),dy=ty-(r.top+r.height/2);
          el.style.transition="transform .55s cubic-bezier(.33,.66,.45,1),opacity .55s"; /* لغزش طبیعی، تک‌تک */
          el.style.transitionDelay=(i*70)+"ms"; /* کارت‌ها یکی‌یکی روی هم جمع می‌شوند */
          void el.offsetWidth;
          el.style.transform="translate("+dx+"px,"+dy+"px) scale(.3)";
          el.style.opacity=".15";
        }catch(e){}
      });
      setTimeout(fin,540+cards.length*70+150);
    }catch(e){fin();}
  });
}
/* پخش واقعی کارت‌ها: تک‌تک و نوبتی از دسته به هر صندلی (۵ دور × ۴ نفر) — پشت‌رو هم‌اندازه کارت واقعی، با افکت نرم */
function dealAnim(){
  return new Promise(function(res){
    var done=false;function fin(){if(done)return;done=true;res();}
    try{
      Array.prototype.forEach.call(document.querySelectorAll(".dealcard"),function(x){try{x.remove();}catch(e){}});
      var from=$("deckStack");
      /* شروع پخش از وسط میز (توده طبیعی وسط نمد) + صدای بر زدن */
      try{SFX.shuffle();}catch(e){}
      /* اندازه واقعی کارت همین میز (هر سایزی که کاربر انتخاب کرده) */
      var cw=88,ch=124;
      try{
        var pc=document.querySelector("#hand .card");
        if(pc&&pc.offsetWidth){cw=pc.offsetWidth;ch=pc.offsetHeight;}
        else{if((window.innerWidth||500)<400){cw=72;ch=102;}if(document.body.classList.contains("cs-big")){cw=96;ch=136;}}
      }catch(e){}
      var fz=$("felt");var fr=(fz&&fz.getBoundingClientRect())||(from&&from.getBoundingClientRect());if(!fr||!fr.width){fin();return;}
      var sx=fr.left+fr.width/2-cw/2, sy=fr.top+fr.height/2-ch/2;
      var ids=["seatBottom","seatRight","seatTop","seatLeft"];
      var seq=[];for(var r=0;r<5;r++)for(var p=0;p<4;p++)seq.push(p);
      var n=seq.length;
      if(!n){fin();return;}
      seq.forEach(function(p,ix){
        var el=$(ids[p]);
        var tg=null;
        if(p===0){tg=$("handWrap")||el;}else{tg=el?(el.querySelector(".avring")||el):null;}
        if(!tg){if(--n<=0)fin();return;}
        var gr=tg.getBoundingClientRect();
        var dx=(gr.left+gr.width/2)-(fr.left+fr.width/2),dy=(gr.top+gr.height/2)-(fr.top+fr.height/2);
        var d=document.createElement("div");d.className="cb dealcard "+((DB&&DB.data&&DB.data.back)||"blue");
        d.style.width=cw+"px";d.style.height=ch+"px";
        d.style.left=sx+"px";d.style.top=sy+"px";
        document.body.appendChild(d);
        setTimeout(function(){
          try{
            if(ix%2===0)SFX.deal(); /* پخش آرام: صدای ملایمِ سُر خوردن با هر دو کارت یکی */
            d.style.transition="transform .6s cubic-bezier(.33,.66,.45,1),opacity .6s"; /* پرواز آرام و نرم */
            void d.offsetWidth;
            d.style.transform="translate("+dx+"px,"+dy+"px) rotate("+((ix%2)?6:-6)+"deg)";
            d.style.opacity=".94";
          }catch(e){}
          setTimeout(function(){try{d.remove();}catch(x){} if(--n<=0)fin();},680);
        },ix*130); /* مکث آرام‌تر بین کارت‌ها */
      });
      setTimeout(fin,seq.length*130+1000);
    }catch(e){fin();}
  });
}
/* مراسم آس‌کشی: شروع میز — رو کردن کارت جلوی هر بازیکن تا هرکی آس آورد حاکم شود */
async function aceCeremony(sess){
  var dlg=$("aceDlg");
  var labels=[G.names[0],G.names[1],G.names[2],G.names[3]];
  for(var i=0;i<4;i++){
    var s=$("aceSlot"+i);
    s.querySelector("b").textContent=labels[i]||("بازیکن "+faNum(i+1));
    s.querySelector(".acecard").innerHTML="";
    s.classList.remove("win");
  }
  $("aceMsg").textContent="🃏 آس‌کشی...";
  marquee("🃏 آس‌کشی حاکم...");
  dlg.hidden=false;
  var rot=(Math.random()*4)|0;
  var deck=shuffle(newDeck()),di=0,winner=-1;
  outer:
  while(di<deck.length){
    for(var k=0;k<4;k++){
      if(sess!==G.session||!G.started){dlg.hidden=true;return -1;}
      if(di>=deck.length)break;
      var p=(rot+k)%4,c=deck[di++];
      var slot=$("aceSlot"+p),box=slot.querySelector(".acecard");
      box.innerHTML="";
      var back=document.createElement("div");back.className="cb aceback "+((DB&&DB.data&&DB.data.back)||"blue");box.appendChild(back);
      SFX.deal(); /* گذاشتن کارت: سُر خوردن ملایم */
      await sleep(140);
      if(sess!==G.session||!G.started){dlg.hidden=true;return -1;}
      var f=pcardEl(c);f.classList.add("aceface");box.appendChild(f);
      try{back.remove();}catch(e){}
      SFX.ace();
      await sleep(200);
      if(sess!==G.session||!G.started){dlg.hidden=true;return -1;}
      if(c.r===14){winner=p;break outer;}
    }
  }
  if(winner<0)winner=rot;
  var ws=$("aceSlot"+winner);ws.classList.add("win");
  SFX.trump();
  showAnnounce("👑 حاکم: "+labels[winner],1400);
  marquee("👑 حاکم: "+labels[winner]);
  $("aceMsg").textContent="👑 حاکم: "+labels[winner];
  await sleep(950);
  dlg.hidden=true;
  return winner;
}
var turnRemT=null, turnReminded=false;
function armTurnReminder(){
  /* یادآور نوبت: فقط اگر ۱۰ ثانیه بازی نکرد، بنر کوچک + چیپ پایین می‌آید (حلقه تایمر پاک نمی‌شود) */
  var bb=$("turnBanner"); if(bb){clearTimeout(bb._t);bb.hidden=true;}
  var hh=$("turnHint"); if(hh)hh.hidden=true;
  turnReminded=false;
  if(turnRemT){clearTimeout(turnRemT);turnRemT=null;}
  if(G.turn!==0||!G.started||G.over) return;
  var sess=G.session;
  turnRemT=setTimeout(function(){
    turnRemT=null;
    if(sess!==G.session||G.turn!==0||!G.started||G.over) return;
    if(!$("trumpDlg").hidden||!$("waitDlg").hidden) return;
    turnReminded=true;
    var h=$("turnHint"); if(h)h.hidden=false;
    var b=$("turnBanner"); if(b){ b.hidden=false; clearTimeout(b._t); b._t=setTimeout(function(){ b.hidden=true; },4000); }
    SFX.turn();
  },10000);
}
function bubble(p,text,isEmoji){
  var ids=["seatBottom","seatRight","seatTop","seatLeft"];
  var b=$(ids[p]).querySelector(".bubble");
  b.textContent=text;b.classList.toggle("txt",!isEmoji);b.hidden=false;
  clearTimeout(b._t);b._t=setTimeout(function(){b.hidden=true;},2200);
}
function flyLastChip(us){
  var el=$(us?"sbUs":"sbThem");if(!el)return;
  el.classList.remove("pulse");void el.offsetWidth;el.classList.add("pulse");
}
function kotBurst(){
  var f=$("felt"),d=document.createElement("div");d.className="kotburst";
  var icons=["👑","🪙","🎉","⭐","💰","🏆"];
  for(var i=0;i<36;i++){var s=document.createElement("span");s.textContent=icons[i%icons.length];
    s.style.right=(Math.random()*90)+"%";s.style.top=(30+Math.random()*50)+"%";s.style.animationDelay=(Math.random()*0.5)+"s";d.appendChild(s);}
  f.appendChild(d);setTimeout(function(){d.remove();},2200);
}

/* ---------- flow ---------- */
function humanPlay(id){
  if(G.turn!==0||G.busy||G.over)return;
  var c=null;for(var i=0;i<G.hands[0].length;i++)if(G.hands[0][i].id===id)c=G.hands[0][i];
  if(!c)return;
  if(!isValid(0,c)){toast("باید از خالِ آمده بازی کنی!");tone(220,0.12,"sine",0.04);tone(165,0.16,"sine",0.035,0.1);return;}
  if(G.online){
    for(var k=0;k<G.hands[0].length;k++)if(G.hands[0][k].id===id){G.hands[0].splice(k,1);break;}
    nsend({t:"play",card:id});
    hideTurnNotice();
    G.busy=true;SFX.play();renderHands();
    NET.echoAt=Date.now();
    setTimeout(function(){if(G.online&&NET.echoAt&&Date.now()-NET.echoAt>=3900){NET.echoAt=0;toast("اینترنتت ضعیفه؟ در حال همگام‌سازی... 📡");nsend({t:"sync"});}},4100);
    return;
  }
  if(!G.humanResolve)return;
  hideTurnNotice();
  var r=G.humanResolve;G.humanResolve=null;r(c);
}
function flyCardToCenter(card,fromRect,slotEl,seat){
  /* پرواز طبیعی کارت به وسط میز — قوس ملایم با اوج وسط راه و خوابیدن بانکی روی مقصد */
  return new Promise(function(res){
    var done=false,el=null;
    function fin(){if(done)return;done=true;try{if(el)el.remove();}catch(e){}res();}
    try{
      if(!fromRect||!slotEl||!fromRect.width){fin();return;}
      el=pcardEl(card);
      el.style.visibility="hidden";slotEl.appendChild(el);
      var cr=el.getBoundingClientRect();
      slotEl.removeChild(el);
      if(!cr.width){fin();return;}
      var sr=slotEl.getBoundingClientRect();
      /* مقصد دقیق نشستن نهایی (همان آفست renderCenter) تا آخر پرواز بی‌پرش روی جای خودش بنشیند */
      var pi=G.played.length;
      var fdx=(pi%2?1.5:-1.5),fdy=pi*1;
      if(seat===0){fdy+=-8;}else if(seat===2){fdy+=8;}else if(seat===1){fdx+=-8;}else{fdx+=8;}
      var tx=sr.left+(sr.width-cr.width)/2+fdx,ty=sr.top+(sr.height-cr.height)/2+fdy;
      el.style.visibility="";el.classList.add("flycard");
      el.style.left=fromRect.left+"px";el.style.top=fromRect.top+"px";
      document.body.appendChild(el);
      var dx=tx-fromRect.left,dy=ty-fromRect.top;
      var dist=Math.sqrt(dx*dx+dy*dy);
      var lift=-Math.min(46,Math.max(14,dist*0.12)); /* اوج قوس: دورتر = بالاتر، همیشه ملایم */
      if(el.animate){
        var a=el.animate([
          {transform:"translate(0px,0px) rotate(0deg) scale(0.96)",opacity:1,offset:0},
          {transform:"translate("+(dx*0.38).toFixed(1)+"px,"+(dy*0.38+lift*0.7).toFixed(1)+"px) rotate(0deg) scale(1.03)",opacity:1,offset:0.38},
          {transform:"translate("+(dx*0.72).toFixed(1)+"px,"+(dy*0.72+lift*0.35).toFixed(1)+"px) rotate(0deg) scale(1.01)",opacity:1,offset:0.72},
          {transform:"translate("+dx+"px,"+dy+"px) rotate(0deg) scale(1)",opacity:1,offset:1}
        ],{duration:480,easing:"cubic-bezier(.25,.8,.35,1)"});
        a.onfinish=fin;setTimeout(fin,580);
      }else{
        el.style.transform="rotate(0deg)";
        requestAnimationFrame(function(){requestAnimationFrame(function(){
          try{el.style.transform="translate("+dx+"px,"+dy+"px) rotate(0deg)";}catch(e){}
        });});
        setTimeout(fin,600);
      }
    }catch(e){fin();}
  });
}
async function playOneTurn(p,sess){
  G.turn=p;renderHands();renderCenter();seatTimer(p,MY_TURN_MS); /* قانون ۱۵ ثانیه برای همه صندلی‌ها */
  var card;
  if(p===0&&!G.auto){
    G.busy=false; armTurnReminder(); armMyAuto(sess,MY_TURN_MS);
    card=await new Promise(function(res){G.humanResolve=res;renderHands();});
    if(sess!==G.session)return null;
    if(!card)return null;
    G.busy=true;
    hideMyTimer();
  }else{
    await sleep(Math.min(botDelay(),MY_TURN_MS)); /* سقف ۱۵ ثانیه برای بازی همه — بعدش انتخاب هوشمند */
    if(sess!==G.session)return null;
    card=aiChoose(p);
  }
  var hi=-1;for(var i=0;i<G.hands[p].length;i++)if(G.hands[p][i].id===card.id)hi=i;
  if(hi<0)return null;
  var wasLed=G.played.length?G.played[0].c.s:null;
  var fromRect=null,slotEl=null;
  try{
    if(p===0){var kids=$("hand").children;if(kids[hi])fromRect=kids[hi].getBoundingClientRect();}
    else{var se=$(p===2?"stackTop":(p===1?"stackRight":"stackLeft"));if(se)fromRect=se.getBoundingClientRect();}
    slotEl=({0:$("playedBottom"),1:$("playedRight"),2:$("playedTop"),3:$("playedLeft")})[p];
  }catch(e){}
  G.hands[p].splice(hi,1);seatTimer(-1);hideMyTimer();
  SFX.play();if(card.s===G.trump&&wasLed&&wasLed!==G.trump){SFX.trumpCut();trumpCutFx();} /* افکت برش فقط برای برش واقعی */
  renderHands();renderCenter(); /* دسته‌ها همان لحظه کم می‌شوند */
  if(fromRect&&slotEl&&!G.online){await flyCardToCenter(card,fromRect,slotEl,p);skipLandOnce=true;}
  if(sess!==G.session)return null;
  G.played.push({p:p,c:card});
  renderCenter();
  await sleep(150);
  return card;
}
async function playTrick(sess){
  G.played=[];renderCenter();
  var order=[];for(var i=0;i<4;i++)order.push((G.leader+i)%4);
  for(var k=0;k<4;k++){var c=await playOneTurn(order[k],sess);if(sess!==G.session)return;if(!c)return;if(G.over)return;}
  var w=trickWinner(G.played,G.trump);
  G.leader=w;
  if(isUs(w)){G.tricksUs++;DB.data.xp+=4;}else{G.tricksThem++;}
  var wc=null;for(var j=0;j<G.played.length;j++)if(G.played[j].p===w)wc=G.played[j].c;
  try{var wslot=({0:"playedBottom",1:"playedRight",2:"playedTop",3:"playedLeft"})[w];var wel=wslot&&$(wslot).querySelector(".pcard");if(wel)wel.classList.add("won");}catch(e){} /* درخشش آرام کارت برنده */
  updateScoreMini();renderHands();flyLastChip(isUs(w));
  if(isUs(w))SFX.trickWin();else tone(300,0.2,"sine",0.03,0,"game");
  if(!isUs(w)&&Math.random()<0.10)bubble(w,EMOJI[(Math.random()*EMOJI.length)|0],true);
  await sleep(950); /* مکث آرام تا برنده دیده شود */
  await collectPlayed(w);await sleep(220);
  if(sess!==G.session)return;
  if(G.tricksUs>=G.target||G.tricksThem>=G.target){await endHand(sess);return;}
  if(!G.hands[0].length&&!G.hands[1].length){await endHand(sess);return;}
}
function handPoints(){
  var usW=G.tricksUs>=G.target,kot=(G.tricksUs===0||G.tricksThem===0),hakemUs=isUs(G.hakem);
  var p={usW:usW,kot:kot,label:"",coin:0,troph:0};
  if(usW){
    if(kot){if(hakemUs){p.label="🔥 کوت کردید!";p.coin=3;p.troph=2;}else{p.label="🔥 حاکم‌کوت! افسانه‌ای!";p.coin=4;p.troph=3;}}
    else{if(hakemUs){p.label="🎉 دست را بردید!";p.coin=2;p.troph=1;}else{p.label="👏 حاکم را بردید!";p.coin=3;p.troph=2;}}
  }else{
    if(kot){if(!hakemUs){p.label="💀 کوت شدید...";p.coin=0;p.troph=-1;}else{p.label="💀 حاکم‌کوت شدید...";p.coin=0;p.troph=-2;}}
    else{if(hakemUs){p.label="😞 حاکم بودید و باختید...";p.coin=0;p.troph=-1;}else{p.label="😞 این دست را باختید...";p.coin=1;p.troph=0;}}
  }
  return p;
}
async function endHand(sess){
  G.busy=true;
  var r=handPoints();
  G.hakem=G.leader;
  var li0=leagueIx(DB.data.trophies);
  var mult=(G.mode==="ranked"?2:1)*leagueMeta(li0).mult;
  var baseFee=(G.fee>0?G.fee:50);
  var coins=r.coin*baseFee/100*mult;
  var bonusTxt="";
  if(r.usW){
    DB.data.streak=(DB.data.streak||0)+1;
    var sb=Math.min(DB.data.streak-1,5)*10;
    if(sb>0){coins+=sb;bonusTxt+=" • 🔥 استریک "+faNum(DB.data.streak)+": +"+faNum(sb)+" سکه";}
    var today=new Date().toDateString();
    if(DB.data.firstWin!==today){DB.data.firstWin=today;coins+=100;bonusTxt+=" • 🎁 اولین برد امروز: +۱۰۰ سکه";}
  }else{DB.data.streak=0;}
  coins=Math.round(coins);
  DB.data.coins=Math.max(0,DB.data.coins+coins);
  var td=(G.mode==="ranked"?(r.usW?13:-12):(r.usW?4:-2))+(r.kot?(r.usW?3:-3):0);
  DB.data.trophies=Math.max(0,DB.data.trophies+td);
  if(r.usW){DB.data.wins++;if(r.kot)DB.data.kots++;}else DB.data.loses++;
  if(r.usW){G.scoreUs=(G.scoreUs||0)+1;}else{G.scoreThem=(G.scoreThem||0)+1;}
  updateScoreMini();
  DB.data.games++;DB.data.xp+=r.usW?30:8;
  leagueCelebrate(li0);
  await DB.save();refreshTop();
  if(sess!==G.session)return;
  if(r.usW){kotBurst();}else SFX.lose();
  if(!isUs(G.leader)&&Math.random()<0.5)bubble(G.leader,TAUNTS[(Math.random()*TAUNTS.length)|0],false);
  await sleep(700);
  if(sess!==G.session)return;
  // game over?
  var over=false;
  if(G.mode!=="friend"){
    // single-hand matches in this build: every hand pays out; ranked ladder by trophies
    over=true;
  }
  var dlg=$("endDlg").querySelector(".dlg"); if(dlg){ dlg.classList.remove("won","lost"); dlg.classList.add(r.usW?"won":"lost"); }
  $("endCrown").innerHTML=r.usW?(r.kot?"👑🔥":"🏆"):"💔";
  $("endCrown").className=r.usW?"won-anim":"lost-anim";
  if(r.usW){ SFX.champWin(); winFx(true); if(r.kot) quake(700); } else { winFx(false); }
  $("endTitle").textContent=r.usW?(r.kot?"کوت و تمام! افسانه‌ای!":"برنده شدی قهرمان!"):"باختی... دفعه بعد!";
  $("endDesc").textContent=r.label+" — نتیجه پرها: ما "+faNum(G.tricksUs)+" به "+faNum(G.tricksThem)+" حریف."+bonusTxt;
  $("endReward").hidden=false;
  $("endCoins").textContent=(coins>=0?"+":"")+faNum(coins)+" سکه";
  $("endTroph").textContent=(td>=0?"+":"")+faNum(td);
  $("endNext").textContent="دست بعدی ←";
  $("endMenu").hidden=false;
  $("endDlg").hidden=false;
}
function showAnnounce(txt,ms){
  $("announceTxt").textContent=txt;$("announce").hidden=false;
  clearTimeout(showAnnounce._t);showAnnounce._t=setTimeout(function(){$("announce").hidden=true;},ms||1600);
}
async function startHand(){
  var sess=++G.session;
  G.lastFee=0; /* بازی شروع شد — ورودی مصرف شد */
  G.handNo++;G.tricksUs=0;G.tricksThem=0;G.trump=null;G.played=[];G.over=false;
  if(!G.online)reshuffleBotNames(); /* آفلاین: هر دست اسم‌های تازه */
  G.busy=true;$("endDlg").hidden=true;$("trumpDlg").hidden=true;$("waitDlg").hidden=true;
  var deck=shuffle(newDeck());G.hands=[[],[],[],[]];
  try{SFX.shuffle();}catch(e){}
  for(var i=0;i<5;i++)for(var p=0;p<4;p++)G.hands[p].push(deck.pop());
  G.leader=G.hakem;G.turn=G.hakem;
  sortHand(G.hands[0]);
  updateScoreMini();renderHands();renderCenter();
  marquee("👑 حاکم: "+G.names[G.hakem]+" — در حال پخش کارت‌ها...");
  $("deckCount").textContent=faNum(deck.length);
  SFX.deal();await dealAnim();await sleep(120);
  if(sess!==G.session)return;
  if(G.hakem===0){
    var tp=$("trumpPreview");tp.innerHTML="";
    G.hands[0].forEach(function(c){tp.appendChild(pcardEl(c));});
    $("trumpDlg").hidden=false;
    marquee("👑 تو حاکمی! حکم را انتخاب کن");
    if(DB.data.tut<2){/* آموزش دیگر روی میز نمی‌آید؛ راهنما از منو جداگانه باز می‌شود */}
    var picked=await trumpPick(sess,20);
    if(sess!==G.session)return;
    G.trump=picked||chooseTrumpAI(G.hands[0]);
  }else{
    $("waitTxt").textContent="👑 در حال انتخاب حکم...";
    $("waitDlg").hidden=false;
    marquee("👑 "+G.names[G.hakem]+" دارد حکم را انتخاب می‌کند...");
    await sleep(botDelay()+900);
    if(sess!==G.session)return;
    $("waitDlg").hidden=true;
    G.trump=chooseTrumpAI(G.hands[G.hakem]);
  }
  if(sess!==G.session)return;
  SFX.trumpHit();
  showAnnounce("حکم: "+FA[G.trump]+" "+SYM[G.trump]);
  marquee("حکم: "+FA[G.trump]+" "+SYM[G.trump]+" — شروع با "+G.names[G.leader]);
  for(var j=0;j<8;j++)for(var q=0;q<4;q++)G.hands[q].push(deck.pop());
  G.hands.forEach(sortHand);
  G.leader=G.hakem;$("deckStack").style.display="none";
  updateScoreMini();renderHands();renderCenter();
  await sleep(1200);
  if(sess!==G.session)return;
  /* (آموزش حین بازی حذف شد) */
  while(G.tricksUs<G.target&&G.tricksThem<G.target&&!G.over){
    if(sess!==G.session)return;
    if(!G.hands[0].length&&!G.hands[1].length)break;
    await playTrick(sess);
    if(sess!==G.session)return;
    if(!$("endDlg").hidden||G.over)break;
  }
}
function trumpPick(sess){
  return new Promise(function(res){
    var done=false;
    var ms=MY_TURN_MS;
    var t0=Date.now();
    /* نمایش تایمر حکم + انتخاب خودکار هوشمند بعد از ۱۵ ثانیه */
    try{
      var tt=$("trumpTimer"); if(tt) tt.style.display="block";
      var tf=$("trumpTimerFill"); if(tf){ tf.style.transition="none"; tf.style.width="100%"; void tf.offsetWidth; tf.style.transition="width "+ms+"ms linear"; tf.style.width="0%"; }
    }catch(e){}
    var tick=setInterval(function(){
      try{ var left=Math.max(0,ms-(Date.now()-t0)); var tx=$("trumpTimerTxt"); if(tx) tx.textContent=faNum(Math.ceil(left/1000)); }catch(e){}
    },200);
    function cleanup(){ clearInterval(tick); clearInterval(chk); clearTimeout(autoT); try{ var tt2=$("trumpTimer"); if(tt2) tt2.style.display="none"; }catch(e){} }
    var btns=document.querySelectorAll(".suit-grid button");
    function pick(s,auto){if(done)return;done=true;cleanup();$("trumpDlg").hidden=true;SFX.select();if(auto){try{toast("⏱️ حکم خودکار هوشمند: "+FA[s]+" "+SYM[s]);}catch(e){}}res(s);}
    btns.forEach(function(b){b.onclick=function(){pick(b.dataset.s,false);};});
    var autoT=setTimeout(function(){
      if(done||sess!==G.session||!G.started) return;
      var best=null;
      try{ best=chooseTrumpAI(G.hands[0]); }catch(e){ best=null; }
      pick(best||"S",true);
    },ms);
    var chk=setInterval(function(){ if(sess!==G.session||!G.started){ clearInterval(chk); if(!done){done=true;cleanup();res(null);} } },500);
  });
}

/* ---------- tutorial coach ---------- */
var coachStep=0;
function coach(i){
  coachStep=i;$("coachTxt").textContent=COACH[i]||"";
  $("coach").hidden=false;
  if(DB.data.tut>=2)$("coach").hidden=true;
}
$("coachNext").onclick=function(){SFX.click();coachStep++;
  if(coachStep>=COACH.length){$("coach").hidden=true;DB.data.tut=2;DB.save();}
  else $("coachTxt").textContent=COACH[coachStep];};
$("coachSkip").onclick=function(){SFX.click();$("coach").hidden=true;DB.data.tut=2;DB.save();};

/* ---------- matchmaking + table setup ---------- */
function pickBots(){
  /* ربات آفلاین: جنسیت رندوم، اسم هم‌جنس، آواتار هم‌جنس با اسم */
  var pm=BOT_M.slice(),pf=BOT_F.slice(),names=[],avs=[],lvls=[],gs={};
  for(var i=1;i<4;i++){
    var g=Math.random()<0.5?"f":"m";
    var pool=g==="f"?pf:pm;
    if(!pool.length)pool=(g==="f"?BOT_F:BOT_M).slice();
    var n=pool.splice((Math.random()*pool.length)|0,1)[0];
    gs[i]=botGender(n);names[i]=n;avs[i]=botAvatar(gs[i]);lvls[i]=2+((Math.random()*18)|0);
  }
  G.botG=gs;
  return {names:names,avs:avs,lvls:lvls};
}
/* هر دست آفلاین: ۳ اسم جدید (متفاوت از دست قبل) برای ربات‌ها — هم‌جنس با آواتارشان می‌ماند */
function reshuffleBotNames(){
  if(!G.names||G.names.length<4)return;
  var cur=[G.names[1],G.names[2],G.names[3]];
  var nn=[];
  for(var i=1;i<4;i++){
    var g=(G.botG&&G.botG[i])||botGender(G.names[i]);
    var pool2=(g==="f"?BOT_F:BOT_M).filter(function(x){return cur.indexOf(x)<0&&nn.indexOf(x)<0;});
    if(!pool2.length)pool2=(g==="f"?BOT_F:BOT_M).slice();
    nn[i]=pool2.splice((Math.random()*pool2.length)|0,1)[0];
    if(G.botG)G.botG[i]=g;
  }
  G.names=[G.names[0],nn[1],nn[2],nn[3]];
}
async function startMatch(mode,target,fee){
  var sess=++G.session;
  G.mode=mode;G.target=target;G.fee=fee;
  G.diff=DB.data.diff||"medium";
  if(G.fee>0&&DB.data.coins<fee){
    toast("🎟️ ورودی این میز "+faNum(fee)+" سکه است (موجودی: "+faNum(DB.data.coins)+") — دکمه 🎁 جایزه روزانه را بزن 🪙");
    return;
  }
  if(G.fee>0){DB.data.coins-=fee;}G.lastFee=G.fee>0?fee:0;refreshTop();await DB.save();
  show("finding");$("findAvatars").innerHTML="";$("cancelFind").onclick=function(){bump();if(G.lastFee){DB.data.coins+=G.lastFee;G.lastFee=0;DB.save();refreshTop();toast("ورودی برگشت خورد 🪙");}show("menu");};
  var bots=pickBots();
  G.bots={1:{av:bots.avs[1],lvl:bots.lvls[1]},2:{av:bots.avs[2],lvl:bots.lvls[2]},3:{av:bots.avs[3],lvl:bots.lvls[3]}};
  G.names=[DB.data.name,bots.names[1],bots.names[2],bots.names[3]];
  var msgs=["در حال اتصال به میز...","در حال یافتن حریف...","حریف پیدا شد!"];
  for(var i=1;i<4;i++){
    if(sess!==G.session)return;
    $("findMsg").textContent=msgs[Math.min(i-1,2)];
    await sleep(700);
    if(sess!==G.session)return;
    var img=document.createElement("img");img.src=bots.avs[i];$("findAvatars").appendChild(img);
    tone(600+i*150,0.12,"sine",0.03);
  }
  await sleep(600);
  if(sess!==G.session)return;
  G.scoreUs=0;G.scoreThem=0;G.handNo=0;G.over=false;
  G.started=true;
  show("table");
  $("deckStack").style.display="";
  $("youName").textContent=DB.data.name;
  try{ var _yl2=$("youLeague"); if(_yl2) _yl2.textContent="🏆 "+leagueOf(DB.data.trophies); }catch(e){}
  renderPiles();
  applyTableSkin();
  G.hakem=await aceCeremony(sess);
  if(sess!==G.session)return;
  if(G.hakem<0||G.hakem>3)G.hakem=0;
  /* (پاپ‌آپ آموزش ابتدای میز حذف شد) */
  startHand();
}
function applyTableSkin(){
  var f=$("felt"); if(!f) return;
  var t=DB.data.table;
  f.style.filter=t==="yalda"?"hue-rotate(-30deg) saturate(1.25)":t==="royal"?"hue-rotate(45deg) saturate(1.35)":t==="midnight"?"hue-rotate(140deg) saturate(1.2) brightness(.92)":t==="desert"?"hue-rotate(-70deg) saturate(1.4) brightness(1.05)":"none";
}

/* ---------- screens ---------- */
function show(id){
  ["splash","menu","mode","finding","table"].forEach(function(s){$(s).hidden=(s!==id);});
  try{ refreshMusicBtn(); }catch(e){}
  try{ if(DB.data&&DB.data.music&&DB.data.sound) MUS.start(); }catch(e){}
}
function openOv(id){$(id).hidden=false;} function closeOv(id){$(id).hidden=true;}
document.querySelectorAll(".closeOv").forEach(function(b){b.onclick=function(){SFX.click();b.closest(".overlay").hidden=true;};});

/* menu wiring */
function leagueOk(min){return DB.data.trophies>=min;}
function needLeague(name){toast("این میز "+name+" می‌خواهد (جام تو: "+faNum(DB.data.trophies)+") 🏆");}
function refreshMode(){$("modeLeague").textContent="🏆 لیگ "+leagueOf(DB.data.trophies);$("mOnline").classList.toggle("locked",!leagueOk(100));$("mRanked").classList.toggle("locked",!leagueOk(200));}
$("mOnline").onclick=function(){SFX.click();if(!leagueOk(100)){needLeague("لیگ برنزی");return;}netQueue();};
$("mCasual").onclick=function(){SFX.click();startMatch("casual",G.target,feeFor("casual",G.target));};
$("mRanked").onclick=function(){SFX.click();if(!leagueOk(200)){needLeague("لیگ نقره‌ای");return;}startMatch("ranked",7,500);};
$("modeBack").onclick=function(){SFX.click();show("menu");};
$("playBtnMain").onclick=function(){SFX.click();refreshMode();show("mode");};
$("dorBtn").onclick=function(){SFX.click();refreshMode();show("mode");};
$("dailyRibbon").onclick=function(){SFX.click();openDaily(false);};
$("hallBtn").onclick=function(){SFX.click();openBoard();};
$("friendsBtn").onclick=function(){SFX.click();openFriend();};
$("inviteBtn").onclick=async function(){SFX.click();var url="https://perchance.org/"+window.generatorName;try{if(navigator.share){await navigator.share({title:"دستینو",text:"بیا حکم بازی کنیم! 🃏",url:url});return;}}catch(e){}try{await navigator.clipboard.writeText(url);toast("لینک دعوت کپی شد! 🔗");}catch(x){toast(url);}};
$("unionBtn").onclick=function(){SFX.click();toast("اتحاد به‌زودی می‌آید! 🏰");};
$("vipBtn").onclick=function(){SFX.click();openLeague();};
$("plusTroph").onclick=function(){SFX.click();openBoard();};
$("shopBtn2").onclick=function(){SFX.click();openShop();};
$("profBtn2").onclick=function(){SFX.click();openOv("profSheet");};
$("boardBtn2").onclick=function(){SFX.click();openBoard();};
$("friendBtn").onclick=function(){SFX.click();openFriend();};
$("targetSeg").querySelectorAll("button").forEach(function(b){b.onclick=function(e){
  if(e&&e.stopPropagation)e.stopPropagation();
  $("targetSeg").querySelectorAll("button").forEach(function(x){x.classList.remove("on");});
  b.classList.add("on");G.target=parseInt(b.dataset.v,10);$("winCondLbl").textContent=faNum(G.target)+" دست";$("feeLbl").textContent=feeTxt(feeFor("casual",G.target));SFX.click();};});
$("diffSeg").querySelectorAll("button").forEach(function(b){b.onclick=function(e){
  if(e&&e.stopPropagation)e.stopPropagation();
  $("diffSeg").querySelectorAll("button").forEach(function(x){x.classList.remove("on");});
  b.classList.add("on");G.diff=b.dataset.v;DB.data.diff=G.diff;DB.save();SFX.click();};});
function feeFor(mode,t){return mode==="ranked"?500:0;}
function feeTxt(f){return (!f||f<=0)?"رایگان":faNum(f);}
document.querySelectorAll(".navbtn").forEach(function(b){b.onclick=function(){
  document.querySelectorAll(".navbtn").forEach(function(x){x.classList.remove("on");});b.classList.add("on");SFX.click();
  var n=b.dataset.n;
  if(n==="shop")openShop();else if(n==="board")openBoard();else if(n==="profile")openOv("profSheet");
};}
);
$("profChip").onclick=function(){SFX.click();openOv("profSheet");};
$("plusCoin").onclick=function(e){e.stopPropagation();SFX.click();openDaily(false);};
function refreshDailyBtn(){
  var b=$("dailyBtn");if(!b)return;
  var taken=DB.data&&DB.data.daily===new Date().toDateString();
  b.classList.toggle("claimed",!!taken);
  var dt=$("dailyDot");if(dt)dt.textContent=taken?"✓":"!";
  updateDailyTimer();
}
function dailyLeft(){
  var n=new Date(),t=new Date(n);t.setHours(24,0,0,0);
  var s=Math.max(0,Math.floor((t-n)/1000));
  function p(x){return (x<10?"0":"")+x;}
  return faNum(p((s/3600)|0)+":"+p(((s%3600)/60)|0)+":"+p(s%60));
}
function updateDailyTimer(){
  var tm=$("dailyTimer");if(!tm)return;
  var taken=DB.data&&DB.data.daily===new Date().toDateString();
  if(!taken){tm.style.display="none";return;}
  tm.style.display="block";tm.textContent=dailyLeft()+" مانده تا جایزه بعدی";
}
var dailyTickOn=false;
function dailyTick(){if(dailyTickOn)return;dailyTickOn=true;setInterval(function(){if($("menu").hidden)return;updateDailyTimer();},1000);}
$("dailyBtn").onclick=function(){
  var b=$("dailyBtn");if(b._opening)return;b._opening=true;
  b.classList.add("open");SFX.click();
  try{tone(160,.18,"triangle",.06);setTimeout(function(){tone(660,.25,"sine",.05);},220);}catch(e){}
  setTimeout(function(){b._opening=false;b.classList.remove("open");openDaily(false);},750);};
$("setBtn").onclick=function(){SFX.click();refreshSettingsSound();openOv("setSheet");};
$("helpBtn").onclick=function(){SFX.click();openOv("helpSheet");};
$("soundTgl").onclick=function(){setSound(!DB.data.sound);SFX.click();};
$("soundUiTgl").onclick=function(){DB.data.soundUi=!DB.data.soundUi;$("soundUiTgl").textContent=DB.data.soundUi?"روشن":"خاموش";DB.save();SFX.click();};
$("soundGameTgl").onclick=function(){DB.data.soundGame=!DB.data.soundGame;$("soundGameTgl").textContent=DB.data.soundGame?"روشن":"خاموش";DB.save();SFX.click();};
$("musicTgl").onclick=function(){setMusic(!DB.data.music);SFX.click();};
function segWire(id,fn){var el=$(id);if(!el)return;el.querySelectorAll("button").forEach(function(b){b.onclick=function(){el.querySelectorAll("button").forEach(function(x){x.classList.remove("on");});b.classList.add("on");fn(b.dataset.v);SFX.select();};});}
segWire("cardSizeSeg",function(v){DB.data.cardSize=v;applyCardSize();DB.save();});
segWire("fanSeg",function(v){DB.data.fan=v;applyFan();DB.save();renderHands();});
segWire("flySeg",function(v){DB.data.fly=v;DB.save();});
segWire("fontSeg",function(v){DB.data.font=v;applyFont();DB.save();});
function applyCardSize(){document.body.classList.remove("cs-small","cs-big");if(DB.data.cardSize==="small")document.body.classList.add("cs-small");if(DB.data.cardSize==="big")document.body.classList.add("cs-big");}
function applyFan(){document.body.classList.toggle("fan-row",DB.data.fan==="row");}
function applyFont(){document.body.classList.remove("f-shabnam","f-lalezar");if(DB.data.font==="shabnam")document.body.classList.add("f-shabnam");if(DB.data.font==="lalezar")document.body.classList.add("f-lalezar");}
$("guideBtn").onclick=function(){SFX.click();openOv("guideDlg");};
var mhb=$("menuHelpBtn");if(mhb)mhb.onclick=function(){SFX.click();openOv("helpSheet");};
/* نصب PWA: دکمه منو + هندل beforeinstallprompt کروم */
(function(){
  var deferred=null;
  window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;var b=$("installBtn");if(b)b.textContent="📲 نصب دستینو (آماده!)";});
  window.addEventListener("appinstalled",function(){deferred=null;try{toast("دستینو نصب شد! 🎉");}catch(x){}});
  var ib=$("installBtn");
  if(ib)ib.onclick=function(){
    SFX.click();
    if(deferred){try{var p=deferred.prompt();if(p&&p.catch)p.catch(function(){openOv("installSheet");});deferred=null;var b=$("installBtn");if(b)b.textContent="📲 نصب بازی روی گوشی";return;}catch(x){deferred=null;}}
    openOv("installSheet");
  };
})();
$("speedSeg").querySelectorAll("button").forEach(function(b){b.onclick=function(){
  $("speedSeg").querySelectorAll("button").forEach(function(x){x.classList.remove("on");});b.classList.add("on");
  DB.data.speed=b.dataset.v;DB.save();SFX.click();};});
$("wipeBtn").onclick=async function(){if(confirm("همه‌چیز پاک شود؟")){var keep={sound:DB.data.sound,soundUi:DB.data.soundUi,soundGame:DB.data.soundGame,music:DB.data.music,speed:DB.data.speed,font:DB.data.font,cardSize:DB.data.cardSize,fan:DB.data.fan,fly:DB.data.fly};DB.data=Object.assign(DB.def(),keep);await DB.save();applyAll();refreshTop();toast("از اول شروع کردی!");}};
function applyAll(){applyFont();applyCardSize();applyFan();
  $("soundTgl").textContent=DB.data.sound?"روشن":"خاموش";$("soundUiTgl").textContent=DB.data.soundUi?"روشن":"خاموش";
  $("soundGameTgl").textContent=DB.data.soundGame?"روشن":"خاموش";$("musicTgl").textContent=DB.data.music?"روشن":"خاموش";
  refreshMuteBtn();refreshMusicBtn();
  markSeg("cardSizeSeg",DB.data.cardSize);markSeg("fanSeg",DB.data.fan);markSeg("flySeg",DB.data.fly);markSeg("fontSeg",DB.data.font);
  $("speedSeg").querySelectorAll("button").forEach(function(b){b.classList.toggle("on",b.dataset.v===DB.data.speed);});
}
function markSeg(id,v){var el=$(id);if(!el)return;el.querySelectorAll("button").forEach(function(b){b.classList.toggle("on",b.dataset.v===v);});}
$("leaveBtn").onclick=function(){SFX.click();openOv("pauseDlg");};
$("resumeBtn").onclick=function(){SFX.click();closeOv("pauseDlg");};
$("quitBtn").onclick=function(){SFX.click();closeOv("pauseDlg");openOv("confirmQuitDlg");};
$("quitYesBtn").onclick=function(){SFX.click();closeOv("confirmQuitDlg");doQuitTable();};
$("quitNoBtn").onclick=function(){SFX.click();closeOv("confirmQuitDlg");};
$("cancelBtn").onclick=function(){SFX.click();openOv("confirmQuitDlg");};
async function doQuitTable(){
  var li0q=leagueIx(DB.data.trophies);
  if(G.online){closeOv("pauseDlg");DB.data.loses++;DB.data.streak=0;DB.data.trophies=Math.max(0,DB.data.trophies-2);leagueCelebrate(li0q);await DB.save();refreshTop();netLeave();toast("میز را ترک کردی — باخت ثبت شد");return;}
  bump();G.started=false;closeOv("pauseDlg");
  DB.data.loses++;DB.data.streak=0;DB.data.trophies=Math.max(0,DB.data.trophies-(G.mode==="ranked"?12:2));
  leagueCelebrate(li0q);
  await DB.save();refreshTop();show("menu");
  toast("میز را ترک کردی — باخت ثبت شد");
}
$("boardBtn").onclick=function(){SFX.click();showScores();};
/* منبع واحد صدا و موزیک: دکمه میز و منوی تنظیمات همیشه همگام‌اند */
function refreshSettingsSound(){
  var st=$("soundTgl");if(st)st.textContent=DB.data.sound?"روشن":"خاموش";
  var su=$("soundUiTgl");if(su)su.textContent=DB.data.soundUi?"روشن":"خاموش";
  var sg=$("soundGameTgl");if(sg)sg.textContent=DB.data.soundGame?"روشن":"خاموش";
  var mt=$("musicTgl");if(mt)mt.textContent=DB.data.music?"روشن":"خاموش";
}
function setSound(v){DB.data.sound=!!v;refreshMuteBtn();refreshSettingsSound();if(DB.data.sound)MUS.start();else MUS.stop();DB.save();}
function setMusic(v){DB.data.music=!!v;refreshMusicBtn();refreshSettingsSound();if(DB.data.music)MUS.start();else MUS.stop();DB.save();}
$("muteBtn").onclick=function(){setSound(!DB.data.sound);SFX.click();};
function refreshMusicBtn(){var b=$("musicBtn");if(!b)return;b.classList.toggle("muted",!(DB.data&&DB.data.music));}
$("musicBtn").onclick=function(){setMusic(!DB.data.music);SFX.click();};
$("endNext").onclick=function(){SFX.click();if(G.online){$("endDlg").hidden=true;return;}$("endDlg").hidden=true;startHand();};
$("endMenu").onclick=function(){SFX.click();try{$("endDlg").hidden=true;}catch(e){}if(G.online){netLeave();return;}bump();G.started=false;show("menu");refreshDailyBtn();};
function showScores(){
  var rows=[
    ["شرط پیروزی",faNum(G.target)+" برد"],
    ["پرهای ما / حریف",faNum(G.tricksUs)+" — "+faNum(G.tricksThem)],
    ["حکم",G.trump?(FA[G.trump]+" "+SYM[G.trump]):"—"],
    ["حاکم",G.names[G.hakem]||"—"],
    ["ورودی میز",faNum(G.fee)+" سکه"+(G.mode==="ranked"?" (رقابتی)":"")],
  ];
  $("scoreTable").innerHTML=rows.map(function(r){return "<div>• "+r[0]+": <b style='color:#ffd54a'>"+r[1]+"</b></div>";}).join("");
  openOv("scoreDlg");
}

/* emoji + chat */
$("emojiGrid").innerHTML="";
EMOJI.forEach(function(e){var b=document.createElement("button");b.textContent=e;b.onclick=function(){SFX.click();bubble(0,e,true);if(G.online)nsend({t:"emoji",e:e});closeOv("emojiPanel");};$("emojiGrid").appendChild(b);});
var CHATS=TAUNTS.concat(["حکم لازم!","برش! ✂️","آفرین یارت! 👏","ببخشید! 😅","عهه! 😲"]);
$("chatList").innerHTML="";
CHATS.forEach(function(t){var b=document.createElement("button");b.textContent=t;b.onclick=function(){SFX.click();bubble(0,t,false);if(G.online)nsend({t:"chat",m:t});closeOv("chatPanel");};$("chatList").appendChild(b);});
$("emojiBtn").onclick=function(){SFX.click();openOv("emojiPanel");};
$("chatBtn").onclick=function(){SFX.click();openOv("chatPanel");};
var srt=$("sortBtn");if(srt)srt.onclick=function(){G.sortAsc=!G.sortAsc;sortHand(G.hands[0]);renderHands();SFX.click();};

/* ---------- shop ---------- */
var SHOP={
  coin:[{n:"مشت سکه ۱۰۰۰",p:"soon",img:"src/img/coin.jpg",bonus:"+۲۰۰ جایزه"},{n:"کیسه سکه ۵۰۰۰",p:"soon",img:"src/img/coin.jpg",bonus:"+۱۵۰۰ جایزه",hot:1},{n:"صندوق گنج ۲۰۰۰۰",p:"soon",img:"src/img/chest.jpg",bonus:"+۸۰۰۰ جایزه",hot:1}],
  avatar:AVATARS.map(function(a){return {n:a.n,id:a.id,p:a.p};}),
  card:[{n:"پشت آبی",id:"blue",p:0},{n:"پشت بنفش",id:"purple",p:500},{n:"پشت طلایی",id:"gold",p:2000},{n:"پشت زمردی",id:"emerald",p:1200},{n:"پشت یاقوتی",id:"ruby",p:1800}],
  table:[{n:"میز چوبی",id:"wood",p:0},{n:"میز یلدا",id:"yalda",p:1500},{n:"میز سلطنتی",id:"royal",p:3000},{n:"میز نیمه‌شب",id:"midnight",p:2000},{n:"میز کویر",id:"desert",p:2500}]
};
function cardBackCSS(id){ return id==="blue"?"linear-gradient(135deg,#1d4e89,#0e2a52)":id==="purple"?"linear-gradient(135deg,#7c3aed,#3b1470)":id==="gold"?"linear-gradient(135deg,#ffd54a,#b8860b)":id==="emerald"?"linear-gradient(135deg,#0e9b8f,#043b36)":"linear-gradient(135deg,#c81e3a,#5c0a18)"; }
function tableCSS(id){ return id==="wood"?"#7a5230":id==="yalda"?"#8c1d2f":id==="royal"?"#5b2b8c":id==="midnight"?"#101a3a":"#a35a17"; }
function openShop(){renderShop("coin");openOv("shopSheet");}
$("shopSeg").querySelectorAll("button").forEach(function(b){b.onclick=function(){
  $("shopSeg").querySelectorAll("button").forEach(function(x){x.classList.remove("on");});b.classList.add("on");SFX.click();renderShop(b.dataset.t);};});
function renderShop(t){
  var w=$("shopItems");w.innerHTML="";
  SHOP[t].forEach(function(it){
    var d=document.createElement("div");d.className="shopitem";
    var img=it.img||it.id||"src/img/coin.jpg";
    if(it.hot)d.classList.add("hotdeal");
    if(t==="card"){d.innerHTML="<div class='cb shopback "+it.id+"'></div>";}
    else if(t==="table"){d.innerHTML="<div style='height:54px;border-radius:10px;background:"+tableCSS(it.id)+";border:2px solid #ffd54a;box-shadow:inset 0 0 18px rgba(0,0,0,.5)'></div>";}
    else d.innerHTML="<img src='"+img+"'>";
    var owned=(t==="avatar"&&DB.data.owned.av.indexOf(it.id)>=0)||(t==="card"&&DB.data.owned.back.indexOf(it.id)>=0)||(t==="table"&&DB.data.owned.table.indexOf(it.id)>=0);
    var sel=(t==="avatar"&&DB.data.avatar===it.id)||(t==="card"&&DB.data.back===it.id)||(t==="table"&&DB.data.table===it.id);
    d.innerHTML+="<div>"+it.n+"</div>"+(it.bonus?"<div class='bonus-tag'>"+it.bonus+"</div>":"");
    var b=document.createElement("button");
    if(t==="coin"){b.textContent="خرید 🪙";b.onclick=function(){SFX.coin();toast("🎁 "+it.n+" — "+(it.bonus||"")+": فعلاً از جایزه روزانه سکه بگیر و به‌زودی خرید فعال می‌شود!");openDaily(false);};}
    else if(sel){b.textContent="✓ انتخاب شده";b.className="owned";}
    else if(owned){b.textContent="انتخاب";b.onclick=function(){equip(t,it);};}
    else{b.textContent=faNum(it.p)+" 🪙";b.onclick=function(){buy(t,it);};}
    d.appendChild(b);w.appendChild(d);
  });
}
async function buy(t,it){
  if(DB.data.coins<it.p){toast("سکه‌ات کمه! 🪙");SFX.lose();return;}
  DB.data.coins-=it.p;
  if(t==="avatar")DB.data.owned.av.push(it.id);
  if(t==="card")DB.data.owned.back.push(it.id);
  if(t==="table")DB.data.owned.table.push(it.id);
  equip(t,it);SFX.coin();await DB.save();refreshTop();renderShop(t);
}
async function equip(t,it){
  if(t==="avatar")DB.data.avatar=it.id;
  if(t==="card")DB.data.back=it.id;
  if(t==="table"){DB.data.table=it.id;applyTableSkin();}
  await DB.save();refreshTop();renderShop(t);SFX.click();
}

/* ---------- leaderboard / profile ---------- */
function openBoard(){
  var w=$("boardList");w.innerHTML="";
  var rows=[{n:DB.data.name,t:DB.data.trophies,me:true,av:DB.data.avatar}];
  var pool=["سمیرا","سپهر","هوریه","نیما","مهسا","امیر","سارا","پارسا","نگار","کوروش"];
  pool.forEach(function(n,i){rows.push({n:n,t:1400+((i*137)%500),av:botAvatar(botGender(n))});});
  rows.sort(function(a,b){return b.t-a.t;});
  rows.slice(0,8).forEach(function(r,i){
    var d=document.createElement("div");d.className="boardrow";
    d.innerHTML="<span class='rk'>"+faNum(i+1)+"</span><img src='"+r.av+"'><span>"+r.n+(r.me?" (تو)":"")+"</span><b>🏆 "+faNum(r.t)+"</b>";
    w.appendChild(d);
  });
  openOv("boardSheet");
}
/* ---------- سیستم لیگ: جشن ارتقا/سقوط + شیت جدول لیگ‌ها ---------- */
function leagueCelebrate(li0){
  var now=leagueIx(DB.data.trophies);
  var old=(typeof DB.data.lix==="number")?DB.data.lix:((typeof li0==="number")?li0:now);
  DB.data.lix=now;
  if(now>old){
    var bonus=leagueMeta(now).reward||0;
    if(bonus>0)DB.data.coins+=bonus;
    try{SFX.fanfare();starParty();}catch(e){}
    var pz=$("dailyPrize");
    if(pz){pz.textContent="🏆 ارتقا به لیگ "+LEAGUES[now][1]+" "+leagueMeta(now).icon+"! +"+faNum(bonus)+" سکه";pz.hidden=false;clearTimeout(pz._lt);pz._lt=setTimeout(function(){pz.hidden=true;},3200);}
  }else if(now<old){
    try{toast("به لیگ «"+LEAGUES[now][1]+"» سقوط کردی — بجنگ و برگرد! 💪");}catch(e){}
  }
}
function openLeague(){
  var li=leagueIx(DB.data.trophies),t=DB.data.trophies;
  var nx=LEAGUES[li+1];
  var pct=nx?Math.max(6,Math.min(100,(t-LEAGUES[li][0])/(nx[0]-LEAGUES[li][0])*100)):100;
  var cur=$("leagueCur");
  cur.innerHTML='<div class="lgcur"><span class="lg big">'+leagueMeta(li).icon+'</span><div><b>لیگ '+LEAGUES[li][1]+'</b><div class="muted">🏆 '+faNum(t)+' جام'+(nx?(' — تا «'+nx[1]+'»: '+faNum(nx[0]-t)+' جام دیگر'):' — بالاترین لیگ! افسانه‌ای!')+'</div><div class="lgbar"><div style="width:'+pct+'%"></div></div></div></div>';
  var w=$("leagueLadder");w.innerHTML="";
  for(var i=LEAGUES.length-1;i>=0;i--){
    (function(i){
      var m=leagueMeta(i);
      var d=document.createElement("div");d.className="lgrow"+(i===li?" cur":(i<li?" done":""));
      d.innerHTML='<span class="lg">'+m.icon+'</span><span class="lgn">'+LEAGUES[i][1]+'<small>از '+faNum(LEAGUES[i][0])+' جام • ضریب سکه ×'+m.mult+'</small></span><span class="lgr">'+(m.reward?('+'+faNum(m.reward)+' 🪙'):'—')+'</span><span class="lgst">'+(i===li?'● اینجایی':(i<li?'✓':'🔒'))+'</span>';
      w.appendChild(d);
    })(i);
  }
  $("leaguePerks").textContent='ضریب سکه لیگ تو: ×'+leagueMeta(li).mult+' • بردهای پیاپی: هر برد +۱۰ سکه تا +۵۰ • اولین برد هر روز: +۱۰۰ سکه • جایزه ارتقا به هر لیگ: سکه نقدی!';
  openOv("leagueSheet");
}
$("profSave").onclick=async function(){
  DB.data.name=$("profName").value.trim().slice(0,12)||"بازیکن";
  var em=$("profEmail").value.trim().slice(0,60);
  if(em&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ toast("ایمیل معتبر نیست ✉️"); return; }
  DB.data.email=em;
  await DB.save();refreshTop();closeOv("profSheet");toast("ذخیره شد ✓"+(em?" — پیشرفتت روی ایمیل "+em+" ذخیره شد":""));SFX.click();
};
$("regSave").onclick=async function(){
  var nm=$("regName").value.trim().slice(0,12);
  if(!nm){toast("نام نمایشی را وارد کن ✏️");return;}
  var em=$("regEmail").value.trim().slice(0,60);
  if(em&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast("ایمیل معتبر نیست ✉️");return;}
  DB.data.name=nm;DB.data.email=em;DB.data.regged=1;
  await DB.save();refreshTop();closeOv("regSheet");toast("خوش آمدی "+nm+"! 🎉");SFX.click();
};
$("regGuest").onclick=async function(){DB.data.regged=1;await DB.save();closeOv("regSheet");SFX.click();};
function checkReg(){if(!DB.data.regged){$("regName").value="";$("regEmail").value="";openOv("regSheet");}}
function openProfile(){
  $("profAvatar").src=DB.data.avatar;$("profName").value=DB.data.name;$("profEmail").value=DB.data.email||"";
  $("profStats").textContent="برد "+faNum(DB.data.wins)+" • باخت "+faNum(DB.data.loses)+" • کوت "+faNum(DB.data.kots)+" • لیگ "+leagueOf(DB.data.trophies);
  var w=$("avatarPick");w.innerHTML="";
  AVATARS.forEach(function(it){
    var im=document.createElement("img");im.src=it.id;im.title=it.n+(it.p?" • "+faNum(it.p)+" سکه":" • رایگان");
    if(DB.data.avatar===it.id)im.classList.add("on");
    if(DB.data.owned.av.indexOf(it.id)<0){im.style.opacity=.4;im.onclick=function(){toast("«"+it.n+"» را اول از فروشگاه بخر! 🛍️");SFX.lose();};}
    else im.onclick=function(){DB.data.avatar=it.id;DB.save();$("profAvatar").src=it.id;refreshTop();openProfile();SFX.select();};
    w.appendChild(im);
  });
}

/* ---------- daily reward ---------- */
var dailyPrizes=[100,100,100,200,200,200,500,500,500];
var dailyTiers=[{v:100,r:7},{v:200,r:12},{v:500,r:14}];
var dailyTierSuits=[["S","H","D"],["H","D","C"],["D","C","S"]];
function openDaily(force){
  var today=new Date().toDateString();
  if(!force&&DB.data.daily===today){toast("شما جایزه امروزت رو گرفتی! 🎁 (بعدی: "+dailyLeft()+")");return;}
  SFX.coin();
  var g=$("dailyGrid");g.innerHTML="";$("dailyMsg").textContent="";$("dailyClose").hidden=false;
  if(!$("dailyChest")){ var ch=document.createElement("div"); ch.id="dailyChest"; ch.className="daily-chest"; var sc0=document.querySelector("#dailyBtn .suitcase"); if(sc0)ch.appendChild(sc0.cloneNode(true)); else ch.textContent="🧳"; g.before(ch); }
  var deck=[];
  dailyTiers.forEach(function(t,i){dailyTierSuits[i].forEach(function(s){deck.push({v:t.v,c:{r:t.r,s:s,id:"d"+i+s}});});});
  shuffle(deck);
  var found={},done=false;
  deck.forEach(function(it){
    var d=document.createElement("div");d.className="dcard";d._v=it.v;
    var fl=document.createElement("div");fl.className="dflip";
    var bk=document.createElement("div");bk.className="dback";
    var fc=document.createElement("div");fc.className="dface"+(RED[it.c.s]?" red":"");
    fillCard(fc,it.c);
    var bg=document.createElement("div");bg.className="dbadge";bg.textContent="🪙"+faNum(it.v);fc.appendChild(bg);
    fl.appendChild(bk);fl.appendChild(fc);d.appendChild(fl);
    d.onclick=function(){
      if(done||d.classList.contains("open"))return;
      d.classList.add("open");SFX.click();
      found[it.v]=(found[it.v]||0)+1;
      if(found[it.v]>=3&&!done){done=true;
        Array.prototype.forEach.call(g.children,function(x){if(x._v===it.v)x.classList.add("win");});
        finishDaily(it.v);}
    };
    g.appendChild(d);
  });
  openOv("dailySheet");
}
async function finishDaily(v){
  var today=new Date().toDateString();
  if(DB.data.daily===today){
    if(DB.data.pity!==today){DB.data.pity=today;DB.data.coins+=100;await DB.save();refreshTop();SFX.coin();
      $("dailyMsg").textContent="🪙 ۱۰۰ سکه کمکی گرفتی!";$("dailyClose").hidden=false;}
    else{$("dailyMsg").textContent="فردا دوباره بیا! 🎁";$("dailyClose").hidden=false;}
    return;
  }
  DB.data.coins+=v;DB.data.daily=today;
  await DB.save();refreshTop();refreshDailyBtn();SFX.coin();starParty();
  $("dailyMsg").textContent="🎉 "+faNum(v)+" سکه گرفتی!";
  var pz=$("dailyPrize");pz.textContent="🎉 "+faNum(v)+" سکه جایزه گرفتی! 🪙";pz.hidden=false;
  setTimeout(function(){pz.hidden=true;closeOv("dailySheet");},2600);
}

/* ---------- friends ---------- */
function openFriend(){renderFriend("make");openOv("friendSheet");}
$("friendSeg").querySelectorAll("button").forEach(function(b){b.onclick=function(){
  $("friendSeg").querySelectorAll("button").forEach(function(x){x.classList.remove("on");});b.classList.add("on");SFX.click();renderFriend(b.dataset.t);};});
function renderFriend(t){
  var w=$("friendBody");w.innerHTML="";
  if(t==="make"){
    w.innerHTML="<p class='muted'>میز آنلاین بساز و کد ۴ حرفی را به دوستت بده. با ۲ نفر هم می‌شود شروع کرد (بقیه بازیکن هوشمند):</p><button class='primary' id='friendStart'>ساخت میز آنلاین ⚡</button>";
    $("friendStart").onclick=function(){SFX.click();closeOv("friendSheet");netMkroom();};
  }else{
    w.innerHTML="<p class='muted'>کد دعوت ۴ حرفی را وارد کن:</p><input id='joinCode' maxlength='4' style='width:100%;padding:12px;border-radius:10px;border:1px solid #7c3aed;background:rgba(0,0,0,.4);color:#fff;font-size:20px;text-align:center;letter-spacing:6px'><button class='primary' id='joinGo'>پیوستن</button>";
    $("joinGo").onclick=function(){var c=$("joinCode").value.trim().toUpperCase();if(c.length<4){toast("کد ۴ حرفی وارد کن!");return;}SFX.click();closeOv("friendSheet");netJoin(c);};
  }
}

/* ---------- آنلاین (سرور) ---------- */
var NET={sock:null,seat:-1,code:null,players:[],counts:[0,0,0,0],finding:false,mode:null};
function disp(s){return (s-NET.seat+4)%4;}
function real(d){return (d+NET.seat)%4;}
function pcardOf(id){if(typeof id!=="string"||id.length<2)return null;return {s:id.charAt(0),r:parseInt(id.slice(1),10),id:id};}
function nsend(o){try{if(NET.sock&&NET.sock.readyState===1)NET.sock.send(JSON.stringify(o));}catch(e){}}
function netSock(){
  try{
    if(typeof root!=="undefined"&&root.createServerSocket)return root.createServerSocket();
    if(typeof createServerSocket!=="undefined")return createServerSocket();
  }catch(e){}
  return null;
}
function netOpen(cb){
  try{if(NET.sock&&NET.sock.readyState<=1){cb&&cb();return;}}catch(e){}
  try{if(NET.sock)NET.sock.close();}catch(e){}
  var s=netSock();
  if(!s){toast("اتصال آنلاین در این مرورگر پشتیبانی نمی‌شود");return;}
  NET.sock=s;
  s.addEventListener("open",function(){
    nsend({t:"hi",name:DB.data.name,avatar:DB.data.avatar});
    cb&&cb();
  });
  s.addEventListener("message",function(ev){netMsg(ev.data);});
  s.addEventListener("close",function(ev){
    NET.sock=null;
    if(NET.manual){NET.manual=false;return;}
    if(ev&&ev.code===4403){toast("اتصال سرور فقط روی perchance.org مجاز است");netDown(true);return;}
    if(G.online||NET.finding)netDown(false);
  });
}
function netDown(silent){
  NET.finding=false;
  G.online=false;G.started=false;
  try{if($("endDlg"))$("endDlg").hidden=true;}catch(e){}
  try{if(NET.sock)NET.sock.close();}catch(e){}
  NET.sock=null;
  if(!silent){ show("menu"); openOv("netErr"); }
  else show("menu");
}
function netLeave(){
  try{if($("endDlg"))$("endDlg").hidden=true;}catch(e){}
  try{bump();}catch(e){}
  NET.manual=true; nsend({t:"leave"});
  try{if(NET.sock)NET.sock.close();}catch(e){}
  NET.sock=null;NET.finding=false;NET.mode=null;NET.seat=-1;
  G.online=false;G.started=false;G.busy=false;
  show("menu");try{refreshDailyBtn();}catch(e){}
}
function netFinding(title,code){
  show("finding");
  $("findTitle").textContent=title;
  $("findAvatars").innerHTML="";
  var fc=$("findCode");
  if(code){fc.textContent=code;fc.hidden=false;}else fc.hidden=true;
  $("findMsg").textContent="";
  $("cancelFind").onclick=function(){SFX.click();netLeave();};
  var old=$("findStart");if(old)old.remove();
}
$("netRetry").onclick=function(){ SFX.click(); closeOv("netErr"); var m=NET.mode||"queue"; if(m==="join"&&NET.code) netJoin(NET.code); else if(m==="mk") netMkroom(); else netQueue(); };
$("netHome").onclick=function(){ SFX.click(); closeOv("netErr"); NET.mode=null; show("menu"); };
function netOnlineOK(){ if(typeof navigator!=="undefined"&&navigator.onLine===false){ show("menu"); openOv("netErr"); return false; } return true; }
function netQueue(){
  if(!netOnlineOK())return;
  NET.mode="queue";
  netFinding("در حال یافتن حریف...");
  NET.finding=true;
  netOpen(function(){nsend({t:"queue"});});
}
function netMkroom(){
  if(!netOnlineOK())return;
  NET.mode="mk";
  netOpen(function(){nsend({t:"mkroom"});});
}
function netJoin(code){
  if(!netOnlineOK())return;
  NET.mode="join"; NET.code=code;
  netOpen(function(){nsend({t:"join",code:code});});
}
function netSetupTable(m){
  NET.seat=m.seat;NET.code=m.code;NET.players=m.players;NET.counts=[0,0,0,0];
  NET.finding=false;
  G.online=true;G.mode="online";G.target=7;G.fee=0;
  G.started=true;G.over=false;G.busy=true;G.trump=null;G.played=[];
  G.tricksUs=0;G.tricksThem=0;G.scoreUs=0;G.scoreThem=0;G.hakem=0;G.leader=0;G.turn=-1;G.humanResolve=null;
  G.hands=[[],[],[],[]];
  for(var d=0;d<4;d++){var p=m.players[(m.seat+d)%4];G.names[d]=p.name;}
  G.bots={};
  for(var k=1;k<4;k++){var q=m.players[(m.seat+k)%4];G.bots[k]={av:(q.av&&q.av.indexOf("src/img/")===0)?q.av:AV_N[k%AV_N.length],lvl:q.bot?("سطح "+(2+((k*5)%16))):"آنلاین"};}
  $("youName").textContent=DB.data.name;
  try{ var _yl=$("youLeague"); if(_yl) _yl.textContent="🏆 "+leagueOf(DB.data.trophies); }catch(e){}
  $("deckStack").style.display="none";
  renderPiles();
  show("table");
  applyTableSkin();
  marquee("⚡ به میز آنلاین خوش آمدی!");
  renderHands();renderCenter();updateScoreMini();
}
function netName(d){return G.names[d]||"بازیکن";}
function netSyncCounts(c){for(var d=0;d<4;d++)NET.counts[d]=c[real(d)]||0;}
function netMapScore(m){var even=(NET.seat%2===0);G.tricksUs=even?m.us:m.them;G.tricksThem=even?m.them:m.us;}
function netMsg(data){
  var m;try{m=JSON.parse(typeof data==="string"?data:"");}catch(e){return;}
  if(!m||!m.t)return;
  if(m.t==="queued"){$("findMsg").textContent="در صف هستی... کمی صبر کن ⏳";return;}
  if(m.t==="err"){toast(m.msg||"خطا");if(G.online&&(m.msg||"").indexOf("کارت")>=0)nsend({t:"sync"});return;}
  if(m.t==="bye"){return;}
  if(m.t==="ami"){NET.ami=m;return;}
  if(m.t==="roomcode"){
    netFinding(m.seat===0?"کد میزت را به دوستت بده 👇":"به میز پیوستی! منتظر شروع...",m.code);
    NET.finding=true;NET.seat=m.seat;
    findLobbyAvatars(m.players);
    maybeFindStart(m);
    return;
  }
  if(m.t==="lobby"){findLobbyAvatars(m.players);maybeFindStart(m);return;}
  if(m.t==="room"){netSetupTable(m);return;}
  if(!G.online)return;
  if(m.t==="state"){
    G.trump=m.trump;G.hakem=disp(m.hakem);G.leader=disp(m.turn);
    G.played=(m.played||[]).map(function(pl){return{p:disp(pl.seat),c:pcardOf(pl.id||pl.card)};}).filter(function(x){return x.c;});
    G.hands[0]=(m.hand||[]).map(pcardOf);sortHand(G.hands[0]);
    netSyncCounts(m.counts);netMapScore(m);
    G.turn=disp(m.turn);G.busy=(G.turn!==0);G.humanResolve=null;
    $("trumpDlg").hidden=true;$("waitDlg").hidden=true;
    if(m.phase==="trump"){
      if(disp(m.hakem)===0){
        var tp0=$("trumpPreview");tp0.innerHTML="";
        G.hands[0].forEach(function(c){tp0.appendChild(pcardEl(c));});
        $("trumpDlg").hidden=false;
        trumpPick(G.session,20).then(function(s){if(s&&G.online)nsend({t:"trump",suit:s});});
      }else{
        $("waitTxt").textContent="👑 در حال انتخاب حکم...";
        $("waitDlg").hidden=false;
      }
    }
    updateScoreMini();renderHands();renderCenter();
    try{ if(m.phase==="play"){ if(G.turn===0){ seatTimer(0,MY_TURN_MS); armTurnReminder(); armMyAuto(G.session,MY_TURN_MS); } else { hideMyTimer(); seatTimer(G.turn,MY_TURN_MS); } } }catch(e){}
    return;
  }
  if(m.t==="deal5"){
    G.hands=[m.cards.map(pcardOf),[],[],[]];sortHand(G.hands[0]);
    netSyncCounts(m.counts);
    G.played=[];G.trump=null;G.busy=true;
    G.hakem=disp(m.hakem);
    renderHands();renderCenter();updateScoreMini();
    marquee("👑 حاکم: "+netName(G.hakem));
    if(G.hakem===0){
      var tp=$("trumpPreview");tp.innerHTML="";
      G.hands[0].forEach(function(c){tp.appendChild(pcardEl(c));});
      $("trumpDlg").hidden=false;
      marquee("👑 تو حاکمی! حکم را انتخاب کن");
      trumpPick(G.session,20).then(function(s){if(s&&G.online)nsend({t:"trump",suit:s});});
    }else{
      $("waitTxt").textContent="👑 در حال انتخاب حکم...";
      $("waitDlg").hidden=false;
      marquee("👑 "+netName(G.hakem)+" دارد حکم را انتخاب می‌کند...");
    }
    return;
  }
  if(m.t==="trumpwait"){
    if(G.hakem!==disp(m.hakem)){G.hakem=disp(m.hakem);renderHands();}
    return;
  }
  if(m.t==="trump"){
    $("trumpDlg").hidden=true;$("waitDlg").hidden=true;
    SFX.trumpHit();
    G.trump=m.trump;G.leader=disp(m.leader);
    showAnnounce("حکم: "+FA[m.trump]+" "+SYM[m.trump]);
    marquee("حکم: "+FA[m.trump]+" "+SYM[m.trump]);
    renderHands();
    return;
  }
  if(m.t==="hand"){
    G.hands[0]=m.cards.map(pcardOf);sortHand(G.hands[0]);
    renderHands();
    return;
  }
  if(m.t==="turn"){
    G.played=[];renderCenter();
    netMapScore(m);netSyncCounts(m.counts);
    G.turn=disp(m.turn);
    G.busy=(G.turn!==0);
    updateScoreMini();renderHands();
    try{ if(G.turn===0){ seatTimer(0,MY_TURN_MS); } else { hideMyTimer(); seatTimer(G.turn,MY_TURN_MS); } }catch(e){}
    var nm=netName(G.turn);
    marquee(G.turn===0?"🎯 نوبت توست!":"نوبت "+nm+"...");
    if(G.turn===0){SFX.turn();armTurnReminder();armMyAuto(G.session,MY_TURN_MS);}
    return;
  }
  if(m.t==="played"){
    var nc=pcardOf(m.card);
    var wl=G.played.length?G.played[0].c.s:null; /* خالِ آمده قبل از نشستن این کارت */
    G.played.push({p:disp(m.seat),c:nc});
    if(nc&&G.trump&&nc.s===G.trump&&wl&&wl!==G.trump){SFX.trumpCut();trumpCutFx();} /* فقط برش واقعی */
    if(m.seat===NET.seat)NET.echoAt=0;
    try{ if(disp(m.seat)===0){ hideMyTimer(); var hx=-1; for(var hi=0;hi<G.hands[0].length;hi++){ if(G.hands[0][hi].id===m.card){ hx=hi; break; } } if(hx>=0)G.hands[0].splice(hx,1); } }catch(e){} /* اگر سرور به‌جای من خودکار بازی کرد، کارت را از دستم کم کن */
    if(m.auto&&nc&&disp(m.seat)!==0){ try{ toast("🤖 "+netName(disp(m.seat))+" دیر کرد — انتخاب هوشمند: "+FA[nc.s]+" "+rankFa(nc.r)); }catch(e){} }
    if(m.counts)netSyncCounts(m.counts);
    SFX.play();renderCenter();renderHands();
    return;
  }
  if(m.t==="trick"){
    netMapScore(m);
    var wIsUs=((m.winner%2)===(NET.seat%2));
    try{var ws2=({0:"playedBottom",1:"playedRight",2:"playedTop",3:"playedLeft"})[disp(m.winner)];var we=ws2&&$(ws2).querySelector(".pcard");if(we)we.classList.add("won");}catch(e){}
    try{ hideMyTimer(); seatTimer(-1); }catch(e){}
    updateScoreMini();renderHands();flyLastChip(wIsUs);
    if(wIsUs)SFX.trickWin();else tone(300,0.2,"sine",0.03,0,"game");
    return;
  }
  if(m.t==="handend"){
    try{ hideMyTimer(); seatTimer(-1); }catch(e){}
    netMapScore(m);
    G.hakem=disp(m.hakem);
    netFinish();
    return;
  }
  if(m.t==="chat"){bubble(disp(m.seat),m.txt,!!m.emoji);tone(880,0.09,"sine",0.022);return;}
  if(m.t==="kicked"){
    NET.manual=true;
    try{if(NET.sock)NET.sock.close();}catch(e){}
    NET.sock=null;NET.finding=false;G.online=false;G.started=false;
    toast("⏳ "+(m.msg||"به دلیل عدم فعالیت از میز خارج شدی"));
    marquee("⏳ از میز خارج شدی — دوباره وارد شو");
    show("menu");return;
  }
  if(m.t==="left"){
    if(m.idle){ toast("⏳ "+(m.name||"بازیکن")+" به دلیل عدم فعالیت اخراج شد — بازیکن هوشمند جایش ادامه می‌دهد"); marquee("⏳ "+(m.name||"بازیکن")+" اخراج شد — ادامه با بازیکن هوشمند"); }
    else{ toast("🚪 "+(m.name||"بازیکن")+" از میز رفت — بازیکن هوشمند جایش ادامه می‌دهد"); marquee("🚪 "+(m.name||"بازیکن")+" رفت — ادامه با بازیکن هوشمند"); }
    if(NET.players[m.seat])NET.players[m.seat].bot=true;
    var d0=disp(m.seat);
    if(d0!==0&&G.bots[d0])G.bots[d0].lvl="سطح "+(2+((d0*5)%16));
    renderHands();
    return;
  }
}
var FINDN=["آرزو","dani","سپهر","saba","نگار","Ariya","پارسا","mahsa"];
function findLobbyAvatars(players){
  var w=$("findAvatars");w.innerHTML="";
  for(var i=0;i<4;i++){
    var p=players[i],d=document.createElement("div");d.className="find-seat"+(p?"":" empty");
    var img=document.createElement("img");
    img.src=(p&&p.av&&p.av.indexOf("src/img/")===0)?p.av:("src/img/av"+(4+(i%6))+".svg");
    var nm=document.createElement("small");nm.textContent=p?p.name:(["آرزو","dani","سپهر","saba","نگار","Ariya","پارسا","mahsa"][(Math.random()*8)|0]+" • در راه...");
    d.appendChild(img);d.appendChild(nm);w.appendChild(d);
  }
  var n2=players.filter(function(p){return!!p;}).length;
  $("findMsg").textContent="نفرات: "+faNum(n2)+" از ۴"+(n2>=2?" — می‌توانی شروع کنی (بقیه هوشمند)":" — در حال پیوستن...");
}
function maybeFindStart(m){
  var old=$("findStart");if(old)old.remove();
  var humans=(m.players||[]).filter(function(p){return p&&!p.bot;}).length;
  if(m.seat===0&&humans>=2){
    var b=document.createElement("button");b.id="findStart";b.className="primary";b.textContent="شروع بازی (بقیه هوشمند) ▶";
    b.onclick=function(){SFX.click();nsend({t:"start"});};
    $("findMsg").after(b);
  }
}
async function netFinish(){
  G.busy=true;G.over=false;
  var r=handPoints();
  var li0n=leagueIx(DB.data.trophies);
  var coins=r.coin*G.fee/100*leagueMeta(li0n).mult;
  var bonusTxt="";
  if(r.usW){
    DB.data.streak=(DB.data.streak||0)+1;
    var sbn=Math.min(DB.data.streak-1,5)*10;
    if(sbn>0){coins+=sbn;bonusTxt+=" • 🔥 استریک "+faNum(DB.data.streak)+": +"+faNum(sbn)+" سکه";}
    var todayn=new Date().toDateString();
    if(DB.data.firstWin!==todayn){DB.data.firstWin=todayn;coins+=100;bonusTxt+=" • 🎁 اولین برد امروز: +۱۰۰ سکه";}
  }else{DB.data.streak=0;}
  coins=Math.round(coins);
  DB.data.coins=Math.max(0,DB.data.coins+coins);
  var td=(r.usW?4:-2)+(r.kot?(r.usW?3:-3):0);
  DB.data.trophies=Math.max(0,DB.data.trophies+td);
  if(r.usW){DB.data.wins++;if(r.kot)DB.data.kots++;}else DB.data.loses++;
  if(r.usW){G.scoreUs=(G.scoreUs||0)+1;}else{G.scoreThem=(G.scoreThem||0)+1;}
  updateScoreMini();
  DB.data.games++;DB.data.xp+=r.usW?30:8;
  leagueCelebrate(li0n);
  await DB.save();refreshTop();
  if(r.usW){kotBurst();}
  await sleep(600);
  if(!G.online)return;
  var myTeamEven=(NET.seat%2===0);
  var dlg2=$("endDlg").querySelector(".dlg"); if(dlg2){ dlg2.classList.remove("won","lost"); dlg2.classList.add(r.usW?"won":"lost"); }
  $("endCrown").innerHTML=r.usW?(r.kot?"👑🔥":"🏆"):"💔";
  $("endCrown").className=r.usW?"won-anim":"lost-anim";
  if(r.usW){ SFX.champWin(); winFx(true); if(r.kot) quake(700); } else { SFX.lose(); winFx(false); }
  $("endTitle").textContent=r.usW?(r.kot?"کوت و تمام! افسانه‌ای!":"برنده شدی قهرمان!"):"باختی... دفعه بعد!";
  $("endDesc").textContent=r.label+" — نتیجه پرها: ما "+faNum(G.tricksUs)+" به "+faNum(G.tricksThem)+" حریف."+bonusTxt;
  $("endReward").hidden=false;
  $("endCoins").textContent=(coins>=0?"+":"")+faNum(coins)+" سکه";
  $("endTroph").textContent=(td>=0?"+":"")+faNum(td);
  $("endNext").textContent="ادامه ✓";
  $("endMenu").hidden=false;
  $("endDlg").hidden=false;
}

/* ---------- boot ---------- */
var booted=false;
async function boot(){
  if(booted)return;booted=true;
  await DB.load();
  if(typeof DB.data.coins!=="number"||DB.data.coins<25){DB.data.coins=200;DB.save();}
  if(!DB.data.musicOn30){DB.data.musicOn30=true;DB.data.music=true;DB.save();}
  G.target=7;
  $("feeLbl").textContent=feeTxt(feeFor("casual",G.target));
  G.diff=DB.data.diff||"medium";
  $("diffSeg").querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x.dataset.v===G.diff);});
  refreshTop();
  /* نسخه واقعی لودینگ از GAME_VER رندر می‌شود */
  var vel=document.querySelector("#splash .ver");if(vel)vel.textContent="نسخه "+faNum(GAME_VER)+" • آنلاین و آفلاین هوشمند";
  refreshMuteBtn();
  $("soundTgl").textContent=DB.data.sound?"روشن":"خاموش";
  $("speedSeg").querySelectorAll("button").forEach(function(b){b.classList.toggle("on",b.dataset.v===DB.data.speed);});
  $("youName").textContent=DB.data.name;
  iconize();
  applyAll();
  footRotate();dailyTick();
  /* موزیک با اولین لمس کاربر شروع می‌شود (محدودیت autoplay) + نگهبان خودکار روشن است */
  // اینترو: حداقل ۲.۸ ثانیه، ورود خودکار بدون نیاز به ضربه
  show("splash");
  try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} /* آماده‌سازی زودهنگام موتور صدا */
  try{ MUS.unlocked=true; MUS.start(); }catch(e){} /* تلاش برای شروع موزیک از صفحه لودینگ؛ اگر مرورگر قفل کرده باشد با اولین لمس وصل می‌شود */
  var t0=Date.now(),done=false;
  function enterMenu(){if(done)return;done=true;show("menu");try{MUS.start();}catch(e){}refreshDailyBtn();openProfile();checkDaily();checkReg();}
  try{var te=$("tapEnter");if(te)te.textContent="🎵 بزن تا وارد شی";}catch(e){}
  try{$("splash").addEventListener("pointerdown",function(){ if(done)return; try{clearInterval(iv);}catch(e){} try{musUnlock();}catch(e){} enterMenu(); });}catch(e){} /* تپ روی لودینگ = ورود فوری + شروع موزیک (ژست کاربر قفل صوتی مرورگر را باز می‌کند) */
  var f=0,iv=setInterval(function(){f+=20;if(f>100)f=100;$("loadFill").style.width=f+"%";
    if(f>=100){clearInterval(iv);setTimeout(enterMenu,Math.max(0,2800-(Date.now()-t0)));}},200);
}
var footIx=0,footRotOn=false;
function footRotate(){
  if(footRotOn)return;footRotOn=true;
  var el=$("footTxt"); if(!el) return;
  setInterval(function(){
    if($("menu").hidden) return;
    footIx=(footIx+1)%FOOT.length;
    el.style.animation="none"; void el.offsetWidth; el.style.animation="";
    el.textContent=FOOT[footIx];
  },5000);
}
var ICONS={
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="url(#icgHome)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="icgHome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9ad"/><stop offset="1" stop-color="#ff9a3c"/></linearGradient></defs><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>',
  shop:'<svg viewBox="0 0 24 24" fill="none" stroke="url(#icgShop)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="icgShop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ef9e3"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs><path d="M6 7h15l-1.5 9h-12z"/><path d="M6 7L5 3H2"/><circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/></svg>',
  trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="url(#icgTrophy)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="icgTrophy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#f5b301"/></linearGradient></defs><path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 01-10 0z"/><path d="M7 6H4a1 1 0 00-1 1c0 2.5 2 4 4 4M17 6h3a1 1 0 011 1c0 2.5-2 4-4 4"/></svg>',
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="url(#icgUser)" stroke-width="2.2" stroke-linecap="round"><defs><linearGradient id="icgUser" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8b4fe"/><stop offset="1" stop-color="#f472b6"/></linearGradient></defs><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="#c9b3e8" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/></svg>',
  bolt:'<svg viewBox="0 0 24 24" fill="#ffd54a"><path d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg>',
  bot:'<svg viewBox="0 0 24 24" fill="none" stroke="#37e0c8" stroke-width="2" stroke-linecap="round"><rect x="5" y="9" width="14" height="10" rx="3"/><circle cx="9" cy="14" r="1" fill="#37e0c8"/><circle cx="15" cy="14" r="1" fill="#37e0c8"/><path d="M9 5l1.5 3M15 5l-1.5 3M9 19v2M15 19v2"/></svg>',
  swords:'<svg viewBox="0 0 24 24" fill="none" stroke="#ff8b99" stroke-width="2" stroke-linecap="round"><path d="M4 4l11 11M4 20L15 9M17 3l4 4-2 2-4-4zM17 21l4-4-2-2-4 4z"/></svg>',
  users:'<svg viewBox="0 0 24 24" fill="none" stroke="#37e0c8" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 4-5 6.5-5s5.5 1.5 6.5 5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 15c2.8.2 4.8 1.6 5.5 4.5"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 01-8 8H4l2-3a8 8 0 1115-5z"/></svg>',
  dice:'<svg viewBox="0 0 24 24" fill="none" stroke="#ffd54a" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.4" fill="#ffd54a"/><circle cx="15" cy="9" r="1.4" fill="#ffd54a"/><circle cx="12" cy="12" r="1.4" fill="#ffd54a"/><circle cx="9" cy="15" r="1.4" fill="#ffd54a"/><circle cx="15" cy="15" r="1.4" fill="#ffd54a"/></svg>',
  sort:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M7 4v13M4 14l3 3 3-3M17 20V7M14 10l3-3 3 3"/></svg>',
  board:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  music:'<svg viewBox="0 0 24 24" fill="none" stroke="#ffd54a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
  snd:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></svg>',
  menu:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
};
function refreshMuteBtn(){
  var mb=$("muteBtn");if(!mb)return;
  mb.innerHTML='<span class="ic">'+ICONS.snd+'</span>';
  mb.classList.toggle("muted",!DB.data.sound);
}
function iconize(){
  function set(el,icon,label){
    if(!el) return; el.innerHTML='<span class="ic">'+ICONS[icon]+'</span>'+(label?'<small>'+label+'</small>':'');
  }
  document.querySelectorAll(".navbtn").forEach(function(b){
    var n0=b.dataset.n; set(b,n0==="home"?"home":n0==="shop"?"shop":n0==="board"?"trophy":"user",{home:"خانه",shop:"فروشگاه",board:"رده‌بندی",profile:"پروفایل"}[n0]);
  });
  var so=$("setBtn"); if(so) so.innerHTML='<span class="ic">'+ICONS.gear+'</span>';
  var lb=$("leaveBtn"); if(lb) lb.innerHTML='<span class="ic">'+ICONS.menu+'</span>';
  var bb=$("boardBtn"); if(bb) bb.innerHTML='<span class="ic">'+ICONS.board+'</span>';
  var mb=$("muteBtn"); if(mb) mb.innerHTML='<span class="ic">'+ICONS.snd+'</span>';
  var mub=$("musicBtn"); if(mub) mub.innerHTML='<span class="ic">'+ICONS.music+'</span>';
  var eb=$("emojiBtn"); if(eb) eb.innerHTML='<img src="src/img/emoji-btn.jpg" alt="ایموجی">';
  var cb=$("chatBtn"); if(cb) cb.innerHTML='<span class="ic">'+ICONS.chat+'</span>';
  var sb=$("sortBtn"); if(sb) sb.innerHTML='<span class="ic">'+ICONS.sort+'</span>';
  var oc=$("#playOnlineBtn h3"); if(oc) oc.innerHTML='<span class="ic">'+ICONS.bolt+'</span> بازی آنلاین';
  var cc=$("#playClassicBtn h3"); if(cc) cc.innerHTML='<span class="ic">'+ICONS.bot+'</span> میز آفلاین';
  var rc=$("#rankedBtn h3"); if(rc) rc.innerHTML='<span class="ic">'+ICONS.swords+'</span> رقابتی';
  var fc=$("#friendBtn h3"); if(fc) fc.innerHTML='<span class="ic">'+ICONS.users+'</span> بازی دوستانه';
}
function checkDaily(){
  /* فقط دکمه/تایمر را به‌روز کن — شیت فقط با ضربه کاربر باز می‌شود */
  refreshDailyBtn();updateDailyTimer();
}
// nav profile opens with refresh
document.addEventListener("click",function(e){
  var n=e.target.closest&&e.target.closest('.navbtn[data-n="profile"]');
  if(n)openProfile();
});
window.addEventListener("DOMContentLoaded",boot);
if(document.readyState!=="loading")boot();
window.__dastino={get NET(){return NET;},get G(){return G;},get DB(){return DB;},nsend:nsend,cardEl:cardEl,pcardEl:pcardEl,trumpPick:trumpPick,botGender:botGender,botAvatar:botAvatar,leagueCelebrate:leagueCelebrate,openLeague:openLeague,leagueIx:leagueIx,leagueMeta:leagueMeta,armMyAuto:function(s,ms){return armMyAuto(s,ms);},hideMyTimer:function(){return hideMyTimer();},humanPlay:humanPlay,aiChoose:aiChoose};
})();
