/* ===== 💬 แชทเมือง: กลุ่มแชทของแต่ละย่าน + แชทส่วนตัวระหว่างหุ้น (ผู้ใช้แอบอ่านได้ พิมพ์ตอบไม่ได้) =====
   ทุกข้อความสร้างจากตัวเลขจริงของวันนั้น (ราคา ข่าว งบ คู่แข่ง/คู่ค้า มาโคร) · เป็นคำพูดตัวการ์ตูน ไม่ใช่คำพูดของบริษัทจริง */
(function(){
const GROUP={ 'เทคโนโลยี':['เด็กเนิร์ดชิปร้อน','💻'],'การเงิน':['แก๊งนับเงินไม่พัก','💰'],'เฮลท์แคร์':['หมอเม้าท์มอย','💊'],'สินค้าฟุ่มเฟือย':['ขาช้อปสายเปย์','🛍️'],
  'สินค้าจำเป็น':['ป้าตลาดนัดของกินของใช้','🛒'],'พลังงาน':['ลุงปั๊มหัวร้อน','⛽'],'อุตสาหกรรม':['ช่างเหล็กกล้ามโต','🏗️'],'สาธารณูปโภค':['สายชิลไฟไม่เคยดับ','💡'],
  'อสังหาริมทรัพย์':['เสี่ยเก็บค่าเช่า','🏢'],'วัสดุ':['แก๊งขุดแร่ขุดทอง','⛏️'],'สื่อสาร':['เน็ตไอดอลสายเม้าท์','📱'] };
const H=s=>{ let h=2166136261; for(const c of String(s)) h=Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; };
const pk=(a,s)=>a[H(s)%a.length];
const P=v=>(v>=0?'+':'')+(+v).toFixed(1)+'%';
const st=(t,who,seed,mood)=>typeof window.replyStyle==='function'?window.replyStyle(t,who,seed,mood):t;
const B={
 open_up:['วันนี้กลุ่มเรา {a} เลยนะทุกคน 🎉','เช้านี้ใครเห็นกราฟบ้าง เขียวทั้งกลุ่ม!','ประชุมด่วน วันนี้เราเฉลี่ย {a} ใครเลี้ยง?','สวัสดีตอนเช้าชาวแก๊ง วันนี้หน้าบานกันทุกคน','เปิดตลาดมาสวยเลย {a}'],
 open_dn:['ใครเห็นกราฟวันนี้บ้าง… {a} 🥲','วันนี้เงียบกันจัง ไม่แปลกเลย {a}','ขอเปิดห้องร้องไห้รวม {a}','กลุ่มเราวันนี้ {a} มีใครโอเคบ้าง','อรุณสวัสดิ์ (ไม่ค่อยสวัสดิ์) {a}'],
 open_flat:['วันนี้ชิลๆ กลุ่มเรา {a}','ตลาดวันนี้ง่วงๆ เนอะ','ไม่มีอะไรตื่นเต้นเลยวันนี้ {a}','นั่งจิบกาแฟรอดูกันต่อ'],
 brag:['{b} {p} ขอโทษที่หล่อ 😎','ไม่ได้อวดนะ แต่วันนี้ผม {p}','ใครอยากรู้เคล็ดลับ {p} ทักแชทส่วนตัว','{p} วันนี้ขอเลี้ยงชานมทั้งกลุ่ม','ขอบคุณทุกคนที่เชียร์ {p}'],
 brag_re:['อวดอีกแล้ว','ยินดีด้วย แต่พอได้แล้ว 555','เลี้ยงจริงนะ จำไว้','โอเค ยอมให้วันนึง','ขอเกาะหน่อยดิ','ปิดแจ้งเตือนกลุ่มแปป'],
 sad:['{p} ใครก็ได้ช่วยที 😭','วันนี้ขอไม่คุยนะ {p}','ไม่เป็นไร พรุ่งนี้ค่อยว่ากัน {p}','ใครกดขายฉันเนี่ย {p}','ขอนอนก่อน ตื่นมาค่อยดูกราฟ {p}'],
 sad_re:['กอดๆ','สู้ๆ นะ','เดี๋ยวก็ขึ้น','ไม่เป็นไร เราเป็นทีม','ไปกินหมูกระทะลืมกราฟกัน','ส่งไอติมไปให้แล้ว'],
 goss_dn:['เห็นแก๊ง{g}ไหม วันนี้ {v} 555','วันนี้ห้อง{g}เงียบกริบเลย {v}','ใครแวะไปส่องแก๊ง{g}มา {v} หนักอยู่นะ','ข่าววงใน แก๊ง{g}วันนี้ {v} 👀'],
 goss_dn_re:['อย่าไปนินทาเขา เดี๋ยวเขาได้ยิน 🤫','สมน้ำหน้า (เบาๆ)','เห็นใจนะ แต่ขำ','เมื่อวานยังอวดอยู่เลย','แวะไปส่งกำลังใจในกลุ่มเขาหน่อย'],
 goss_up:['แก๊ง{g}วันนี้ {v} อิจฉาจัง','ทำไมแก๊ง{g}ได้ {v} เราได้แค่นี้','แก๊ง{g}ปาร์ตี้กันใหญ่ {v}','ไปขอสูตรแก๊ง{g}มาหน่อย {v}'],
 goss_up_re:['เดี๋ยวเขาก็ลง','ไม่อิจฉา (อิจฉามาก)','ปีนี้ของเขา ปีหน้าของเรา','อย่าไปมองบ้านคนอื่น 😤'],
 news:['@{h} ข่าวนี้จริงป่ะ: {n}','เห็นข่าว {h} ยัง? {n}','{h} โผล่ข่าวอีกแล้ว: {n}'],
 news_re_up:['จริงจ้า ดีใจด้วยนะทุกคน','ใช่ๆ ตลาดชอบด้วย','ไม่อยากอวด แต่ใช่','อ่านแล้วยิ้มทั้งวัน'],
 news_re_dn:['อย่าพูดถึงเลย 🥲','ขอผ่านเรื่องนี้','ข่าวลือมั้ง (หวังว่า)','เดี๋ยวก็ผ่าน'],
 earn:['คืนนี้ใครประกาศงบ? {e} ลุ้นด้วยนะ','{e} คืนนี้ประกาศงบ ไม่นอนรอดูกัน','ใครเตรียมป๊อปคอร์นดูงบ {e} บ้าง'],
 earn_re:['ขอให้ตัวเลขสวยๆ','ใจเต้นแทน','จะตื่นมาดูตอนเช้า','ถ้าออกมาดีเลี้ยงนะ'],
 macro:{tnx:['บอนด์ 10 ปี {m} วันนี้ ใครเครียดบ้าง','ดอกเบี้ยพันธบัตร {m} กลุ่มเรารู้สึกเลย'],oil:['น้ำมัน {m} วันนี้ ใครยิ้มใครร้องไห้','ราคาน้ำมัน {m} มาแล้วจ้า'],gold:['ทองวันนี้ {m} ✨','ทองขยับ {m} คนขุดแร่ตาลุก'],btc:['บิตคอยน์ {m} วันนี้','คริปโต {m} ใครสายซิ่งบ้าง'],vix:['ดัชนีความกลัว {m} ใครกลัวบ้าง','VIX {m} ใจเย็นๆ ทุกคน']},
 riv:['@{x} วันนี้เป็นไงบ้าง (ถามเพราะรู้แล้ว)','@{x} ยังไหวไหม 😏','@{x} วันนี้ขอยืนเหนือหน่อยนะ'],
 riv_re:['อย่ามาเริ่ม','พรุ่งนี้ตาฉัน','บล็อกได้ไหมเนี่ยในกลุ่ม','แอดมินช่วยด้วย'],
 filler:['ใครกินข้าวยัง','แอดมินเปลี่ยนรูปกลุ่มหน่อย','มีใครดูข่าวเช้ายัง','ขอสติกเกอร์ใหม่ๆ หน่อย','ใครแอบเงียบอยู่ ออกมาคุยกัน','กลุ่มนี้เม้าท์เก่งที่สุดในเมือง','เมื่อคืนใครนอนดึกบ้าง','ส่งรูปแมวมาคลายเครียดหน่อย','แชทเร็วจนอ่านไม่ทัน','ใครปักหมุดข้อความเมื่อวานไว้'],
 filler_re:['ยังเลย','กินแล้ว','👀','555','จริง','ขอผ่าน','+1','เห็นด้วย','อ่านแล้วไม่ตอบ ขอโทษ'],
 dm_news:['เห็นข่าวเรื่อง "{n}" ยัง','ข่าวนาย "{n}" จริงเหรอ'],dm_news_re:['จริงๆ ไม่อยากพูดเยอะ','อย่าเพิ่งถามตอนนี้','ใช่ ตลาดก็เห็นแล้ว','เดี๋ยวเล่าให้ฟังทีหลัง'],
 dm_sec:['ย่าน{s}วันนี้ {v} นะ','วันนี้ย่าน{s}เป็นไงบ้าง {v}'],dm_sec_re:['ก็งั้นๆ','อย่าพูดถึงเลย','ดีกว่าที่คิด','ถามทำไม 😏'],
 close:['ไปนอนก่อนนะ ตลาดเปิดเจอกัน','ใครปิดไฟห้องด้วย','พรุ่งนี้เจอกันชาวแก๊ง','วันนี้พอแค่นี้ แบตจะหมด','ฝันดีทุกคน ขอให้พรุ่งนี้เขียว'],
 wk:['เสาร์อาทิตย์ใครไปไหนบ้าง','สัปดาห์นี้กลุ่มเรา {a} นะ','ขอหยุดดูกราฟสองวัน','วันหยุดแต่ยังเปิดกลุ่มคุยกัน ติดจริง'],
 dm_r:[['เห็นวันนี้ยัง {pa} 😎','เห็นแล้ว ไม่ต้องส่งมา'],['ขอโทษนะ วันนี้ {pa} อีกแล้ว','ไม่มีใครถาม'],['ยังไหวไหม {pb} เลยนะ','ห่วงตัวเองก่อนเถอะ'],['วันนี้ขอชนะหนึ่งวัน','วันเดียวไม่นับ']],
 dm_r_end:['พรุ่งนี้เจอกัน','จำไว้เลย','😤','ฝันดี (ไม่จริงใจ)','เดี๋ยวก็รู้'],
 dm_f:[['วันนี้ {pa} นะ แบ่งให้ไหม','อิจฉาจัง ฉัน {pb}'],['ไหวไหมเพื่อน {pb}','ไหวๆ มีนายคอยถามก็ดีขึ้นแล้ว'],['เย็นนี้ว่างไหม ไปฉลองกัน','ไปๆ นายเลี้ยงนะ'],['เห็นข่าวคู่แข่งเรายัง','เห็นแล้ว ทำเป็นไม่เห็นไว้']],
 dm_f_end:['🫂','ไว้คุยกันนะ','รักเพื่อน','ขอบใจนะ','เจอกันพรุ่งนี้']
};
const fill=(t,c)=>t.replace(/\{(\w+)\}/g,(m,k)=>c[k]!=null?c[k]:'');
/* ctx: {DATA, my:Set, today, wk, macro, events, rels, news} */
window.chatBuild=function(ctx){ const D=ctx.DATA.filter(d=>d.chg!=null), BY={}; D.forEach(d=>BY[d.t]=d); const day=ctx.today, wk=ctx.wk;
  const val=d=>wk?((d.tech&&d.tech.r5)||0):d.chg;
  const secs={}; D.forEach(d=>(secs[d.sec]=secs[d.sec]||[]).push(d));
  const avg={}; Object.entries(secs).forEach(([k,a])=>{ avg[k]=a.reduce((s,d)=>s+val(d),0)/a.length; });
  const base=new Date(day+'T13:30:00Z').getTime()/1000;   // ลำดับเวลาในวัน (ช่วงตลาดอเมริกาเปิด)
  const rooms=[];
  Object.entries(secs).forEach(([sec,a])=>{ const G=GROUP[sec]; if(!G) return; const id='g:'+sec, seed=id+day;
    const mem=[...new Set([...a.filter(d=>ctx.my.has(d.t)),...a.slice().sort((x,y)=>(y.mc||0)-(x.mc||0)).slice(0,9)])];
    if(mem.length<3) return; const msgs=[]; let t=base+H(seed)%1800; const say=(d,txt,mood,s)=>{ t+=60+H(seed+msgs.length)%900; msgs.push({d,t:st(txt,d.t,seed+msgs.length,mood),ts:t,s:s||null}); };
    const who=k=>mem[H(seed+k)%mem.length], fil=k=>{ if(H(seed+k)%3) { say(who(k+'a'),pk(B.filler,seed+k),'up'); if(H(seed+k+'r')%2) say(who(k+'b'),pk(B.filler_re,seed+k+'r'),'up'); } }, av=avg[sec], best=a.slice().sort((x,y)=>val(y)-val(x))[0], worst=a.slice().sort((x,y)=>val(x)-val(y))[0];
    const others=Object.entries(avg).filter(([k])=>k!==sec&&GROUP[k]).sort((x,y)=>x[1]-y[1]);
    if(wk){ say(who('o'),fill(pk(B.wk,seed+'w'),{a:P(av)}),'up'); }
    else say(who('o'),fill(pk(av>=.5?B.open_up:av<=-.5?B.open_dn:B.open_flat,seed+'o'),{a:P(av)}),av>=0?'up':'dn');
    fil('f1');
    if(val(best)>=1.5){ say(best,fill(pk(B.brag,seed+'b'),{b:best.t,p:P(val(best))}),'up',H(seed+'bs')%3===0?'flex':null); const r=mem.find(d=>d!==best&&H(seed+d.t)%2); if(r) say(r,pk(B.brag_re,seed+'br'),'smug',H(seed+'brs')%2?'smug':null); }
    if(val(worst)<=-1.5&&worst!==best){ say(worst,fill(pk(B.sad,seed+'s'),{p:P(val(worst))}),'dn',H(seed+'ss')%3===0?'cry':null); const r=mem.find(d=>d!==worst&&H(seed+d.t+'x')%2); if(r) say(r,pk(B.sad_re,seed+'sr'),'dn',H(seed+'srs')%2?'hug':null); }
    const lo=others[0], hi=others[others.length-1];
    if(lo&&lo[1]<0){ say(who('g1'),fill(pk(B.goss_dn,seed+'g'),{g:GROUP[lo[0]][0],v:P(lo[1])}),'smug'); say(who('g2'),pk(B.goss_dn_re,seed+'gr'),'smug',H(seed+'gs')%3===0?'pop':null); }
    if(hi&&hi[1]>av+.5){ say(who('h1'),fill(pk(B.goss_up,seed+'h'),{g:GROUP[hi[0]][0],v:P(hi[1])}),'dn'); say(who('h2'),pk(B.goss_up_re,seed+'hr'),'salty'); }
    const nm=mem.map(d=>[d,ctx.news(d)]).find(([d,x])=>x&&x.t&&x.ts&&Date.now()/1000-x.ts<3*86400);
    if(nm){ const x=nm[1], asker=mem.find(d=>d!==nm[0])||nm[0]; say(asker,fill(pk(B.news,seed+'n'),{h:nm[0].t,n:String(x.t).slice(0,90)}),'up'); say(nm[0],pk((x.imp||0)>=0?B.news_re_up:B.news_re_dn,seed+'nr'),(x.imp||0)>=0?'up':'dn'); }
    const ea=mem.find(d=>(ctx.events[d.t]||{}).e===day);
    if(ea&&!wk){ say(who('e'),fill(pk(B.earn,seed+'e'),{e:ea.t}),'up'); say(who('e2'),pk(B.earn_re,seed+'er'),'up',H(seed+'es')%2?'pop':null); }
    const mk={'เทคโนโลยี':'tnx','การเงิน':'tnx','อสังหาริมทรัพย์':'tnx','พลังงาน':'oil','วัสดุ':'gold','สาธารณูปโภค':'tnx','อุตสาหกรรม':'oil'}[sec]||'vix', M=ctx.macro&&ctx.macro[mk];
    if(M&&M.d1!=null&&Math.abs(M.d1)>=1&&!wk) say(who('m'),fill(pk(B.macro[mk],seed+'m'),{m:P(M.d1)}),M.d1>=0?'up':'dn');
    for(const d of mem){ const r=ctx.rels(d.t).find(x=>x.type==='r'&&mem.some(m=>m.t===x.other)); if(!r) continue; const o=BY[r.other]; if(!o||Math.abs(val(d)-val(o))<1.5) continue; const [w,l]=val(d)>val(o)?[d,o]:[o,d]; say(w,fill(pk(B.riv,seed+'rv'),{x:l.t.toLowerCase()}),'smug'); say(l,pk(B.riv_re,seed+'rr'),'salty',H(seed+'rvs')%2?'fine':null); break; }
    fil('f2');
    say(who('c'),pk(B.close,seed+'c'),'up');
    rooms.push({id,kind:'g',name:G[0],emo:G[1],sec,mem,msgs,mine:mem.some(d=>ctx.my.has(d.t)),avg:av}); });
  // แชทส่วนตัว: คู่แข่ง/คู่หูที่วันนี้มีเรื่องคุย (หุ้นของเราก่อน)
  const pairs=[]; D.forEach(d=>ctx.rels(d.t).forEach(r=>{ const o=BY[r.other]; if(!o||d.t>o.t) return; const gap=Math.abs(val(d)-val(o)); if(r.type==='r'&&gap<2) return; if(r.type==='f'&&Math.abs(val(d))<1&&Math.abs(val(o))<1) return;
    pairs.push({a:d,b:o,r,w:gap+(ctx.my.has(d.t)||ctx.my.has(o.t)?20:0)+Math.log10((d.mc||1)+(o.mc||1))}); }));
  pairs.sort((x,y)=>y.w-x.w).slice(0,8).forEach(({a,b,r})=>{ const id='d:'+a.t+':'+b.t, seed=id+day, msgs=[]; let t=base+3600+H(seed)%7200;
    const [A,Bb]=r.type==='r'&&val(b)>val(a)?[b,a]:[a,b]; const say=(d,txt,mood,s)=>{ t+=40+H(seed+msgs.length)%600; msgs.push({d,t:st(txt,d.t,seed+msgs.length,mood),ts:t,s:s||null}); };
    const c={pa:P(val(A)),pb:P(val(Bb))}, va=val(A), vb=val(Bb); let L;
    if(r.type==='r'){ L=[['วันนี้ขอชนะหนึ่งวัน','วันเดียวไม่นับ'],['เห็นกราฟวันนี้ยัง','เห็นแล้ว ไม่ต้องส่งมา']]; if(va>0) L.push(['ขอโทษนะ วันนี้ {pa} อีกแล้ว','ไม่มีใครถาม'],['เห็นวันนี้ยัง {pa} 😎','เห็นแล้ว ไม่ต้องส่งมา']); if(vb<0) L.push(['ยังไหวไหม {pb} เลยนะ','ห่วงตัวเองก่อนเถอะ'],['{pb} เองเหรอ นึกว่าหนักกว่านี้','ขอบคุณที่ไม่ปลอบ']); }
    else if(vb<0&&va>=0) L=[['ไหวไหมเพื่อน {pb}','ไหวๆ มีนายคอยถามก็ดีขึ้นแล้ว'],['วันนี้ฉัน {pa} แบ่งให้ไหม','อิจฉาจัง ฉัน {pb}']];
    else if(va<0&&vb<0) L=[['วันนี้แดงทั้งคู่เลย','กอดกันไว้ก่อน'],['{pa} กับ {pb} ไปกินไอติมกันไหม','ไป ขอสองโคน']];
    else if(va<0) L=[['วันนี้ฉัน {pa} 🥲','สู้ๆ วันนี้ฉัน {pb} แบ่งให้ครึ่งนึง'],['แอบเหนื่อย {pa}','มาๆ เดี๋ยวพาไปเที่ยว']];
    else L=[['เย็นนี้ว่างไหม ไปฉลองกัน {pa}','ไปๆ ฉันก็ {pb} นายเลี้ยงนะ'],['เขียวพร้อมกันอีกแล้ว','คู่หูต้องแบบนี้'],['เห็นข่าวคู่แข่งเรายัง','เห็นแล้ว ทำเป็นไม่เห็นไว้']];
    const conv=pk(L,seed);
    say(A,fill(conv[0],c),r.type==='r'?'smug':'up'); say(Bb,fill(conv[1],c),r.type==='r'?'salty':'up');
    const xn=ctx.news(A), xb=ctx.news(Bb); if(xb&&xb.t&&H(seed+'n')%2) { say(A,fill(pk(B.dm_news,seed+'n'),{n:String(xb.t).slice(0,60)}),'smug'); say(Bb,pk(B.dm_news_re,seed+'nr'),'dn'); } else if(xn&&xn.t&&H(seed+'n2')%2){ say(Bb,fill(pk(B.dm_news,seed+'n2'),{n:String(xn.t).slice(0,60)}),'up'); say(A,pk(B.dm_news_re,seed+'nr2'),'up'); }
    if(Bb.sec!==A.sec&&H(seed+'sc')%2){ say(A,fill(pk(B.dm_sec,seed+'sc'),{s:Bb.sec,v:P(avg[Bb.sec]||0)}),'smug'); say(Bb,pk(B.dm_sec_re,seed+'scr'),'salty'); }
    if(H(seed+'x')%2) say(A,pk(r.type==='r'?B.dm_r_end:B.dm_f_end,seed+'e'),r.type==='r'?'smug':'up',H(seed+'s')%3===0?(r.type==='r'?'smug':'hug'):null);
    if(H(seed+'y')%3===0) say(Bb,pk(r.type==='r'?B.dm_r_end:B.dm_f_end,seed+'e2'),r.type==='r'?'salty':'up');
    rooms.push({id,kind:'d',name:A.t+' · '+Bb.t,a:A,b:Bb,rel:r,msgs,mine:ctx.my.has(a.t)||ctx.my.has(b.t)}); });
  rooms.sort((x,y)=>(y.mine-x.mine)||(y.msgs[y.msgs.length-1].ts-x.msgs[x.msgs.length-1].ts));
  return rooms; };
window.CHAT_GROUP=GROUP;
})();
