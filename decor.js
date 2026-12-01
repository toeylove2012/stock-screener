/* บ้านของฉันที่เปลี่ยนตามหุ้นที่อยู่ในบ้าน: สไตล์ตัวบ้าน + ของตกแต่งตามธุรกิจของแต่ละตัว (วาดใหม่ทั้งหมด) */
const DK='#1d2230';
const DECOR_OF={ // สิ่งของประจำตัว (persona.js) -> ของตกแต่ง
 evplug:'ev',car:'car',truck:'truck',train:'train',chip:'servers',cpu:'servers',memory:'servers',server:'servers',storage:'servers',wafer:'servers',laser:'servers',
 phone:'dish',laptop:'dish',network:'tower',tower:'tower',cable:'tower',cloud:'cloudpet',chat:'cloudpet',search:'cloudpet',code:'servers',database:'servers',chartup:'screen',
 rocket:'rocket',jet:'plane',plane:'plane',solar:'solar',wind:'turbine',atom:'reactor',bolt:'reactor',bulb2:'reactor',
 barrel:'pumpjack',pumpjack:'pumpjack',fuel:'pumpjack',pipe:'pumpjack',drill:'pumpjack',flame:'gas',cylinder:'gas',drop:'well',
 vault:'safe',vaultbox:'safe',briefcase:'safe',coin:'moneytree',card:'atm',paycheck:'atm',bell:'moneytree',umbrella:'gazebo',shieldplus:'gazebo',crypto:'miner',calc:'atm',
 pill:'lab',syringe:'lab',dna:'lab',microscope:'lab',flask:'lab',heart:'lab',bandaid:'lab',hospital:'lab',tooth:'lab',robotarm:'lab',paw:'doghouse',people:'gazebo',
 play:'cinema',film:'cinema',gamepad:'cinema',ticket:'cinema',megaphone:'cinema',news:'cinema',wrestle:'ring',
 burger:'foodtruck',pizza:'foodtruck',burrito:'foodtruck',chicken:'foodtruck',meat:'bbq',coffee:'cafe',candy:'cafe',cereal:'cafe',
 soda:'vending',can:'vending',beer:'vending',bottle:'vending',
 cart:'shop',mall:'shop',handbag:'shop',shirt:'shop',shoe:'shop',lipstick:'shop',box:'parcels',cardbox:'parcels',warehouse:'parcels',scanner:'parcels',pin:'car',
 bed:'pool',ship:'pool',casino:'pool',dice:'pool',globe:'plane',key:'annex',build:'annex',building:'annex',apartment:'annex',map:'annex',locker:'annex',
 toy:'shop',tree:'farm',sprout:'farm',grain:'farm',leaf:'farm',tractor:'farm',soap:'garden',bin:'garden',
 gold:'mine',copper:'mine',rock:'mine',steel:'mine',paint:'garden',glass:'garden',
 hammer:'workshop',wrench:'workshop',tools:'workshop',excavator:'workshop',elevator:'annex',scale:'workshop',fan:'workshop',gauge:'workshop',watch:'dish',
 shield:'security',lock:'security',badge:'security',compass:'studio',
};
/* ช่องวาง: back = หลังรั้ว (ของสูง), yard = สนาม, drive = หน้าบ้าน, roof = บนหลังคา, sky = บนฟ้า, pond = บ่อ */
const DECOR_SLOT={ev:'drive',car:'drive',truck:'drive',foodtruck:'drive',train:'yard',servers:'back',dish:'roof',tower:'back',cloudpet:'sky',screen:'yard',rocket:'back',plane:'sky',solar:'roof',turbine:'back',reactor:'back',
 pumpjack:'back',gas:'back',well:'yard',safe:'yard',moneytree:'yard',atm:'yard',gazebo:'yard',miner:'yard',lab:'back',doghouse:'yard',cinema:'back',ring:'yard',bbq:'yard',cafe:'yard',vending:'yard',
 shop:'yard',parcels:'yard',pool:'pond',annex:'back',farm:'yard',garden:'yard',mine:'back',workshop:'back',security:'roof',studio:'back'};
