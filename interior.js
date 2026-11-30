/* ห้องในบ้าน: เริ่มจากห้องโทรมว่างเปล่า แล้วมีของเพิ่มตามหุ้นที่อยู่ในบ้าน (ไม่บอกว่ามาจากหุ้นตัวไหน ให้เดา) */
const IK='#1d2230';
/* ของในบ้านตามประเภทของตกแต่ง (decor.js) -> [ชื่อของ, ช่องวาง] */
const IN_ITEM={servers:['คอมเกมมิ่งไฟ RGB','desk'],dish:['ลำโพงอัจฉริยะ','shelf'],tower:['เราเตอร์ไวไฟ','shelf'],cloudpet:['โคมไฟรูปเมฆ','ceiling'],screen:['จอกราฟหุ้น','wall'],cinema:['ทีวีจอยักษ์','tv'],
 ev:['โมเดลรถไฟฟ้า','shelf'],car:['โมเดลรถสปอร์ต','shelf'],truck:['รถบรรทุกของเล่น','floor'],foodtruck:['เบอร์เกอร์บนโต๊ะ','counter'],train:['รถไฟจำลอง','shelf'],rocket:['โมเดลจรวด','floor'],plane:['เครื่องบินห้อยเพดาน','ceiling'],
 solar:['ไฟโซลาร์ริมหน้าต่าง','window'],turbine:['พัดลมกังหัน','floor'],reactor:['โคมลาวาเรืองแสง','shelf'],pumpjack:['ถังน้ำมันโต๊ะข้าง','floor'],gas:['เตาแก๊สใหม่เอี่ยม','counter'],well:['เครื่องกรองน้ำ','counter'],
 safe:['ตู้เซฟติดผนัง','wall'],moneytree:['กระปุกออมสิน','shelf'],atm:['ถุงเงินกองโต','floor'],miner:['เครื่องขุดคริปโต','desk'],lab:['ตู้ปลากับต้นไม้แล็บ','shelf'],doghouse:['น้องหมา','floor'],
 ring:['กระสอบทราย','floor'],bbq:['เตาปิ้งย่าง','counter'],cafe:['เครื่องชงกาแฟ','counter'],vending:['ตู้เย็นเต็มเครื่องดื่ม','fridge'],shop:['ราวเสื้อผ้าแบรนด์เนม','floor'],parcels:['กล่องพัสดุ','floor'],
 pool:['ตู้ปลา','shelf'],annex:['ชั้นหนังสือเต็มตู้','shelf'],farm:['กระถางต้นไม้','window'],garden:['แจกันดอกไม้','counter'],mine:['ทองคำแท่งโชว์','shelf'],workshop:['ผนังแขวนเครื่องมือ','wall'],
 security:['กล้องวงจรปิด','ceiling'],gazebo:['เก้าอี้นวม','floor'],studio:['ขาตั้งวาดรูป','floor']};
const IN_SLOTS={desk:[[180,440]],shelf:[[560,170],[560,235],[560,300],[598,170],[598,235],[598,300]],ceiling:[[330,70],[700,70],[860,70]],wall:[[458,150],[458,262],[790,238]],tv:[[330,250]],
 floor:[[110,500],[280,520],[430,500],[700,520],[880,510],[960,470]],counter:[[700,330],[760,330],[820,330]],window:[[85,250],[85,330]],fridge:[[945,430]]};
