/* ◀️ ปุ่มย้อนกลับของมือถือ: ปิดหน้าต่างที่เปิดอยู่ (รายละเอียดหุ้น / ป๊อปอัป) แทนการหลุดไปหน้าอื่น
   ใช้: BackTrap(()=>จำนวนชั้นที่เปิดอยู่, ()=>ปิดชั้นบนสุด) · ประวัติเบราว์เซอร์จะมีรายการเท่าจำนวนชั้นเสมอ */
window.BackTrap=function(depth,closeTop){
  const B={n:0,ign:0,busy:false}; let T=null;
  function sync(){ if(B.busy) return; if(B.ign>0){ later(); return; } const d=depth();
    while(B.n<d){ try{ history.pushState({bt:B.n+1},''); }catch(e){ break; } B.n++; }
    if(B.n>d){ const k=B.n-d; B.n=d; B.ign++; try{ history.go(-k); }catch(e){ B.ign--; } } }
  function later(){ clearTimeout(T); T=setTimeout(sync,80); }
  new MutationObserver(later).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('popstate',()=>{ if(B.ign>0){ B.ign--; later(); return; } if(B.n<=0) return; B.n--; B.busy=true;
    try{ closeTop(); }catch(e){} setTimeout(()=>{ B.busy=false; B.n=Math.min(B.n,depth()); sync(); },200); });
  later(); };
