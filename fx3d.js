/* เอฟเฟกต์ 3 มิติด้วย three.js (ชั้นบางๆ ทับหน้าจอ ไม่แตะแผนที่/การกดตึก)
   1) บินผ่านก้อนเมฆ: ตอนเปลี่ยนโหมด เมือง/บ้าน/หอเกียรติยศ และตอนกระโดดไปเมืองไกล (บังจังหวะวาดแผนที่ใหม่ จอไม่ดูสะดุด)
   2) หิมะ/ฝนแบบมีมิติ: ใกล้-ไกลตกเร็วช้าต่างกัน และเลื่อนตามกล้องนิดๆ (การ์ดจอวาดทีเดียวหลายพันเม็ด)
   3) พลุกระดาษ 3 มิติ: ตอนเปิดบริษัทใหม่ ลูกบ้านย้ายเข้า และทำภารกิจครบ
   เครื่องที่ไม่รองรับ WebGL หรือโหลดไม่สำเร็จ ใช้เอฟเฟกต์แบบเดิมอัตโนมัติ */
const FX3D={T:null,ready:false,jobs:new Set(),wx:null};
const fxW=()=>typeof VPW!=='undefined'?VPW:innerWidth, fxH=()=>typeof VPH!=='undefined'?VPH:innerHeight;
function fx3dLoad(){ if(window.LITE||window.LOWEND) return Promise.resolve(null);   // โหมดประหยัด/มือถือรุ่นเริ่มต้น: ไม่โหลด three.js (เมฆ/พลุ ใช้แบบธรรมดาแทน)
  if(FX3D.p) return FX3D.p;
  FX3D.p=(async()=>{ try{ const c=document.createElement('canvas'); if(!(c.getContext('webgl2')||c.getContext('webgl'))) return null;
      if(matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
      const T=await import('./vendor/three.module.min.js'); FX3D.T=T;
      await new Promise(res=>setTimeout(res,0));   // แยก task parse module ออกจาก WebGL context init
      const w=fxW(), h=fxH();
      const r=new T.WebGLRenderer({alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'}); r.setPixelRatio(Math.min(w<700?1:1.5,devicePixelRatio||1)); r.setSize(w,h); r.setClearColor(0,0);
      r.domElement.id='fx3d'; r.domElement.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:45;display:none';
      document.body.appendChild(r.domElement); FX3D.r=r;
      FX3D.scene=new T.Scene(); FX3D.cam=new T.PerspectiveCamera(60,w/h,.1,300);
      addEventListener('resize',()=>{ const rw=fxW(), rh=fxH(); r.setSize(rw,rh); FX3D.cam.aspect=rw/rh; FX3D.cam.updateProjectionMatrix(); });
      document.addEventListener('visibilitychange',()=>{ if(!document.hidden) fx3dKick(); });
      // การ์ดจอรีเซ็ต (มือถือสลับแอปนานๆ): หยุดวาด แล้วสร้างของใหม่เมื่อกลับมา
      r.domElement.addEventListener('webglcontextlost',e=>{ e.preventDefault(); FX3D.lost=true; if(FX3D.raf){ cancelAnimationFrame(FX3D.raf); FX3D.raf=0; } if(FX3D.tid){ clearTimeout(FX3D.tid); FX3D.tid=0; } },false);
      r.domElement.addEventListener('webglcontextrestored',()=>{ FX3D.lost=false; FX3D.ctex=null; FX3D.cloud=null; const k=FX3D.wx&&FX3D.wx.kind; FX3D.wx=null; FX3D.jobs.clear(); if(k) fx3dWeather(k); },false);
      FX3D.ready=true;
      setTimeout(()=>{ try{ if(FX3D.ready&&!FX3D.cloud&&!FX3D.lost) fx3dCloudPrep(0xffffff); }catch(e){} },450);
      return FX3D; }catch(e){ console.warn('fx3d',e&&e.message); return null; } })();
  return FX3D.p; }
const fx3dReady=()=>FX3D.ready;
/* วงรอบวาด: ทำงานเฉพาะตอนมีเอฟเฟกต์อยู่ ไม่มีก็หยุด · ถ้ามีแค่หิมะ/ฝนใช้ timer แทน 60Hz RAF เปล่า */
const fx3dShow=v=>{ if(FX3D.shown!==v){ FX3D.shown=v; FX3D.r.domElement.style.display=v?'block':'none'; } };
function fx3dKick(){ if(!FX3D.ready||FX3D.raf||FX3D.tid||FX3D.lost) return; let last=performance.now();
  const sched=()=>{ const wxOnly=FX3D.jobs.size===1&&FX3D.wx&&FX3D.jobs.has(FX3D.wx.job);
    if(wxOnly){ FX3D.tid=setTimeout(()=>{ FX3D.tid=0; if(!FX3D.raf&&!FX3D.lost) FX3D.raf=requestAnimationFrame(tick); },fxW()<700?100:32); }
    else if(fxW()<700){ FX3D.tid=setTimeout(()=>{ FX3D.tid=0; if(!FX3D.raf&&!FX3D.lost) FX3D.raf=requestAnimationFrame(tick); },34); }
    else FX3D.raf=requestAnimationFrame(tick); };
  const tick=now=>{ FX3D.raf=0; if(document.hidden||!FX3D.jobs.size||FX3D.lost){ fx3dShow(false); return; }
    const dt=Math.min(.08,(now-last)/1000); last=now; fx3dShow(true);
    FX3D.jobs.forEach(j=>{ if(j.step(dt,now)===false){ FX3D.jobs.delete(j); j.done&&j.done(); } });
    FX3D.r.render(FX3D.scene,FX3D.cam); if(FX3D.jobs.size) sched(); else fx3dShow(false); };
  FX3D.raf=requestAnimationFrame(tick); }
/* ภาพเมฆนุ่มๆ (วาดเองบนผืนผ้าใบ ไม่ใช้ไฟล์ภาพ) */
function fx3dCloudTex(){ if(FX3D.ctex) return FX3D.ctex; const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d');
  [[64,70,46],[40,76,30],[88,74,32],[60,52,30],[80,56,24]].forEach(([x,y,r])=>{ const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.6,'rgba(255,255,255,.85)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); });
  const t=new FX3D.T.CanvasTexture(c); t.colorSpace=FX3D.T.SRGBColorSpace; return FX3D.ctex=t; }
/* 1) บินผ่านเมฆ: แคช InstancedMesh + cover ไว้ใช้ซ้ำ (ไม่ compile shader ใหม่ทุกครั้งที่สลับโหมด) */
function fx3dCloudPrep(tint){ if(FX3D.cloud||!FX3D.ready) return FX3D.cloud; const T=FX3D.T, S=FX3D.scene;
  const tex=fx3dCloudTex(), g=new T.Group(), N=fxW()<700?18:70;
  const cm=new T.MeshBasicMaterial({map:tex,color:tint,transparent:true,depthWrite:false,opacity:0}), cg=new T.PlaneGeometry(1,1), im=new T.InstancedMesh(cg,cm,N), d=new T.Object3D(), C=[];
  for(let i=0;i<N;i++){ const z=-6-Math.random()*70, sp=4+Math.random()*9, k=5+Math.random()*9; C.push({x:(Math.random()-.5)*sp*2.2,y:(Math.random()-.5)*sp*1.4,z,k,r:Math.random()*6.28}); }
  C.sort((a,b)=>a.z-b.z).forEach((c,i)=>{ d.position.set(c.x,c.y,c.z); d.rotation.set(0,0,c.r); d.scale.set(c.k,c.k*.62,1); d.updateMatrix(); im.setMatrixAt(i,d.matrix); });
  im.instanceMatrix.needsUpdate=true; g.add(im);
  const cover=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshBasicMaterial({color:tint,transparent:true,opacity:0,depthWrite:false})); cover.position.z=-3; cover.renderOrder=9;
  g.visible=false; cover.visible=false; S.add(g); S.add(cover);
  FX3D.cloud={g,cm,cover};
  try{ FX3D.r.compile(S,FX3D.cam); }catch(e){}
  return FX3D.cloud; }
function fx3dClouds(mid,opt){ if(!FX3D.ready||FX3D.flying) return null; opt=opt||{}; const cam=FX3D.cam;
  FX3D.flying=true; if(typeof sfx==='function') sfx('whoosh'); const dur=opt.dur||(fxW()<700?700:1200), tint=opt.night?0x9aa6c8:0xffffff;
  const {g,cm,cover}=fx3dCloudPrep(tint);
  cm.color.setHex(tint); cm.opacity=0; cover.material.color.setHex(tint); cover.material.opacity=0; g.rotation.z=0; g.visible=true; cover.visible=true;
  if(FX3D.wx) FX3D.wx.pts.visible=false;
  cam.position.set(0,0,10); cam.rotation.set(0,0,0);
  if(FX3D.tid){ clearTimeout(FX3D.tid); FX3D.tid=0; }
  let t0=null, fired=false;
  return new Promise(res=>{ const job={step:(dt,now)=>{ if(t0==null) t0=now; const p=Math.min(1,(now-t0)/dur), e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
      cam.position.z=10-e*72; cam.position.x=Math.sin(p*3.1)*1.2; cam.rotation.z=Math.sin(p*3.14)*.06;
      const a=p<.42?p/.42:p>.58?(1-p)/.42:1; cm.opacity=Math.max(0,Math.min(1,a*1.15)); g.rotation.z+=dt*.05;
      cover.material.opacity=Math.max(0,1-Math.abs(p-.5)/.12)*.96; cover.position.z=cam.position.z-3;
      if(!fired&&p>=.5){ fired=true; if(mid) setTimeout(()=>{ try{ mid(); }catch(e){ console.warn(e); } },fxW()<700?18:0); }
      return p<1; }, done:()=>{ g.visible=false; cover.visible=false; FX3D.flying=false; if(FX3D.wx&&!FX3D.wx.paused) FX3D.wx.pts.visible=true; res(); } };
    FX3D.jobs.add(job); fx3dKick(); }); }
/* พัก/กลับมาแสดงหิมะ/ฝน 3D โดยไม่ทำลาย shader/geometry (ไม่เสียเวลา compile GLSL ใหม่ตอนสลับโหมด) */
function fx3dWeatherPause(paused){ if(!FX3D.wx) return; FX3D.wx.paused=!!paused;
  if(paused){ FX3D.wx.pts.visible=false; FX3D.jobs.delete(FX3D.wx.job); if(!FX3D.jobs.size) fx3dShow(false); }
  else { if(!FX3D.flying) FX3D.wx.pts.visible=true; FX3D.jobs.add(FX3D.wx.job); fx3dKick(); } }
/* 2) หิมะ/ฝน มีมิติ (kind: 'snow' | 'rain' | 'storm' | null=ปิด) */
function fx3dWeather(kind){ if(!FX3D.ready) return false; const T=FX3D.T, S=FX3D.scene;
  if(kind&&FX3D.wx&&FX3D.wx.kind===kind){ fx3dWeatherPause(false); return true; }
  if(FX3D.wx){ FX3D.jobs.delete(FX3D.wx.job); S.remove(FX3D.wx.pts); FX3D.wx.pts.geometry.dispose(); const m=FX3D.wx.pts.material; if(m.uniforms&&m.uniforms.map&&m.uniforms.map.value) m.uniforms.map.value.dispose(); if(m.map) m.map.dispose(); m.dispose(); FX3D.wx=null; if(!FX3D.jobs.size) fx3dShow(false); }
  if(!kind) return true;
  const w=fxW(), h=fxH();
  const snow=kind==='snow', n=Math.round((w<700?.25:.85)*(snow?1400:kind==='storm'?2600:1700)), pos=new Float32Array(n*3), vel=new Float32Array(n);
  const W=40, H=26, D=30; for(let i=0;i<n;i++){ pos[i*3]=(Math.random()-.5)*W; pos[i*3+1]=(Math.random()-.5)*H; pos[i*3+2]=-Math.random()*D; vel[i]=snow?.6+Math.random()*1.2:9+Math.random()*7; }
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('aVel',new T.BufferAttribute(vel,1)); geo.setAttribute('aSeed',new T.BufferAttribute(Float32Array.from({length:n},(_,i)=>i),1));
  const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d');
  if(snow){ const gr=g.createRadialGradient(16,16,0,16,16,16); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.5,'rgba(255,255,255,.8)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,32,32); }
  else { g.strokeStyle='rgba(200,225,255,.9)'; g.lineWidth=2.4; g.beginPath(); g.moveTo(17,1); g.lineTo(15,31); g.stroke(); }
  const tex=new T.CanvasTexture(c);
  // การ์ดจอคำนวณตำแหน่งทุกเม็ดเอง (shader) — CPU ส่งแค่เวลา + ระยะที่กล้องเลื่อน (เดิมวนหลายพันเม็ดทุกเฟรมบน CPU)
  const U={map:{value:tex},uT:{value:0},uOff:{value:new T.Vector2(0,0)},uSize:{value:(snow?.32:.55)*h*.5*FX3D.r.getPixelRatio()},uOp:{value:snow?.95:.6},uSnow:{value:snow?1:0},uW:{value:W},uH:{value:H},uD:{value:D}};
  const mat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
    vertexShader:'attribute float aVel; attribute float aSeed; uniform float uT,uSize,uSnow,uW,uH,uD; uniform vec2 uOff;'
      +'void main(){ vec3 p=position; float depth=1.0+p.z/uD*0.7;'
      +' float y=p.y-aVel*uT-uOff.y*depth; float x=p.x+uOff.x*depth+(uSnow>0.5?sin(uT*1.3+aSeed)*0.25:-aVel*0.12*uT);'
      +' y=mod(y+uH*0.5,uH)-uH*0.5; x=mod(x+uW*0.5,uW)-uW*0.5;'
      +' vec4 mv=modelViewMatrix*vec4(x,y,p.z,1.0); gl_PointSize=uSize/max(0.1,-mv.z); gl_Position=projectionMatrix*mv; }',
    fragmentShader:'uniform sampler2D map; uniform float uOp; void main(){ vec4 c=texture2D(map,gl_PointCoord); gl_FragColor=vec4(c.rgb,c.a*uOp); if(gl_FragColor.a<0.01) discard; }'});
  const pts=new T.Points(geo,mat); pts.position.z=-2; pts.frustumCulled=false; S.add(pts);
  let lx=null, ly=null;
  const job={step:(dt)=>{ FX3D.cam.position.set(0,0,10); FX3D.cam.rotation.set(0,0,0); U.uT.value+=dt;
      const px=typeof CITY_PX!=='undefined'?CITY_PX:0, py=typeof CITY_PY!=='undefined'?CITY_PY:0; if(lx!=null){ U.uOff.value.x+=(px-lx)*.012; U.uOff.value.y+=(py-ly)*.012; } lx=px; ly=py;   // ใกล้กล้องเลื่อนตามมากกว่า (พารัลแลกซ์)
      return true; }};
  FX3D.wx={pts,job,kind}; FX3D.jobs.add(job); fx3dKick(); return true; }
/* 3) พลุกระดาษ 3 มิติ ที่จุดบนจอ (x,y เป็นพิกเซล) */
function fx3dConfetti(x,y,n){ if(window.LITE) return false; if(typeof sfx==='function') sfx('pop'); if(!FX3D.ready) return false; const T=FX3D.T, S=FX3D.scene, cam=FX3D.cam, w=fxW(), h=fxH(); n=n||(w<700?90:160);
  cam.position.set(0,0,10); cam.rotation.set(0,0,0); cam.updateMatrixWorld();
  const v=new T.Vector3((x/w)*2-1,-(y/h)*2+1,.5).unproject(cam), dir=v.sub(cam.position).normalize(), o=cam.position.clone().add(dir.multiplyScalar(10/Math.abs(dir.z)*.9));
  const geo=new T.PlaneGeometry(.22,.12), mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true}); const mesh=new T.InstancedMesh(geo,mat,n);
  const cols=[0xffd23f,0xff5c7a,0x5fa2f5,0x3fd07a,0xc27df0,0xff8a3a].map(c=>new T.Color(c)), P=[], d=new T.Object3D();
  for(let i=0;i<n;i++){ const a=Math.random()*6.28, sp=4+Math.random()*6; P.push({p:o.clone(),v:new T.Vector3(Math.cos(a)*sp*.7,4+Math.random()*7,(Math.random()-.5)*4),r:new T.Euler(Math.random()*6,Math.random()*6,0),w:new T.Vector3(Math.random()*9,Math.random()*9,Math.random()*4)}); mesh.setColorAt(i,cols[i%cols.length]); }
  S.add(mesh); let t=0;
  const job={step:(dt)=>{ t+=dt; P.forEach((q,i)=>{ q.v.y-=9.5*dt; q.v.multiplyScalar(1-1.6*dt); q.p.addScaledVector(q.v,dt); q.r.x+=q.w.x*dt; q.r.y+=q.w.y*dt; q.r.z+=q.w.z*dt; d.position.copy(q.p); d.rotation.copy(q.r); d.updateMatrix(); mesh.setMatrixAt(i,d.matrix); });
      mesh.instanceMatrix.needsUpdate=true; mat.opacity=Math.max(0,Math.min(1,(2.6-t)/.6)); return t<2.6; }, done:()=>{ S.remove(mesh); geo.dispose(); mat.dispose(); mesh.dispose(); }};
  FX3D.jobs.add(job); fx3dKick(); return true; }
// โหลดล่วงหน้าหลัง First Paint + ctBuild เสร็จ (มือถือรอเครื่องว่าง/แตะครั้งแรกเพื่อไม่แข่งกับ Cold Load)
function fx3dDefer(){ if(window.LITE||window.LOWEND) return Promise.resolve(null);
  if(FX3D.p) return FX3D.p;
  if(FX3D._dp) return FX3D._dp;
  FX3D._dp=new Promise(res=>{
    let done=false;
    const go=()=>{ if(done) return; done=true; const ric=window.requestIdleCallback||(f=>setTimeout(f,300)); requestAnimationFrame(()=>ric(()=>fx3dLoad().then(res),{timeout:2500})); };
    const mob=fxW()<700;
    if(mob){
      const onAct=()=>{ ['pointerdown','keydown','wheel'].forEach(ev=>removeEventListener(ev,onAct)); setTimeout(go,300); };
      ['pointerdown','keydown','wheel'].forEach(ev=>addEventListener(ev,onAct,{once:true,passive:true}));
    } else if((typeof CT!=='undefined'&&CT.ready)||/[?&]svg=1/.test(location.search)) setTimeout(go,400);
    else { addEventListener('ct-ready',()=>setTimeout(go,500),{once:true}); setTimeout(go,4500); }
  });
  return FX3D._dp; }
