/* เสียงประกอบ + เพลงเบาๆ สร้างสดด้วย Web Audio (ไม่มีไฟล์เสียง ไม่ต้องโหลดเพิ่ม)
   โหมด: 'off' ปิด · 'sfx' เฉพาะเสียงกด · 'all' เสียง+เพลง  (ค่าเริ่มต้น: เสียงกดอย่างเดียว) */
const SND={ctx:null,mode:localStorage.getItem('sound')||'sfx',music:null,scene:'city',gest:false,whooshBuf:null};
const sndUnlock=e=>{ if(e&&(!e.isTrusted||(e.type==='click'&&!(e.target&&e.target.closest&&e.target.closest('button,.btn,a,.walker'))))) return; SND.gest=true; document.removeEventListener('click',sndUnlock,{capture:true}); document.removeEventListener('keydown',sndUnlock,{capture:true}); };
document.addEventListener('click',sndUnlock,{capture:true,passive:true});
document.addEventListener('keydown',sndUnlock,{capture:true,passive:true});
function sndCtx(){ if(!SND.gest&&!(navigator.userActivation&&navigator.userActivation.hasBeenActive)) return null; if(!SND.ctx){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return null; SND.ctx=new A(); SND.master=SND.ctx.createGain(); SND.master.gain.value=.5; SND.master.connect(SND.ctx.destination); } if(SND.ctx.state==='suspended') SND.ctx.resume(); return SND.ctx; }
function sndTone(f,t0,d,type,vol,dest){ const c=SND.ctx, o=c.createOscillator(), g=c.createGain(); o.type=type||'sine'; o.frequency.value=f; g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(vol||.2,t0+.012); g.gain.exponentialRampToValueAtTime(.0001,t0+d); o.connect(g); g.connect(dest||SND.master); o.start(t0); o.stop(t0+d+.05); }
function sfx(k){ if(SND.mode==='off') return; if(!SND.ctx){ if(SND.gest&&!SND._init&&!(typeof FX3D!=='undefined'&&FX3D.flying)){ SND._init=1; setTimeout(()=>{ SND._init=0; sndCtx(); },60); } return; } const c=SND.ctx; if(c.state==='suspended') c.resume(); const t=c.currentTime;
  if(k==='click') sndTone(880,t,.06,'triangle',.08);
  else if(k==='coin'){ sndTone(988,t,.09,'square',.07); sndTone(1319,t+.08,.22,'square',.07); }
  else if(k==='pop'){ [523,659,784,1047].forEach((f,i)=>sndTone(f,t+i*.06,.25,'triangle',.12)); }
  else if(k==='whoosh'){ if(!SND.whooshBuf){ const len=Math.floor(c.sampleRate*.45), b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/len); SND.whooshBuf=b; } const n=c.createBufferSource(); n.buffer=SND.whooshBuf; const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.setValueAtTime(300,t); f.frequency.exponentialRampToValueAtTime(2200,t+.22); f.frequency.exponentialRampToValueAtTime(400,t+.45); const g=c.createGain(); g.gain.value=.25; n.connect(f); f.connect(g); g.connect(SND.master); n.start(t); }
  else if(k==='ok'){ sndTone(660,t,.12,'sine',.15); sndTone(990,t+.1,.25,'sine',.15); }
  else if(k==='no'){ sndTone(330,t,.18,'sine',.12); sndTone(247,t+.14,.3,'sine',.12); }
  else if(k==='mail') { sndTone(1175,t,.15,'sine',.1); sndTone(1568,t+.12,.3,'sine',.1); }
}
/* เพลง: วนทำนองเพนทาโทนิกสั้นๆ ตามฉาก (เมืองสดใส · บ้านอบอุ่น · หอเกียรติยศสง่า) + ธีมเทศกาลเปลี่ยนเสียงเครื่องดนตรี */
const SND_SONG={city:{bpm:108,root:261.6,seq:[0,2,4,7,4,2,9,7, 0,4,7,9,7,4,2,0],bass:[0,0,5,5,3,3,4,4]},
  home:{bpm:84,root:220,seq:[0,4,7,4,9,7,4,2, 0,2,4,7,4,2,0,-1],bass:[0,0,3,3,5,5,4,4]},
  hall:{bpm:96,root:196,seq:[0,7,12,7,9,7,4,7, 0,4,7,12,11,7,4,2],bass:[0,0,5,5,0,0,4,4]}};
function sndMusic(on){ if(SND.music){ clearInterval(SND.music.iv); try{ SND.music.g.gain.linearRampToValueAtTime(0,SND.ctx.currentTime+.4); }catch(e){} SND.music=null; }
  if(!on||SND.mode!=='all') return; const c=sndCtx(); if(!c) return;
  const S=SND_SONG[SND.scene]||SND_SONG.city, g=c.createGain(); g.gain.value=0; g.gain.linearRampToValueAtTime(.35,c.currentTime+1); g.connect(SND.master);
  const step=60/S.bpm/2, semi=n=>S.root*Math.pow(2,n/12), th=typeof THEME!=='undefined'&&THEME?THEME.k:null, lead=th==='christmas'?'triangle':th==='halloween'?'sawtooth':'sine';
  let i=0, next=c.currentTime+.1;
  const sched=()=>{ while(next<c.currentTime+.4){ const n=S.seq[i%S.seq.length]; if(n>=0) sndTone(semi(n+12),next,step*1.6,lead,th==='halloween'?.04:.07,g);
      if(th==='christmas'&&i%4===2) sndTone(semi(n+24),next,.4,'sine',.04,g);   // เสียงกระดิ่ง
      if(i%2===0){ const b=S.bass[(i/2|0)%S.bass.length]; sndTone(semi(b-12),next,step*1.9,'triangle',.08,g); }
      i++; next+=step; } };
  sched(); SND.music={iv:setInterval(sched,150),g}; }
function sndSetMode(m){ SND.mode=m; localStorage.setItem('sound',m); sndMusic(m==='all'); }
function sndScene(s){ SND.scene=s; if(SND.mode==='all'&&SND.ctx) sndMusic(true); }
// เสียงกดปุ่มทั่วไป + เริ่มเพลงหลังผู้ใช้แตะครั้งแรก (เบราว์เซอร์ไม่ให้เล่นเสียงเองก่อน)
document.addEventListener('pointerdown',e=>{ const b=e.target.closest&&e.target.closest('button,.btn,a.hudbtn,.links a'); if(b) sfx('click'); if(SND.mode==='all'&&!SND.music) sndMusic(true); },{passive:true});
document.addEventListener('visibilitychange',()=>{ if(document.hidden) sndMusic(false); else if(SND.mode==='all'&&SND.ctx) sndMusic(true); });
