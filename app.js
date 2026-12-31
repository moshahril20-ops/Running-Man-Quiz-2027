"use strict";
const ADMIN = "601167877639";
const TOTAL = 50, SECONDS = 15, COOLDOWN = 120000;
const WIN_IDS = ["RM27010001","RM27010002","RM27010003","RM27010004","RM27010005","RM27010006","RM27010007","RM27010008","RM27010009","RM27010010"];
let game=[], at=0, score=0, left=SECONDS, tick=null, locked=false, soundOn=false, currentVideo=0;
const runningVideos=["assets/running-man-moments.mp4","assets/running-man-moments-2.mp4"];

function safeGet(key){try{return localStorage.getItem(key)}catch(_){return null}}
function safeSet(key,value){try{localStorage.setItem(key,String(value))}catch(_){}}
function show(id){
  document.querySelectorAll(".screen").forEach(x=>x.classList.remove("active"));
  const target=document.getElementById(id); if(target) target.classList.add("active");
  const music=document.getElementById("menuAudio"), video=document.getElementById("runningVideo");
  if(id==="menu" && soundOn) music.play().catch(()=>{});
  else music.pause();
  if(id!=="moments") video.pause();
}
function toggleSound(){
  const audio=document.getElementById("menuAudio"); soundOn=!soundOn;
  document.getElementById("soundBtn").textContent=soundOn?"🔊 SOUND: ON":"🔇 SOUND: OFF";
  if(soundOn) audio.play().catch(()=>{soundOn=false;document.getElementById("soundBtn").textContent="🔇 SOUND: OFF";showNotice("Fail muzik tidak dijumpai. Kuiz masih boleh dimainkan.");});
  else audio.pause();
}
function playSFX(id){const a=document.getElementById(id);if(!a)return;try{a.currentTime=0;a.play().catch(()=>{});}catch(_){}}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function validQuestion(q){return q && typeof q.q==="string" && Array.isArray(q.options) && q.options.length===4 && Number.isInteger(q.correct) && q.correct>=0 && q.correct<4;}
function startQuiz(){
  const until=Number(safeGet("rmCooldown")||0), remain=until-Date.now();
  if(remain>0){showNotice("Sila tunggu "+Math.ceil(remain/1000)+" saat sebelum cuba lagi.");return;}
  if(!window.QUESTION_BANK){showNotice("questions.js tidak berjaya dimuatkan. Pastikan ia berada dalam folder yang sama dengan index.html.");return;}
  const bank=window.QUESTION_BANK;
  if(!["easy","medium","hard"].every(k=>Array.isArray(bank[k]) && bank[k].every(validQuestion))){
    showNotice("Format bank soalan tidak sah. Semak fail questions.js.");return;
  }
  const used=new Set();
  function take(list,n){return shuffle(list).filter(q=>{const k=q.q.trim().toLowerCase().replace(/\s+/g," ");if(used.has(k))return false;used.add(k);return true;}).slice(0,n);}
  const easy=take(bank.easy,15), medium=take(bank.medium,15), hard=take(bank.hard,20);
  if(easy.length!==15||medium.length!==15||hard.length!==20){showNotice("Bank soalan mesti mempunyai sekurang-kurangnya 15 mudah, 15 sederhana dan 20 susah yang unik.");return;}
  game=[...easy,...medium,...hard];at=0;score=0;show("quiz");render();
}
function render(){
  clearInterval(tick);locked=false;left=SECONDS;
  const q=game[at];
  document.getElementById("progress").textContent=`Soalan ${at+1}/${TOTAL}`;
  document.getElementById("level").textContent=q.level||"";
  document.getElementById("clock").textContent=left+"s";
  document.getElementById("score").textContent="Jawapan betul: "+score;
  document.getElementById("question").textContent=q.q;
  const feedback=document.getElementById("feedback");feedback.textContent="";feedback.className="center";
  const area=document.getElementById("answers");area.replaceChildren();
  q.options.forEach((value,index)=>{const b=document.createElement("button");b.className="answer";b.textContent=String.fromCharCode(65+index)+". "+value;b.addEventListener("click",()=>choose(index));area.appendChild(b);});
  tick=setInterval(()=>{left--;document.getElementById("clock").textContent=left+"s";if(left<=0){locked=true;playSFX("soundSalah");finish("Masa tamat.");}},1000);
}
function choose(index){
  if(locked)return;locked=true;clearInterval(tick);
  document.querySelectorAll(".answer").forEach(b=>b.disabled=true);
  if(index!==game[at].correct){playSFX("soundSalah");finish("Jawapan tidak tepat.");return;}
  playSFX("soundBetul");score++;
  const f=document.getElementById("feedback");f.textContent="✓ JAWAPAN BETUL!";f.className="center win";
  setTimeout(()=>{at++;if(at===TOTAL)win();else render();},650);
}
function finish(reason){
  clearInterval(tick);safeSet("rmCooldown",Date.now()+COOLDOWN);
  document.getElementById("resultTitle").textContent="PERMAINAN TAMAT";
  document.getElementById("resultText").textContent=reason+" Markah: "+score+"/50. Cuba lagi selepas 2 minit.";
  document.getElementById("prize").hidden=true;show("result");
}
function win(){
  clearInterval(tick);const id=WIN_IDS[Math.floor(Math.random()*WIN_IDS.length)];
  document.getElementById("resultTitle").textContent="TAHNIAH!";
  document.getElementById("resultText").textContent="Anda berjaya menjawab 50 soalan daripada mudah hingga susah!";
  document.getElementById("winId").textContent=id;document.getElementById("prize").hidden=false;
  const message=`Assalamualaikum admin. Saya berjaya menjawab 50 soalan Running Man Quiz 2027. Saya ingin menuntut hadiah RM10. ID WIN: ${id}`;
  document.getElementById("claim").onclick=()=>window.open("https://wa.me/"+ADMIN+"?text="+encodeURIComponent(message),"_blank","noopener");
  show("result");
}
function showNotice(message){
  const box=document.createElement("div");box.textContent=message;
  Object.assign(box.style,{position:"fixed",top:"40%",left:"8%",width:"84%",padding:"18px",background:"#0756c9",color:"white",textAlign:"center",borderRadius:"15px",fontSize:"16px",zIndex:"99999",boxShadow:"0 4px 15px #000"});
  document.body.appendChild(box);setTimeout(()=>box.remove(),3500);
}
function changeVideo(){
  const video=document.getElementById("runningVideo");video.pause();video.src=runningVideos[currentVideo];video.load();
  document.getElementById("videoNumber").textContent=`Video ${currentVideo+1} / ${runningVideos.length}`;
}
function nextVideo(){currentVideo=(currentVideo+1)%runningVideos.length;changeVideo();}
function previousVideo(){currentVideo=(currentVideo-1+runningVideos.length)%runningVideos.length;changeVideo();}
document.addEventListener("click",e=>{if(e.target.closest("button"))playSFX("buttonSound");});