const SLOTS={drive:[[95,640],[590,640]],roof:[[0,0],[1,0],[2,0]],back:[[660,445],[800,440],[940,445],[1080,440],[1200,445]],
 yard:[[700,600],[880,640],[1060,600],[640,740],[840,780],[1040,760],[1200,700],[480,800]],sky:[[1000,150],[650,120],[1250,110]],pond:[[1300,610]]};
function decoSVG(k,x,y,N){
  const win=N?'#ffe08a':'#bfe6ff', g=(s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>';
  switch(k){
   case 'ev': return g('<rect x="-62" y="-40" width="10" height="40" rx="3" fill="#3a4256"/><rect x="-64" y="-46" width="14" height="10" rx="3" fill="#3fd07a"/><path d="M-50 -22 q10 -6 18 2" stroke="'+DK+'" stroke-width="2.5" fill="none"/><path d="M-40 -4 l6 -18 a8 8 0 0 1 7 -5 h56 a8 8 0 0 1 7 5 l6 18 v6 h-82Z" fill="#e8eef5" stroke="'+DK+'" stroke-width="2.5"/><path d="M-28 -22 h50 l4 12 h-58Z" fill="#2a2f3a"/><circle cx="-24" cy="3" r="8" fill="'+DK+'"/><circle cx="26" cy="3" r="8" fill="'+DK+'"/><path class="spk" d="M2 -40 l-6 9 h5 l-3 8 8 -11 h-5 l3 -6Z" fill="#3fd07a"/>');
   case 'car': return g('<path d="M-40 -4 l8 -16 a8 8 0 0 1 7 -5 h44 a8 8 0 0 1 7 5 l14 16 v8 h-80Z" fill="#ff5c5c" stroke="'+DK+'" stroke-width="2.5"/><path d="M-26 -20 h36 l8 10 h-50Z" fill="'+win+'"/><circle cx="-22" cy="4" r="8" fill="'+DK+'"/><circle cx="26" cy="4" r="8" fill="'+DK+'"/>');
   case 'truck': return g('<rect x="-52" y="-34" width="56" height="34" fill="#fff" stroke="'+DK+'" stroke-width="2.5"/><path d="M4 -24 h24 l14 14 v10 h-38Z" fill="#ffb020" stroke="'+DK+'" stroke-width="2.5"/><circle cx="-36" cy="2" r="7" fill="'+DK+'"/><circle cx="26" cy="2" r="7" fill="'+DK+'"/>');
   case 'foodtruck': return g('<rect x="-56" y="-46" width="96" height="46" rx="6" fill="#ffd23f" stroke="'+DK+'" stroke-width="2.5"/><rect x="-46" y="-38" width="50" height="20" fill="'+win+'" stroke="'+DK+'" stroke-width="1.5"/><path d="M-50 -46 h86 l-6 -10 h-74Z" fill="#e2455f" stroke="'+DK+'" stroke-width="2"/><circle cx="-34" cy="2" r="8" fill="'+DK+'"/><circle cx="24" cy="2" r="8" fill="'+DK+'"/><text x="22" y="-22" font-size="16">🍔</text><path class="flt" d="M-20 -60 q4 -8 0 -14 M-8 -62 q4 -8 0 -14" stroke="#a3acba" stroke-width="2" fill="none"/>');
   case 'train': return g('<ellipse cx="0" cy="0" rx="90" ry="24" fill="none" stroke="#8a5a3c" stroke-width="5" stroke-dasharray="4 6"/><g class="orbit"><rect x="-22" y="-30" width="30" height="22" rx="4" fill="#e2455f" stroke="'+DK+'" stroke-width="2"/><rect x="8" y="-24" width="20" height="16" rx="3" fill="#ffd23f" stroke="'+DK+'" stroke-width="2"/><circle class="flt" cx="-14" cy="-40" r="5" fill="#fff" opacity=".8"/></g>');
   case 'servers': return g('<rect x="-50" y="-90" width="100" height="90" fill="#2a2f3a" stroke="'+DK+'" stroke-width="2.5"/><path d="M-56 -90 h112 l-8 -14 h-96Z" fill="#3a4256"/>'+[0,1,2].map(i=>'<rect x="-40" y="'+(-80+i*26)+'" width="80" height="18" rx="2" fill="#3a4256"/><circle class="spk" style="animation-delay:'+i*.3+'s" cx="'+(-30)+'" cy="'+(-71+i*26)+'" r="3" fill="#7dffb0"/><circle class="spk" style="animation-delay:'+(i*.3+.5)+'s" cx="-20" cy="'+(-71+i*26)+'" r="3" fill="#3ad7ff"/>').join('')+'<rect x="-10" y="-112" width="20" height="10" fill="#7dffb0" opacity=".6" class="spk"/>');
   case 'dish': return g('<path d="M-16 0 a18 12 0 0 1 32 -18" fill="#e8eef5" stroke="'+DK+'" stroke-width="2.5"/><path d="M0 -8 l10 -16" stroke="'+DK+'" stroke-width="2"/><circle cx="11" cy="-25" r="3" fill="#e2455f"/><path class="spk" d="M16 -30 a8 8 0 0 1 8 -8 M20 -26 a14 14 0 0 1 12 -12" stroke="#2f7de1" stroke-width="2" fill="none"/>');
   case 'tower': return g('<path d="M0 -150 L-30 0 M0 -150 L30 0 M-20 -50 h40 M-12 -100 h24" stroke="#5c6b80" stroke-width="5" fill="none"/><circle class="spk" cy="-154" r="6" fill="#e2455f"/><path class="spk" d="M-18 -164 a24 24 0 0 0 0 20 M18 -164 a24 24 0 0 1 0 20" stroke="#2f7de1" stroke-width="3" fill="none"/>');
   case 'cloudpet': return g('<g class="flt"><path d="M-40 10 a18 18 0 0 1 4 -34 a24 24 0 0 1 44 -6 a18 18 0 0 1 18 40Z" fill="#fff" stroke="#8fb3d9" stroke-width="2.5"/><circle cx="-6" cy="-6" r="3" fill="'+DK+'"/><circle cx="12" cy="-6" r="3" fill="'+DK+'"/><path d="M-2 2 q5 4 10 0" stroke="'+DK+'" stroke-width="2" fill="none"/></g>');
   case 'screen': case 'cinema': return g('<rect x="-4" y="-40" width="8" height="40" fill="#5c6b80"/><rect x="'+(k==='cinema'?-80:-55)+'" y="'+(k==='cinema'?-150:-100)+'" width="'+(k==='cinema'?160:110)+'" height="'+(k==='cinema'?100:64)+'" rx="6" fill="#16203a" stroke="'+DK+'" stroke-width="3"/>'+(k==='cinema'?'<path d="M-10 -116 v36 l30 -18Z" fill="#fff" opacity=".9"/><text x="-70" y="-56" font-size="22">🍿</text>':'<path d="M-46 -48 l18 -14 l14 8 l26 -24 l22 12" stroke="#3fd07a" stroke-width="3" fill="none"/>'));
   case 'rocket': return g('<rect x="-40" y="-8" width="80" height="10" fill="#5c6b80"/><g class="hover"><path d="M0 -150 C22 -126 24 -80 18 -10 H-18 C-24 -80 -22 -126 0 -150Z" fill="#fff" stroke="'+DK+'" stroke-width="3"/><circle cy="-100" r="9" fill="#5fa2f5" stroke="'+DK+'" stroke-width="2"/><path d="M-18 -40 l-18 34 h18Z M18 -40 l18 34 h-18Z" fill="#e2455f" stroke="'+DK+'" stroke-width="2"/></g><rect x="34" y="-130" width="10" height="130" fill="#a3acba"/>');
   case 'plane': return g('<g class="drift" style="animation-duration:40s"><path d="M-40 0 l60 -8 l14 -14 l8 2 l-6 14 l20 -2 l4 6 l-24 6 l-4 16 l-8 0 l0 -14 l-60 4Z" fill="#e8eef5" stroke="'+DK+'" stroke-width="2"/></g>');
   case 'solar': return g('<path d="M0 0 l60 -26 l20 14 l-60 26Z" fill="#1f3c6e" stroke="#9fe0ff" stroke-width="2"/><path d="M20 -8 l20 14 M40 -17 l20 14 M10 -4 l60 -26" stroke="#9fe0ff" stroke-width="1"/>');
   case 'turbine': return g('<path d="M-4 0 L-2 -140 h4 L4 0Z" fill="#e8eef5" stroke="#8a96a8"/><g style="transform-box:fill-box;transform-origin:center;animation:spin 4s linear infinite"><path d="M0 -140 l-4 -60 h8Z M0 -140 l50 32 -4 6Z M0 -140 l-50 32 4 6Z" fill="#fff" stroke="#8a96a8" stroke-width="1.5"/></g><circle cy="-140" r="5" fill="#8a96a8"/>');
   case 'reactor': return g('<path d="M-40 0 C-30 -40 -34 -70 -26 -100 h52 C34 -70 30 -40 40 0Z" fill="#e8eef5" stroke="'+DK+'" stroke-width="2.5"/><circle cx="0" cy="-40" r="14" fill="#3fd07a" class="spk"/><path class="flt" d="M-14 -110 q-10 -20 6 -30 q20 -6 22 14" fill="#fff" opacity=".8"/>');
   case 'pumpjack': return g('<path d="M-50 0 H50 M-10 0 L0 -60 L10 0" stroke="'+DK+'" stroke-width="4" fill="none"/><g style="transform-box:fill-box;transform-origin:50% 50%;animation:nod 2.4s ease-in-out infinite"><path d="M-56 -66 L60 -54" stroke="#ffb020" stroke-width="9" stroke-linecap="round"/><path d="M-60 -76 a10 14 0 0 1 0 22" stroke="#ffb020" stroke-width="6" fill="none"/></g><rect x="20" y="-24" width="30" height="24" fill="#2a2f3a"/><path d="M-60 -56 V0" stroke="'+DK+'" stroke-width="2"/>');
   case 'gas': return g('<rect x="-40" y="-70" width="80" height="70" rx="30" fill="#5fa2f5" stroke="'+DK+'" stroke-width="2.5"/><path d="M-10 -86 l10 -14 l10 14" stroke="#e2455f" stroke-width="3" fill="#ffb020"/><path d="M-40 -30 h80" stroke="#fff" stroke-width="3"/>');
   case 'well': return g('<ellipse rx="28" ry="10" fill="#5fc4ff" stroke="'+DK+'" stroke-width="2.5"/><path d="M-26 0 v-36 M26 0 v-36 M-32 -38 h64" stroke="#8a5a3c" stroke-width="5"/><path d="M0 -38 v18" stroke="'+DK+'" stroke-width="2"/><rect x="-6" y="-22" width="12" height="10" fill="#8a96a8"/>');
   case 'safe': return g('<rect x="-30" y="-56" width="60" height="56" rx="6" fill="#ffd23f" stroke="#a87a12" stroke-width="3"/><circle cy="-28" r="13" fill="#fff6c4" stroke="#a87a12" stroke-width="2.5"/><path d="M0 -40 v24 M-12 -28 h24" stroke="#a87a12" stroke-width="2"/><path class="spk" d="M34 -62 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2Z" fill="#fff"/>');
   case 'moneytree': return g('<rect x="-5" y="-40" width="10" height="40" fill="#8a5a3c"/><circle cy="-60" r="34" fill="#3fa34d"/>'+[[-18,-70],[10,-80],[16,-52],[-10,-48],[0,-66]].map(([a,b])=>'<circle cx="'+a+'" cy="'+b+'" r="6" fill="#ffd23f" stroke="#a87a12" stroke-width="1.5" class="spk"/>').join(''));
   case 'atm': return g('<rect x="-26" y="-70" width="52" height="70" rx="4" fill="#2f5fd6" stroke="'+DK+'" stroke-width="2.5"/><rect x="-18" y="-60" width="36" height="22" fill="#bff0c8"/><rect x="-14" y="-28" width="28" height="4" fill="'+DK+'"/><text x="0" y="-44" text-anchor="middle" font-size="11" font-weight="900" fill="#1a7f4b">$$$</text>');
   case 'miner': return g('<rect x="-36" y="-40" width="72" height="40" rx="4" fill="#3a4256" stroke="'+DK+'" stroke-width="2.5"/>'+[0,1,2].map(i=>'<circle cx="'+(-20+i*20)+'" cy="-20" r="8" fill="#5c6b80" stroke="#a3acba" style="transform-box:fill-box;transform-origin:center;animation:spin 1s linear infinite"/>').join('')+'<circle class="flt" cy="-58" r="12" fill="#f7931a"/><text y="-53" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">₿</text>');
   case 'lab': return g('<path d="M-60 0 V-60 Q0 -110 60 -60 V0Z" fill="#dff7ff" stroke="#5fa2f5" stroke-width="3" opacity=".9"/><path d="M-60 -60 Q0 -110 60 -60" stroke="#5fa2f5" stroke-width="2" fill="none"/><path d="M-20 -60 V0 M20 -60 V0" stroke="#5fa2f5" stroke-width="1.5"/><text x="-12" y="-18" font-size="22">🧪</text><path class="flt" d="M30 -30 a5 5 0 1 0 1 0" fill="#7dffb0"/>');
   case 'doghouse': return g('<path d="M-28 0 V-30 L0 -52 L28 -30 V0Z" fill="#c9915a" stroke="'+DK+'" stroke-width="2.5"/><path d="M-10 0 v-16 a10 10 0 0 1 20 0 v16Z" fill="#3a2616"/><text x="20" y="-4" font-size="20">🐶</text>');
   case 'ring': return g('<rect x="-50" y="-10" width="100" height="14" fill="#e2455f"/><path d="M-50 -10 V-50 M50 -10 V-50 M-50 -44 h100 M-50 -32 h100" stroke="'+DK+'" stroke-width="2.5"/><text x="-12" y="-16" font-size="20">🥊</text>');
   case 'bbq': return g('<path d="M-24 -30 a24 18 0 0 0 48 0Z" fill="#2a2f3a"/><path d="M-16 -16 l-10 16 M16 -16 l10 16" stroke="'+DK+'" stroke-width="3"/><path class="flt" d="M-8 -40 q-6 -10 0 -18 M6 -40 q-6 -10 0 -18" stroke="#a3acba" stroke-width="2" fill="none"/><text x="-10" y="-32" font-size="14">🥩</text>');
   case 'cafe': return g('<rect x="-40" y="-44" width="80" height="44" fill="#c9915a" stroke="'+DK+'" stroke-width="2.5"/><path d="M-46 -44 h92 l-6 -16 h-80Z" fill="#fff" stroke="'+DK+'" stroke-width="2"/><path d="M-40 -60 h12 v8 h-12Z M-16 -60 h12 v8 h-12Z M8 -60 h12 v8 h-12Z" fill="#e2455f"/><text x="-10" y="-14" font-size="20">☕</text>');
   case 'vending': return g('<rect x="-24" y="-74" width="48" height="74" rx="4" fill="#e2455f" stroke="'+DK+'" stroke-width="2.5"/><rect x="-18" y="-66" width="26" height="44" fill="'+win+'"/>'+[0,1,2].map(i=>'<rect x="-15" y="'+(-62+i*14)+'" width="20" height="8" rx="2" fill="'+['#ffd23f','#3fd07a','#5fa2f5'][i]+'"/>').join('')+'<rect x="12" y="-60" width="6" height="16" fill="#3a4256"/>');
   case 'shop': return g('<rect x="-46" y="-50" width="92" height="50" fill="#fff" stroke="'+DK+'" stroke-width="2.5"/><path d="M-50 -50 h100 l-6 -14 h-88Z" fill="#ff8fbd" stroke="'+DK+'" stroke-width="2"/><rect x="-38" y="-40" width="34" height="40" fill="'+win+'"/><text x="6" y="-16" font-size="20">🛍️</text>');
   case 'parcels': return g('<rect x="-34" y="-28" width="30" height="28" fill="#c9915a" stroke="#7a5228" stroke-width="2"/><rect x="-2" y="-22" width="26" height="22" fill="#d9a57a" stroke="#7a5228" stroke-width="2"/><rect x="-24" y="-50" width="26" height="22" fill="#e0b07a" stroke="#7a5228" stroke-width="2"/><g class="flt"><path d="M20 -84 h30 M35 -84 v8" stroke="'+DK+'" stroke-width="2"/><rect x="26" y="-76" width="18" height="10" rx="3" fill="#3a4256"/><rect x="29" y="-66" width="12" height="10" fill="#c9915a" stroke="#7a5228"/></g>');
   case 'pool': return g('<ellipse rx="70" ry="22" fill="#fff" opacity=".35"/><g class="flt"><path d="M-30 -6 h60 l-10 14 h-40Z" fill="#fff" stroke="'+DK+'" stroke-width="2.5"/><rect x="-14" y="-24" width="28" height="18" fill="#fff" stroke="'+DK+'" stroke-width="2"/><rect x="-10" y="-20" width="8" height="6" fill="'+win+'"/><path d="M14 -24 v-10 l12 6" fill="#ffd23f" stroke="'+DK+'" stroke-width="1.5"/></g>');
   case 'annex': return g('<rect x="-50" y="-110" width="100" height="110" fill="#e8eef5" stroke="'+DK+'" stroke-width="2.5"/>'+[0,1,2,3,4,5].map(i=>'<rect x="'+(-38+(i%3)*28)+'" y="'+(-98+Math.floor(i/3)*36)+'" width="18" height="22" fill="'+win+'"/>').join('')+'<rect x="-10" y="-28" width="20" height="28" fill="#8a5a3c"/><path d="M-56 -110 h112 l-8 -12 h-96Z" fill="#5c6b80"/>');
   case 'farm': return g('<rect x="-60" y="-24" width="120" height="30" rx="6" fill="#8a5a3c"/>'+[0,1,2,3,4].map(i=>'<path d="M'+(-48+i*24)+' -24 v-14 m0 4 q-8 -6 -10 -14 q8 2 10 10 m0 -4 q8 -8 10 -12 q-2 10 -10 12" stroke="#3fa34d" stroke-width="2" fill="#5fbf4a"/>').join('')+'<text x="44" y="-30" font-size="18">🌻</text>');
   case 'garden': return g('<ellipse rx="54" ry="16" fill="#5fbf4a"/>'+[[-30,-6,'🌷'],[-6,-10,'🌼'],[18,-6,'🌸']].map(([a,b,e])=>'<text x="'+a+'" y="'+b+'" font-size="18">'+e+'</text>').join(''));
   case 'mine': return g('<path d="M-60 0 Q-50 -80 0 -86 Q50 -80 60 0Z" fill="#8a96a8" stroke="'+DK+'" stroke-width="2.5"/><path d="M-22 0 V-36 a22 22 0 0 1 44 0 V0Z" fill="#2a2f3a"/><path d="M-30 -36 h60" stroke="#8a5a3c" stroke-width="5"/><g class="spk"><path d="M34 -50 l8 -6 l6 8 l-8 6Z" fill="#ffd23f" stroke="#a87a12"/></g><rect x="-14" y="-8" width="28" height="12" rx="3" fill="#a3acba" stroke="'+DK+'"/>');
   case 'workshop': return g('<rect x="-50" y="-60" width="100" height="60" fill="#d9a57a" stroke="'+DK+'" stroke-width="2.5"/><path d="M-56 -60 L0 -88 L56 -60Z" fill="#8a3a2a" stroke="'+DK+'" stroke-width="2"/><rect x="-30" y="-40" width="60" height="40" fill="#5c6b80"/><path d="M-30 -30 h60 M-30 -20 h60 M-30 -10 h60" stroke="#8a96a8"/><text x="22" y="-66" font-size="16">🔧</text>');
   case 'security': return g('<rect x="-12" y="-10" width="24" height="12" rx="3" fill="#e8eef5" stroke="'+DK+'" stroke-width="2"/><circle cx="8" cy="-4" r="3" fill="#e2455f" class="spk"/><path d="M0 2 v8" stroke="'+DK+'" stroke-width="2"/>');
   case 'gazebo': return g('<path d="M-46 -60 L0 -90 L46 -60Z" fill="#e2455f" stroke="'+DK+'" stroke-width="2.5"/><path d="M-40 -60 V0 M40 -60 V0" stroke="#fff" stroke-width="5"/><rect x="-46" y="-6" width="92" height="8" fill="#c9915a"/>');
   case 'studio': return g('<rect x="-50" y="-80" width="100" height="80" fill="#fff" stroke="'+DK+'" stroke-width="2.5"/><rect x="-42" y="-72" width="84" height="40" fill="'+win+'"/><path d="M-20 -60 l14 -8 14 8 -14 8Z" fill="#5fa2f5" stroke="'+DK+'" stroke-width="1.5"/><path d="M-20 -60 v12 l14 8 v-12 M8 -60 v12 l-14 8" fill="#2f7de1" stroke="'+DK+'" stroke-width="1.5"/>');
  }
  return '';
}
/* ตัวบ้าน: ขนาดตามจำนวนหุ้น, สไตล์ตามหมวดที่มีมากที่สุด */
function houseStyleOf(list){
  const cnt={}; list.forEach(d=>cnt[d.sec]=(cnt[d.sec]||0)+1);
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0]; const sec=top?top[0]:'';
  const map={'เทคโนโลยี':'modern','สื่อสาร':'modern','การเงิน':'classic','อสังหาริมทรัพย์':'classic','พลังงาน':'brick','อุตสาหกรรม':'brick','วัสดุ':'brick','เฮลท์แคร์':'clinic','สาธารณูปโภค':'clinic','สินค้าฟุ่มเฟือย':'pop','สินค้าจำเป็น':'farmhouse'};
  return {style:map[sec]||'cottage', sec, size:window.HOUSE_SIZE||(list.length>=6?3:list.length>=3?2:1)};
}
function houseSVG(h,N){
  const win=N?'#ffd86b':'#bfe6ff', W=h.size===3?440:h.size===2?360:300, x0=330-W/2, base=468, floors=h.size, H=floors*90+40;
  const pal={modern:['#e8eef5','#2a2f3a'],classic:['#fff6da','#8a6a3a'],brick:['#c0603a','#5c3a2a'],clinic:['#ffffff','#2f7de1'],pop:['#ffb3d1','#7a5cff'],farmhouse:['#fff1c9','#3fa34d'],cottage:['#ffe2c4','#e2553f']}[h.style];
  let s='<rect x="'+x0+'" y="'+(base-H)+'" width="'+W+'" height="'+H+'" rx="6" fill="'+(N?shade(pal[0],.8):pal[0])+'" stroke="'+DK+'" stroke-width="3"/>';
  if(h.style==='modern') s+='<rect x="'+(x0-14)+'" y="'+(base-H-14)+'" width="'+(W+28)+'" height="16" fill="'+pal[1]+'"/><rect x="'+(x0+16)+'" y="'+(base-H+16)+'" width="'+(W-32)+'" height="'+(H-70)+'" fill="'+win+'" stroke="'+DK+'" stroke-width="2" opacity=".9"/>'+Array.from({length:Math.floor((W-32)/50)},(_,i)=>'<path d="M'+(x0+16+(i+1)*50)+' '+(base-H+16)+' v'+(H-70)+'" stroke="'+DK+'" stroke-width="2"/>').join('');
  else {
    const roofC=h.style==='classic'?pal[1]:h.style==='clinic'?'#2f7de1':pal[1];
    s+='<path d="M'+(x0-24)+' '+(base-H+4)+' L'+(330)+' '+(base-H-100)+' L'+(x0+W+24)+' '+(base-H+4)+'Z" fill="'+roofC+'" stroke="'+DK+'" stroke-width="3"/>';
    for(let f=0;f<floors;f++) for(let i=0;i<Math.floor(W/90);i++){ const wx=x0+26+i*90, wy=base-H+40+f*90; s+='<rect x="'+wx+'" y="'+wy+'" width="48" height="44" rx="6" fill="'+win+'" stroke="#fff" stroke-width="5"/>'; }
    if(h.style==='classic') s+=Array.from({length:6},(_,i)=>'<rect x="'+(x0+20+i*(W-40)/5-6)+'" y="'+(base-110)+'" width="12" height="110" fill="#f1e3c0" stroke="'+DK+'" stroke-width="1.5"/>').join('');
    if(h.style==='clinic') s+='<rect x="320" y="'+(base-H-70)+'" width="20" height="40" fill="#e2455f"/><rect x="310" y="'+(base-H-60)+'" width="40" height="20" fill="#e2455f"/>';
    if(h.style==='brick') s+=Array.from({length:Math.floor(H/16)},(_,i)=>'<path d="M'+x0+' '+(base-i*16)+' h'+W+'" stroke="#8a3a2a" stroke-width="1" opacity=".5"/>').join('')+'<rect x="'+(x0+W-60)+'" y="'+(base-H-120)+'" width="30" height="100" fill="#5c3a2a"/>';
  }
  s+='<rect x="'+(330-30)+'" y="'+(base-100)+'" width="60" height="100" rx="30" fill="#8a5a3c" stroke="'+DK+'" stroke-width="2"/><circle cx="350" cy="'+(base-50)+'" r="4" fill="#ffd86b"/>';
  const label={modern:'บ้านกระจกไฮเทค',classic:'คฤหาสน์เสาโรมัน',brick:'บ้านโรงงานอิฐ',clinic:'บ้านขาวสะอาด',pop:'บ้านสีลูกกวาด',farmhouse:'บ้านไร่อบอุ่น',cottage:'บ้านหลังน้อย'}[h.style];
  s+='<text x="330" y="'+(base+30)+'" text-anchor="middle" font-size="20" font-weight="800" fill="#8a5a3c" font-family="system-ui,sans-serif">'+(h.size===3?'คฤหาสน์':h.size===2?'บ้าน 2 ชั้น':'')+' '+label+'</text>';
  return {svg:s,roofY:base-H,x0,W};
}
function homeDecorSVG(list,N){
  const h=houseStyleOf(list), house=houseSVG(h,N), used={}, items=[];
  const byK={};
  list.slice(0,20).forEach(d=>{ const P=typeof personaOf==='function'?personaOf(d):null; if(!P) return; const k=DECOR_OF[P.prop]; if(!k) return;
    if(byK[k]){ byK[k].t+=' · '+d.t; return; }
    const sl=DECOR_SLOT[k]||'yard'; const i=used[sl]||0; const pos=SLOTS[sl][i]; if(!pos) return; used[sl]=i+1; byK[k]={k,sl,pos,t:d.t}; items.push(byK[k]); });
  let back='', front='', roof='';
  items.forEach(it=>{
    let [x,y]=it.pos;
    if(it.sl==='roof'){ x=house.x0+40+it.pos[0]*Math.max(60,(house.W-80)/2); y=house.roofY-(it.k==='solar'?-4:0); }
    const svg=decoSVG(it.k,x,y,N); // ไม่บอกว่ามาจากหุ้นตัวไหน ให้เดาเอง
    if(it.sl==='back'||it.sl==='sky') back+=svg; else if(it.sl==='roof') roof+=svg; else front+=svg;
  });
  const lab={modern:'บ้านกระจกไฮเทค',classic:'คฤหาสน์เสาโรมัน',brick:'บ้านโรงงานอิฐ',clinic:'บ้านขาวสะอาด',pop:'บ้านสีลูกกวาด',farmhouse:'บ้านไร่อบอุ่น',cottage:'บ้านหลังน้อย'}[h.style];
  return {house:house.svg+roof, back, front, style:h, n:items.length, label:(h.size===3?'คฤหาสน์ · ':h.size===2?'2 ชั้น · ':'')+lab+(h.sec?' (สายหลัก: '+h.sec+')':'')};
}