function roomLevel(n){ return n>=10?4:n>=6?3:n>=3?2:n>=1?1:0; }
const ROOM_NAME=['ห้องโทรมว่างเปล่า','ห้องซ่อมแล้ว','ห้องน่าอยู่','ห้องสวย','ห้องหรูหรา'];
function itemSVG(k){
  switch(k){
   case 'servers': return '<rect x="-60" y="-8" width="120" height="8" fill="#8a5a3c"/><path d="M-54 0v44M54 0v44" stroke="#8a5a3c" stroke-width="6"/><rect x="-46" y="-62" width="66" height="44" rx="4" fill="#16203a" stroke="'+IK+'" stroke-width="2.5"/><path d="M-40 -30 l12 -10 10 6 14 -14 8 6" stroke="#7dffb0" stroke-width="2.5" fill="none"/><rect x="28" y="-56" width="22" height="48" rx="3" fill="#2a2f3a"/><rect class="rgb" x="30" y="-52" width="18" height="40" rx="2" fill="none" stroke="#ff4fd8" stroke-width="2"/><rect x="-30" y="-14" width="40" height="6" rx="2" fill="#3a4256"/>';
   case 'dish': return '<rect x="-12" y="-30" width="24" height="30" rx="10" fill="#3a4256"/><circle cx="0" cy="-22" r="4" fill="#3ad7ff" class="spk"/>';
   case 'tower': return '<rect x="-20" y="-12" width="40" height="12" rx="3" fill="#e8eef5" stroke="'+IK+'" stroke-width="2"/><path d="M-12 -12v-14M12 -12v-14" stroke="'+IK+'" stroke-width="2"/><circle cx="6" cy="-6" r="2" fill="#3fd07a" class="spk"/>';
   case 'cloudpet': return '<path d="M0 -40v20" stroke="'+IK+'" stroke-width="2"/><g class="flt"><path d="M-30 6a14 14 0 0 1 4-26a18 18 0 0 1 34-4a14 14 0 0 1 12 30Z" fill="#fff8cc" stroke="#e0c060" stroke-width="2"/><circle cx="-6" cy="-6" r="2.5" fill="'+IK+'"/><circle cx="8" cy="-6" r="2.5" fill="'+IK+'"/></g>';
   case 'screen': return '<rect x="-40" y="-28" width="80" height="50" rx="4" fill="#16203a" stroke="'+IK+'" stroke-width="3"/><path d="M-32 10 l14 -12 10 6 16 -18 12 8" stroke="#3fd07a" stroke-width="2.5" fill="none"/>';
   case 'cinema': return '<rect x="-90" y="-60" width="180" height="104" rx="6" fill="#16203a" stroke="'+IK+'" stroke-width="4"/><path d="M-12 -22v40l32-20Z" fill="#fff" opacity=".9"/><rect x="-70" y="48" width="140" height="22" rx="3" fill="#8a5a3c" stroke="'+IK+'" stroke-width="2"/>';
   case 'ev': return '<path d="M-22 0l4-10a4 4 0 0 1 4-3h26a4 4 0 0 1 4 3l6 10v4h-44Z" fill="#e8eef5" stroke="'+IK+'" stroke-width="2"/><path d="M-14 -11h22l3 6h-27Z" fill="#2a2f3a"/><circle cx="-12" cy="4" r="4" fill="'+IK+'"/><circle cx="14" cy="4" r="4" fill="'+IK+'"/>';
   case 'car': return '<path d="M-22 0l4-8a4 4 0 0 1 4-3h22a4 4 0 0 1 4 3l8 8v4h-42Z" fill="#ff4f4f" stroke="'+IK+'" stroke-width="2"/><circle cx="-12" cy="4" r="4" fill="'+IK+'"/><circle cx="14" cy="4" r="4" fill="'+IK+'"/>';
   case 'truck': return '<rect x="-24" y="-18" width="28" height="18" fill="#fff" stroke="'+IK+'" stroke-width="2"/><path d="M4 -12h12l8 8v4h-20Z" fill="#ffb020" stroke="'+IK+'" stroke-width="2"/><circle cx="-14" cy="2" r="4" fill="'+IK+'"/><circle cx="14" cy="2" r="4" fill="'+IK+'"/>';
   case 'foodtruck': return '<ellipse cx="0" cy="-2" rx="22" ry="5" fill="#fff" stroke="'+IK+'" stroke-width="1.5"/><path d="M-14 -6a14 10 0 0 1 28 0Z" fill="#e8a43c"/><rect x="-15" y="-8" width="30" height="3" fill="#5fbf4a"/>';
   case 'train': return '<rect x="-28" y="-14" width="22" height="14" rx="2" fill="#e2455f" stroke="'+IK+'" stroke-width="1.5"/><rect x="-4" y="-12" width="16" height="12" rx="2" fill="#ffd23f" stroke="'+IK+'" stroke-width="1.5"/><rect x="14" y="-12" width="16" height="12" rx="2" fill="#5fa2f5" stroke="'+IK+'" stroke-width="1.5"/>';
   case 'rocket': return '<path d="M0 -90C12 -76 13 -40 10 -8H-10C-13 -40 -12 -76 0 -90Z" fill="#fff" stroke="'+IK+'" stroke-width="2.5"/><circle cy="-56" r="6" fill="#5fa2f5" stroke="'+IK+'" stroke-width="1.5"/><path d="M-10 -24l-10 20h10ZM10 -24l10 20h-10Z" fill="#e2455f" stroke="'+IK+'" stroke-width="1.5"/><rect x="-16" y="-6" width="32" height="6" fill="#5c6b80"/>';
   case 'plane': return '<path d="M0 -40v22" stroke="'+IK+'" stroke-width="1.5"/><g class="sway"><path d="M-34 -6l46-6 10-10 6 2-4 10 14-2 3 5-18 5-3 12h-6v-10l-46 3Z" fill="#e8eef5" stroke="'+IK+'" stroke-width="2"/></g>';
   case 'solar': return '<rect x="-18" y="-14" width="36" height="14" fill="#1f3c6e" stroke="#9fe0ff" stroke-width="1.5"/><circle cx="0" cy="-22" r="6" fill="#ffe066" class="spk"/>';
   case 'turbine': return '<rect x="-3" y="-60" width="6" height="60" fill="#a3acba"/><rect x="-16" y="-2" width="32" height="6" rx="3" fill="#5c6b80"/><g style="transform-box:fill-box;transform-origin:center;animation:spin 1.6s linear infinite"><path d="M0 -84v24M0 -60l-20 14M0 -60l20 14" stroke="#e8eef5" stroke-width="6" stroke-linecap="round"/></g><circle cy="-60" r="4" fill="#5c6b80"/>';
   case 'reactor': return '<path d="M-8 0h16l-4 -36h-8Z" fill="#c8d3df" stroke="'+IK+'" stroke-width="1.5"/><ellipse cy="-36" rx="8" ry="16" fill="#ff8fd8" opacity=".85" class="spk"/>';
   case 'pumpjack': return '<rect x="-22" y="-56" width="44" height="56" rx="6" fill="#2a2f3a"/><path d="M-22 -40h44M-22 -16h44" stroke="#5c6b80" stroke-width="3"/><ellipse cy="-56" rx="24" ry="5" fill="#3a4256"/><path d="M-6 -66 a4 4 0 0 1 12 0" stroke="#e2455f" stroke-width="3" fill="none"/><rect x="-8" y="-72" width="16" height="6" fill="#ffd23f"/>';
   case 'gas': return '<rect x="-26" y="-10" width="52" height="10" fill="#3a4256"/><ellipse cx="-12" cy="-12" rx="8" ry="2" fill="#5fa2f5" class="spk"/><ellipse cx="12" cy="-12" rx="8" ry="2" fill="#5fa2f5" class="spk"/>';
   case 'well': return '<rect x="-12" y="-40" width="24" height="40" rx="4" fill="#bfe6ff" stroke="'+IK+'" stroke-width="2"/><rect x="-10" y="-30" width="20" height="16" fill="#5fc4ff"/>';
   case 'safe': return '<rect x="-34" y="-34" width="68" height="68" rx="6" fill="#8a96a8" stroke="'+IK+'" stroke-width="3"/><circle r="16" fill="#dfe6ef" stroke="'+IK+'" stroke-width="2.5"/><path d="M0 -16v32M-16 0h32" stroke="'+IK+'" stroke-width="2"/><circle r="4" fill="#ffd23f"/>';
   case 'moneytree': return '<ellipse cx="0" cy="-14" rx="20" ry="15" fill="#ff8fbd" stroke="'+IK+'" stroke-width="2"/><circle cx="16" cy="-18" r="5" fill="#ff8fbd" stroke="'+IK+'" stroke-width="1.5"/><rect x="-4" y="-30" width="8" height="3" fill="'+IK+'"/><circle cx="-6" cy="-18" r="2" fill="'+IK+'"/>';
   case 'atm': return '<path d="M-22 0c-6-20 4-34 22-34s28 14 22 34Z" fill="#c9a24a" stroke="#8a6a2a" stroke-width="2"/><path d="M-8 -34l8-8 8 8" stroke="#8a6a2a" stroke-width="2" fill="#c9a24a"/><text y="-10" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">$</text>';
   case 'miner': return '<rect x="-60" y="-8" width="120" height="8" fill="#8a5a3c"/><path d="M-54 0v44M54 0v44" stroke="#8a5a3c" stroke-width="6"/><rect x="-44" y="-44" width="88" height="36" rx="4" fill="#3a4256" stroke="'+IK+'" stroke-width="2"/>'+[0,1,2,3].map(i=>'<circle cx="'+(-30+i*20)+'" cy="-26" r="8" fill="#5c6b80" stroke="#a3acba" style="transform-box:fill-box;transform-origin:center;animation:spin .8s linear infinite"/>').join('')+'<circle class="flt" cx="0" cy="-60" r="9" fill="#f7931a"/>';
   case 'lab': case 'pool': return '<rect x="-30" y="-40" width="60" height="40" rx="4" fill="#bfe6ff" stroke="'+IK+'" stroke-width="2.5" opacity=".9"/><rect x="-28" y="-26" width="56" height="24" fill="#5fc4ff" opacity=".7"/>'+(k==='lab'?'<path d="M-14 -4c0-12 6-16 6-22 M10 -4c0-10-6-14-4-20" stroke="#3fa34d" stroke-width="3" fill="none"/>':'<g class="orbit2"><path d="M-6 -16 q8 -6 14 0 q-6 6 -14 0Z M8 -16 l6 -4 v8Z" fill="#ff8c42"/></g>')+'<circle class="flt" cx="16" cy="-30" r="2" fill="#fff"/>';
   case 'doghouse': return '<ellipse cx="0" cy="0" rx="34" ry="10" fill="#e2455f" opacity=".8"/><g class="sway"><ellipse cx="0" cy="-14" rx="20" ry="14" fill="#b8763a" stroke="'+IK+'" stroke-width="2"/><circle cx="16" cy="-30" r="12" fill="#b8763a" stroke="'+IK+'" stroke-width="2"/><ellipse cx="8" cy="-34" rx="5" ry="9" fill="#7a4a2a" transform="rotate(20 8 -34)"/><circle cx="20" cy="-32" r="2" fill="'+IK+'"/><circle cx="26" cy="-27" r="2.5" fill="'+IK+'"/><path d="M-20 -16q-10-6-8-14" stroke="#b8763a" stroke-width="4" fill="none" class="wag"/></g>';
   case 'ring': return '<path d="M0 -150v20" stroke="'+IK+'" stroke-width="2"/><g class="sway"><rect x="-16" y="-130" width="32" height="70" rx="14" fill="#e2455f" stroke="'+IK+'" stroke-width="2.5"/><rect x="-16" y="-112" width="32" height="6" fill="#a8202f"/></g>';
   case 'bbq': return '<path d="M-22 -14a22 12 0 0 0 44 0Z" fill="#2a2f3a"/><path class="flt" d="M-6 -22q-4-8 0-14M6 -22q-4-8 0-14" stroke="#a3acba" stroke-width="2" fill="none"/>';
   case 'cafe': return '<rect x="-18" y="-40" width="36" height="40" rx="4" fill="#3a4256" stroke="'+IK+'" stroke-width="2"/><rect x="-10" y="-14" width="14" height="12" rx="2" fill="#fff"/><path class="flt" d="M-4 -20q-3-6 0-10" stroke="#a3acba" stroke-width="2" fill="none"/><circle cx="10" cy="-30" r="3" fill="#3fd07a"/>';
   case 'vending': return '<rect x="-30" y="-150" width="60" height="150" rx="6" fill="#e8eef5" stroke="'+IK+'" stroke-width="3"/><path d="M-30 -96h60" stroke="'+IK+'" stroke-width="2"/><rect x="18" y="-140" width="4" height="30" fill="#5c6b80"/>'+[0,1,2].map(i=>'<rect x="'+(-20+i*12)+'" y="-128" width="8" height="18" rx="2" fill="'+['#e2455f','#3fd07a','#5fa2f5'][i]+'"/>').join('')+'<text x="-4" y="-50" font-size="14">🥤</text>';
   case 'shop': return '<path d="M-40 -110h80M-36 -110v110M36 -110v110" stroke="#5c6b80" stroke-width="4"/>'+[0,1,2,3].map(i=>'<path d="M'+(-28+i*18)+' -108 l-8 8 v40 h16 v-40Z" fill="'+['#7a5cff','#ff8fbd','#ffd23f','#3fa34d'][i]+'" stroke="'+IK+'" stroke-width="1.5"/>').join('')+'<path d="M-10 -20h20l-2 20h-16Z" fill="#c9915a" stroke="'+IK+'" stroke-width="1.5"/>';
   case 'parcels': return '<rect x="-30" y="-24" width="28" height="24" fill="#c9915a" stroke="#7a5228" stroke-width="2"/><rect x="0" y="-18" width="22" height="18" fill="#d9a57a" stroke="#7a5228" stroke-width="2"/><rect x="-22" y="-44" width="22" height="20" fill="#e0b07a" stroke="#7a5228" stroke-width="2"/>';
   case 'annex': return [0,1,2,3,4,5].map(i=>'<rect x="'+(-30+i*10)+'" y="'+(-28+(i%2)*4)+'" width="8" height="'+(28-(i%2)*4)+'" fill="'+['#e2455f','#5fa2f5','#ffd23f','#3fa34d','#7a5cff','#ff8c42'][i]+'" stroke="'+IK+'" stroke-width="1"/>').join('');
   case 'farm': return '<path d="M-14 0h28l-4-18h-20Z" fill="#c0603a" stroke="'+IK+'" stroke-width="2"/><path d="M0 -18c-14-10-10-28 0-30c10 2 14 20 0 30Z" fill="#3fa34d" stroke="#2f6b3a" stroke-width="1.5"/>';
   case 'garden': return '<path d="M-8 0h16l2-24h-20Z" fill="#8fd3ff" stroke="'+IK+'" stroke-width="2"/><text x="-12" y="-26" font-size="20">💐</text>';
   case 'mine': return '<rect x="-24" y="-6" width="48" height="6" fill="#5c6b80"/><path d="M-20 -6l6-12h28l6 12Z" fill="#ffd23f" stroke="#a87a12" stroke-width="2"/><path class="spk" d="M14 -26l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#fff"/>';
   case 'workshop': return '<rect x="-50" y="-34" width="100" height="68" rx="3" fill="#c9915a" stroke="'+IK+'" stroke-width="2"/>'+[[-34,-16],[-12,-16],[10,-16],[30,-16]].map(([a,b],i)=>'<path d="M'+a+' '+b+'v'+(26+i%2*6)+'" stroke="#5c6b80" stroke-width="5" stroke-linecap="round"/>').join('');
   case 'security': return '<rect x="-14" y="-8" width="28" height="14" rx="4" fill="#e8eef5" stroke="'+IK+'" stroke-width="2"/><circle cx="8" cy="-1" r="3" fill="#e2455f" class="spk"/><path d="M0 -8v-10" stroke="'+IK+'" stroke-width="2"/>';
   case 'gazebo': return '<path d="M-44 0v-60a20 20 0 0 1 20-20h48a20 20 0 0 1 20 20v60Z" fill="#3fa3a3" stroke="'+IK+'" stroke-width="3"/><rect x="-52" y="-40" width="18" height="40" rx="8" fill="#2f8a8a" stroke="'+IK+'" stroke-width="2"/><rect x="34" y="-40" width="18" height="40" rx="8" fill="#2f8a8a" stroke="'+IK+'" stroke-width="2"/><rect x="-34" y="-30" width="68" height="18" rx="6" fill="#4fbcbc"/>';
   case 'studio': return '<path d="M-24 0l18-80M24 0l-18-80M0 -80v80" stroke="#8a5a3c" stroke-width="4"/><rect x="-28" y="-74" width="56" height="44" fill="#fff" stroke="'+IK+'" stroke-width="2"/><path d="M-20 -46l12-12 10 8 14-14" stroke="#5fa2f5" stroke-width="3" fill="none"/>';
  }
  return '';
}
/* ---------- บ้านหลายห้อง ---------- */
const ROOMS=[
 {id:'living',n:'ห้องนั่งเล่น',e:'🛋️'},{id:'kitchen',n:'ห้องครัว',e:'🍳'},{id:'office',n:'ห้องทำงาน',e:'💻'},
 {id:'bedroom',n:'ห้องนอน',e:'🛏️'},{id:'bath',n:'ห้องน้ำ',e:'🛁'},{id:'garage',n:'โรงรถ',e:'🚗'}];
const ROOM_OF={ev:'garage',car:'garage',truck:'garage',workshop:'garage',train:'garage',parcels:'garage',pumpjack:'garage',turbine:'garage',rocket:'garage',
 cafe:'kitchen',foodtruck:'kitchen',bbq:'kitchen',gas:'kitchen',well:'kitchen',vending:'kitchen',garden:'kitchen',farm:'kitchen',
 servers:'office',miner:'office',screen:'office',safe:'office',annex:'office',studio:'office',dish:'office',tower:'office',mine:'office',solar:'office',
 shop:'bedroom',cloudpet:'bedroom',pool:'bedroom',moneytree:'bedroom',doghouse:'bedroom',security:'bedroom',
 lab:'bath',reactor:'bath',
 cinema:'living',gazebo:'living',ring:'living',plane:'living',atm:'living'};
/* ช่องวางต่อห้อง [x,y,ขนาด] */
const RSLOT={
 living:{tv:[[330,250,1]],wall:[[458,150,1],[458,262,1]],floor:[[110,500,1],[280,520,1],[430,500,1],[700,520,1],[880,510,1]],ceiling:[[330,70,1],[760,70,1]],shelf:[[560,170,1],[560,235,1],[560,300,1]]},
 kitchen:{counter:[[560,318,1.3],[700,318,1.3],[840,318,1.3]],fridge:[[960,430,1.2]],wall:[[640,180,1.1]],floor:[[330,520,1.2],[480,520,1.2]],window:[[85,300,1.2]]},
 office:{desk:[[620,430,1.5]],shelf:[[255,175,1.1],[255,245,1.1],[255,315,1.1]],wall:[[800,190,1.4],[960,200,1.1]],floor:[[880,520,1.3],[420,520,1.2]],window:[[85,300,1.2]]},
 bedroom:{floor:[[300,520,1.2],[200,470,1.1],[860,520,1.2]],shelf:[[420,330,1.1]],ceiling:[[560,80,1.2]],wall:[[700,170,1.1]]},
 bath:{shelf:[[790,200,1.2],[850,200,1.2]],floor:[[300,520,1.2]]},
 garage:{bay:[[360,470,3.2],[700,470,3.2]],wall:[[880,200,1.4],[180,230,1.1]],floor:[[900,520,1.6],[520,530,1.3],[120,500,1.3]]}};
const ITEM_SLOTS={servers:['desk','floor'],miner:['desk','floor'],screen:['wall'],safe:['wall'],annex:['shelf','floor'],studio:['floor'],dish:['shelf','desk'],tower:['shelf','desk'],mine:['shelf'],solar:['window'],
 ev:['bay'],car:['bay'],truck:['bay'],workshop:['wall'],train:['floor'],parcels:['floor'],pumpjack:['floor'],turbine:['floor'],rocket:['floor'],
 cafe:['counter'],foodtruck:['counter'],bbq:['counter'],gas:['counter'],well:['counter'],vending:['fridge'],garden:['counter','window'],farm:['window','floor'],
 shop:['floor'],cloudpet:['ceiling'],pool:['shelf','floor'],moneytree:['shelf'],doghouse:['floor'],security:['wall','ceiling'],lab:['shelf'],reactor:['shelf'],
 cinema:['tv'],gazebo:['floor'],ring:['floor'],plane:['ceiling'],atm:['floor']};
function allocItems(list){
  const out={}, used={}, byK={}; ROOMS.forEach(r=>out[r.id]=[]);
  const place=(it,room)=>{ for(const sl of (ITEM_SLOTS[it.k]||['floor'])){ const S=RSLOT[room][sl]; if(!S) continue; const key=room+':'+sl, i=used[key]||0; if(i<S.length){ used[key]=i+1; it.pos=S[i]; it.room=room; out[room].push(it); return true; } } return false; };
  list.forEach(d=>{ const P=typeof personaOf==='function'?personaOf(d):null; if(!P) return; const k=DECOR_OF[P.prop]; if(!k||!IN_ITEM[k]) return;
    if(byK[k]){ byK[k].who.push(d.t); return; } const it={k,who:[d.t],name:IN_ITEM[k][0]}; byK[k]=it;
    if(!place(it,ROOM_OF[k]||'living')) place(it,'living')||place(it,'bedroom')||place(it,'office'); });
  return out;
}
const PALETTE=L=>({wall:['#d9c7a3','#e8dcc0','#f4ead8','#eaf2ff','#fff6e8'][L],side:['#cbb78f','#dccdb0','#e8dcc6','#dce7f7','#f4e8d2'][L],floor:['#a8774a','#b98656','#c99766','#d0a070','#8a5a3c'][L]});
function shell(L,opt){
  const C=PALETTE(L); opt=opt||{};
  let s='<rect width="1000" height="560" fill="'+(opt.wall||C.wall)+'"/>';
  s+='<path d="M0 0L170 70V430L0 560Z" fill="'+(opt.side||C.side)+'" stroke="'+IK+'" stroke-width="2"/><path d="M170 70H1000M170 430H1000" stroke="'+IK+'" stroke-width="2"/>';
  s+='<path d="M0 560L170 430H1000V560Z" fill="'+(opt.floor||C.floor)+'"/>';
  if(opt.tiles) s+=Array.from({length:12},(_,i)=>'<path d="M'+(170+i*75)+' 430L'+(i*95-60)+' 560" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>').join('')+'<path d="M80 495H1000" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>';
  else if(!opt.concrete) s+=Array.from({length:9},(_,i)=>'<path d="M'+(170+i*100)+' 430L'+(i*125-40)+' 560" stroke="'+IK+'" stroke-opacity=".25" stroke-width="2"/>').join('');
  if(!opt.nowin) s+='<path d="M50 200L120 180V330L50 360Z" fill="#9bd8ff" stroke="'+IK+'" stroke-width="3"/><path d="M85 190V345M50 280L120 255" stroke="'+IK+'" stroke-width="2"/>';
  // สภาพตามเลเวล
  if(L===0) s+='<path d="M400 90l10 30-14 20 16 30" stroke="#6a5a3a" stroke-width="3" fill="none"/><path d="M260 120q20 -10 40 10q10 40 -20 50q-30 -10 -20 -60Z" fill="#8a7a4a" opacity=".4"/><path d="M780 260q30 -10 40 30q-10 40 -50 20q-10 -30 10 -50Z" fill="#8a7a4a" opacity=".35"/><rect x="190" y="400" width="30" height="20" fill="#c0503a" stroke="'+IK+'" transform="rotate(-12 205 410)"/>';
  if(L===1) s+='<rect x="380" y="100" width="40" height="40" fill="'+C.wall+'" stroke="#c0b090" stroke-dasharray="4 3"/>';
  if(L>=2&&!opt.noRug) s+='<ellipse cx="'+(opt.rugX||420)+'" cy="505" rx="200" ry="38" fill="'+(L>=4?'#a8202f':'#e2455f')+'" opacity=".85"/><ellipse cx="'+(opt.rugX||420)+'" cy="505" rx="170" ry="28" fill="none" stroke="#ffd23f" stroke-width="3" stroke-dasharray="10 8"/>';
  if(L>=2&&!opt.nowin) s+='<path d="M40 190Q30 270 46 370M130 170Q140 260 124 340" stroke="#7a5cff" stroke-width="12" fill="none" opacity=".85"/>';
  if(L>=4) s+='<path d="M170 72H1000" stroke="#c9a24a" stroke-width="6"/>';
  s+= L<=1 ? '<path d="'+(opt.lampX?'M'+opt.lampX:'M600')+' 0v60" stroke="'+IK+'" stroke-width="2"/><circle cx="'+(opt.lampX||600)+'" cy="66" r="9" fill="#fff6c4" stroke="'+IK+'" stroke-width="1.5"/>' : L>=4&&!opt.noChand ? '<path d="M'+(opt.lampX||600)+' 10v30" stroke="#c9a24a" stroke-width="3"/><path d="M'+((opt.lampX||600)-40)+' 40h80l-10 24h-60Z" fill="#ffd23f" stroke="#a87a12" stroke-width="2"/>' : '<ellipse cx="'+(opt.lampX||600)+'" cy="80" rx="46" ry="12" fill="#fff6c4" stroke="'+IK+'" stroke-width="2"/>';
  return s;
}
const ROOM_BASE={
 living:L=>{ let s=shell(L);
   s+='<rect x="520" y="120" width="120" height="310" fill="#9a6a3c" stroke="'+IK+'" stroke-width="3"/>'+[0,1,2,3].map(i=>'<rect x="530" y="'+(130+i*66)+'" width="100" height="58" fill="#7a4a2a"/>').join('');
   s+='<rect x="700" y="340" width="230" height="90" rx="10" fill="'+(L>=2?'#3fa3a3':'#8a7a6a')+'" stroke="'+IK+'" stroke-width="3"/><rect x="690" y="320" width="250" height="40" rx="14" fill="'+(L>=2?'#2f8a8a':'#7a6a5a')+'" stroke="'+IK+'" stroke-width="3"/>';
   if(L>=3) s+='<rect x="200" y="96" width="76" height="54" fill="#fff" stroke="#c9a24a" stroke-width="6"/><path d="M208 144l20-22 16 12 14-16 12 26Z" fill="#5fa2f5"/><path d="M60 540h34l-5 -30h-24Z" fill="#c0603a" stroke="'+IK+'" stroke-width="1.5"/><path d="M77 510c-34-22-24-66 0-78c24 12 34 56 0 78Z" fill="#3fa34d"/>';
   return s; },
 kitchen:L=>{ let s=shell(L,{rugX:400,lampX:500});
   s+='<rect x="480" y="330" width="440" height="100" fill="#9a6a3c" stroke="'+IK+'" stroke-width="3"/><rect x="470" y="318" width="460" height="14" fill="'+(L>=3?'#e8eef5':'#c8b898')+'" stroke="'+IK+'" stroke-width="2"/>'+[0,1,2,3,4].map(i=>'<rect x="'+(490+i*86)+'" y="342" width="76" height="78" fill="#8a5a3c" stroke="'+IK+'" stroke-width="1.5"/>').join('');
   s+='<rect x="480" y="110" width="440" height="80" fill="#9a6a3c" stroke="'+IK+'" stroke-width="3"/>'+[0,1,2,3,4].map(i=>'<rect x="'+(490+i*86)+'" y="120" width="76" height="60" fill="'+(L>=3?'#b98656':'#8a5a3c')+'" stroke="'+IK+'" stroke-width="1.5"/>').join('');
   s+='<rect x="760" y="306" width="70" height="14" rx="4" fill="#a3acba" stroke="'+IK+'" stroke-width="2"/><path d="M795 306v-26h14" stroke="#8a96a8" stroke-width="5" fill="none"/>';
   if(L===0) s+='<path d="M560 200q20 40 0 70" stroke="#8a7a4a" stroke-width="8" opacity=".4"/>';
   return s; },
 office:L=>{ let s=shell(L,{rugX:620,lampX:640});
   s+='<rect x="190" y="110" width="140" height="320" fill="#9a6a3c" stroke="'+IK+'" stroke-width="3"/>'+[0,1,2,3].map(i=>'<rect x="200" y="'+(120+i*76)+'" width="120" height="66" fill="#7a4a2a"/>').join('');
   s+='<rect x="490" y="420" width="260" height="10" fill="#8a5a3c" stroke="'+IK+'" stroke-width="2"/><path d="M500 430v90M740 430v90" stroke="#8a5a3c" stroke-width="8"/>';
   s+='<path d="M600 520v-40h50v40M590 480h70v-50q0-12-12-12h-46q-12 0-12 12Z" fill="'+(L>=2?'#2a2f3a':'#6a5a4a')+'" stroke="'+IK+'" stroke-width="2"/>';
   return s; },
 bedroom:L=>{ let s=shell(L,{rugX:300,lampX:560});
   s+='<rect x="560" y="330" width="380" height="130" rx="12" fill="'+(L>=3?'#fff':'#e8dcc0')+'" stroke="'+IK+'" stroke-width="3"/><rect x="560" y="290" width="380" height="50" rx="12" fill="#8a5a3c" stroke="'+IK+'" stroke-width="3"/>';
   s+='<rect x="580" y="334" width="90" height="34" rx="14" fill="#fff" stroke="'+IK+'" stroke-width="2"/><path d="M700 340h230v118H700Z" fill="'+(L>=2?'#7a5cff':'#b8a888')+'" opacity=".9"/>';
   s+='<rect x="380" y="340" width="80" height="90" fill="#9a6a3c" stroke="'+IK+'" stroke-width="3"/><rect x="390" y="370" width="60" height="22" fill="#8a5a3c"/>';
   if(L>=3) s+='<path d="M420 330l-14-30h28Z" fill="#ffe08a" stroke="'+IK+'" stroke-width="2"/><rect x="417" y="300" width="6" height="30" fill="'+IK+'"/>';
   return s; },
 bath:L=>{ let s=shell(L,{tiles:true,noRug:true,lampX:520,wall:L>=2?'#dff5f5':'#cfc8b0',floor:L>=2?'#cfe6ea':'#a89a7a'});
   s+=Array.from({length:7},(_,i)=>'<path d="M170 '+(110+i*46)+'H1000" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>').join('');
   s+='<path d="M200 380h300v40a40 40 0 0 1-40 40H240a40 40 0 0 1-40-40Z" fill="#fff" stroke="'+IK+'" stroke-width="3"/><rect x="190" y="370" width="320" height="16" rx="8" fill="#e8eef5" stroke="'+IK+'" stroke-width="2"/><path d="M470 370v-60h20" stroke="#a3acba" stroke-width="5" fill="none"/>';
   s+='<rect x="580" y="350" width="50" height="80" rx="10" fill="#fff" stroke="'+IK+'" stroke-width="3"/><ellipse cx="605" cy="350" rx="34" ry="14" fill="#fff" stroke="'+IK+'" stroke-width="3"/><rect x="576" y="280" width="58" height="60" rx="8" fill="#fff" stroke="'+IK+'" stroke-width="2"/>';
   s+='<rect x="740" y="330" width="160" height="100" fill="'+(L>=2?'#fff':'#e8dcc0')+'" stroke="'+IK+'" stroke-width="3"/><ellipse cx="820" cy="334" rx="50" ry="10" fill="#bfe6ff" stroke="'+IK+'" stroke-width="2"/>';
   s+='<rect x="750" y="150" width="140" height="120" rx="6" fill="#bfe6ff" stroke="'+IK+'" stroke-width="4"/><path d="M770 170l30 -10M770 190l50 -20" stroke="#fff" stroke-width="3"/>';
   if(L===0) s+='<path d="M300 200q14 30-6 60" stroke="#6a8a5a" stroke-width="10" opacity=".35"/>';
   if(L>=3) s+='<path d="M220 360q20-30 40 0" stroke="#ff8fbd" stroke-width="0"/><text x="214" y="364" font-size="22">🧴</text><text x="250" y="364" font-size="22">🦆</text>';
   return s; },
 garage:L=>{ let s=shell(L,{concrete:true,noRug:true,nowin:true,noChand:true,lampX:520,wall:'#c8ccd4',side:'#b8bcc6',floor:L>=2?'#9aa0ab':'#8a8a80'});
   s+='<rect x="250" y="120" width="620" height="310" fill="#e8eef5" stroke="'+IK+'" stroke-width="3"/>'+Array.from({length:10},(_,i)=>'<path d="M250 '+(150+i*28)+'H870" stroke="#a3acba" stroke-width="3"/>').join('');
   s+='<path d="M250 120h620" stroke="#5c6b80" stroke-width="10"/>';
   if(L===0) s+='<ellipse cx="480" cy="510" rx="80" ry="16" fill="#2a2f3a" opacity=".35"/>';
   if(L>=2) s+='<path d="M300 545L380 445M720 545L640 445" stroke="#ffd23f" stroke-width="6" stroke-dasharray="20 14"/>';
   return s; },
};
function roomSVG(list,roomId){
  const L=roomLevel(list.length), A=allocItems(list), items=(A[roomId]||[]).slice().sort((a,b)=>a.pos[1]-b.pos[1]);
  let s=ROOM_BASE[roomId](L);
  s+='<rect x="440" y="16" width="70" height="30" rx="4" fill="#1a9a55" stroke="'+IK+'" stroke-width="2"/><text x="475" y="37" text-anchor="middle" font-size="16" fill="#fff">🏃➡</text>';
  items.forEach((it,i)=>{ const sc=it.pos[2]||1; s+='<g class="ritem" data-i="'+i+'" transform="translate('+it.pos[0]+' '+it.pos[1]+') scale('+sc+')" style="cursor:pointer">'+itemSVG(it.k)+'</g>'; });
  return {svg:'<svg viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">'+s+'</svg>', items, level:L, counts:Object.fromEntries(ROOMS.map(r=>[r.id,A[r.id].length]))};
}
