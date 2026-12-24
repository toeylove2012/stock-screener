/* towerlife.js — ชีวิตวุ่นๆ ของลูกบ้านในตึก: นิสัยติดตัว เต้น ร้องเพลง ถ่ายคลิป สติแตก ชวนกันเต้น และไดอารี่ตึก
   ทุกอย่างเป็นเรื่องแต่งขำๆ ไม่ใช่ข่าวบริษัท · ไม่มีบทไหนชวนซื้อหรือขาย · ท่าเต้นกับเสียงร้องแต่งเอง ไม่ใช้เพลงจริง
   ความลื่น: ขยับทั้งตัวด้วย transform เท่านั้น เล่นพร้อมกันไม่เกิน 2 เรื่อง และเฉพาะชั้นที่อยู่บนจอ */
(function(){
const pick=a=>a[Math.floor(Math.random()*a.length)], esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hash=s=>{ let h=2166136261; for(const c of String(s)) h=Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; };
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches, lite=()=>document.documentElement.classList.contains('lite');

/* ---------- นิสัย: [ข้อดี, ข้อเพี้ยน, คำติดปาก...] ---------- */
const TR={
NVDA:['ขยันสุดในตึก','ตัวร้อนจนห้องข้างๆ ตากผ้าแห้งได้','ใครปิดพัดลมฉัน 🥵','ขออีกปลั๊กนึงได้ไหม 🔌'],
AAPL:['จัดห้องสวยทุกมุม','ไม่ให้ใครแตะของแต่งห้อง','วางตรงนี้เบี้ยวไป 1 มิลนะ 📐','ห้องนี้ถ่ายรูปมุมไหนก็สวย ✨'],
MSFT:['ช่วยเพื่อนได้ทุกเรื่อง','ชอบอัปเดตตัวเองตอนคนอื่นรีบ','ขอรีสตาร์ตแป๊บ 🔄','ใครลืมเซฟงานบ้าง 💾'],
GOOGL:['ตอบได้ทุกคำถาม','ตอบก่อนที่จะถามจบ','หมายถึงอันนี้หรือเปล่า 🔍','รู้แล้วว่าจะถามอะไร 👀'],
AMZN:['ส่งของไวเหมือนวาร์ป','กล่องเต็มทางเดิน','พัสดุมาอีกแล้ว 📦','เมื่อกี้เผลอกดสั่งอีกอัน 🛒'],
META:['รู้จักทุกคนในตึก','ถ่ายรูปข้าวก่อนกินทุกมื้อ','ยิ้มหน่อย ถ่ายละนะ 📸','ใครไม่กดใจ จำไว้นะ ❤️'],
TSLA:['ไอเดียล้ำสุดในตึก','บอกว่าจะซ่อมลิฟต์ปีหน้า ทุกปี','ปีหน้าเสร็จแน่นอน 🔧','ลิฟต์นี้ควรขับเองได้ 🛗'],
NFLX:['เล่าเรื่องสนุกสุด','ตะโกนสั่งคัตตอนคนอื่นคุยกัน','คัต! เอาใหม่อีกเทค 🎬','ขออีกตอนเดียวแล้วจะนอน 📺'],
COST:['ใจดีแบ่งของตลอด','ซื้อทิชชู่มา 48 ม้วนทุกอาทิตย์','เอาไปเลย ฉันมีอีก 47 ม้วน 🧻','ซื้อเยอะคุ้มกว่า 🛒'],
WMT:['มีของครบทุกอย่าง','เดินเช็กราคาของในห้องคนอื่น','อันนี้ที่ห้องฉันถูกกว่า 🏷️','มาดูของลดก่อน 🛒'],
KO:['ทำให้ทุกคนสดชื่น','แจกน้ำแม้ไม่มีใครขอ','ซ่าาา รับสักแก้วไหม 🥤','เปิดฝาทีไรมีคนมาทุกที 🫧'],
PEP:['มีขนมติดตัวตลอด','เคี้ยวเสียงดังตอนประชุม','กร๊อบ อุ๊ย ขอโทษ 🍟','ใครแอบกินขนมในตู้ฉัน 😤'],
MCD:['ทำอาหารไวสุด','ถามทุกคนว่ารับมันฝรั่งเพิ่มไหม','รับมันฝรั่งเพิ่มไหม 🍟','สุกแล้ว! ใครสั่งไว้ 🔔'],
SBUX:['ปลุกคนทั้งตึกได้','เขียนชื่อเพื่อนผิดทุกแก้ว','แก้วของ...เอ่อ...คุณเอ็นวีเดียร์ ☕','วันนี้แก้วที่เก้าแล้ว ☕'],
JPM:['จดบัญชีละเอียด','ยืนกอดอกดูคนเต้นแต่เท้าขยับ','ฉันไม่เต้น...แค่ยืดขา 🕴️','ใครเบิกค่าไฟเกินงบ 🧾'],
GS:['แต่งตัวเนี้ยบ','รีดสูทตอนตีสาม','เนกไทเบี้ยวนิดเดียวก็ไม่ได้ 👔','ขอประชุมสั้นๆ 3 ชั่วโมง 📋'],
V:['จ่ายให้ก่อนเสมอ','แย่งจ่ายค่าข้าวจนข้าวเย็น','มื้อนี้ฉันเอง! 💳','แตะปุ๊บจบ 💳'],
MA:['ใจป้ำ','แข่งกับ V ว่าใครหยิบบัตรไวกว่า','ช้าไป ฉันจ่ายแล้ว 💳','รูดก่อนได้เปรียบ 💳'],
AXP:['มารยาทดี','ปูพรมแดงหน้าห้องตัวเอง','เชิญทางนี้ค่ะ สมาชิกคนพิเศษ ✨','รองเท้าใครเหยียบพรม 👠'],
'BRK.B':['ใจเย็นที่สุด','อ่านหนังสือตอนไฟไหม้หม้อ','ขออ่านให้จบหน้านี้ก่อน 📖','ไม่รีบ มีเวลาอีกหลายสิบปี 👴'],
DIS:['ทำทุกวันให้เหมือนเทศกาล','ร้องเพลงตอบแทนพูด','ลั้ลลาา~ 🎵','ใครเห็นไม้กวาดเต้นได้บ้าง ✨'],
NKE:['ตื่นมาวิ่งทุกเช้า','วิ่งขึ้นบันไดทั้งที่มีลิฟต์','อีกรอบเดียว! 👟','ลิฟต์มีไว้ให้คนยอมแพ้ 🏃'],
ADBE:['แต่งรูปให้เพื่อนฟรี','ลบสิวให้คนในรูปหมู่โดยไม่ถาม','ขอแต่งอีกนิดเดียว 🎨','ไฟล์สุดท้ายจริงๆ เวอร์ชัน 14 📁'],
ORCL:['จำได้ทุกเรื่อง','จำเรื่องที่ทุกคนอยากลืมด้วย','ฉันจดไว้หมดแล้ว 🗃️','เรื่องนี้ปีที่แล้วก็เคยพูด 📚'],
AMD:['สู้ไม่ถอย','แข่งกับ NVDA แม้แต่ตอนแปรงฟัน','แปรงเสร็จก่อนแล้ว! 🪥','ฉันทนร้อนได้กว่า 🥵'],
INTC:['ประสบการณ์สูง','เล่าเรื่องสมัยก่อนทุกครั้งที่ลิฟต์ช้า','สมัยก่อนฉันทำลิฟต์ตัวนี้ 👴','เดี๋ยวกลับมาฟิต รอดู 💪'],
AVGO:['ต่อสายได้ทุกอย่าง','ถักสายแลนเป็นผ้าพันคอ','สายนี้ของใคร 🔌','ถักให้อีกผืนไหม 🧣'],
CRM:['จำวันเกิดทุกคนได้','ส่งข้อความติดตามผลหลังยืมน้ำปลา','น้ำปลาเมื่อวานเป็นยังไงบ้าง ⭐','ขอฟีดแบ็กหน่อยได้ไหม 📝'],
PLTR:['สังเกตเก่ง','รู้ว่าใครกินขนมในตู้เย็น','ฉันรู้ว่าใครทำ 👁️','เมื่อคืนตีสองใครเปิดตู้เย็น 🕵️'],
JNJ:['ดูแลทุกคน','พกพลาสเตอร์ 200 แผ่น','เจ็บตรงไหน แปะเลย 🩹','ล้างมือก่อนกินข้าว 🧼'],
LLY:['ใส่ใจสุขภาพเพื่อน','วัดความดันให้ต้นไม้','ต้นนี้ความดันปกติ 🌿','เดินวันละหมื่นก้าวหรือยัง 🚶'],
UNH:['เตรียมพร้อมทุกเรื่อง','มีแบบฟอร์มสำหรับการยืมช้อน','กรอกฟอร์มนี้ก่อนนะ 📄','ยืมช้อนต้องเซ็นสามหน้า 🥄'],
XOM:['แรงดี','ทำพื้นลื่นแล้วเดินหนี','ใครลื่นล้ม ไม่ใช่ฉันนะ 🛢️','เครื่องยังไม่อุ่นเลย 🔥'],
CVX:['พลังเหลือ','เติมน้ำมันให้จักรยาน','จักรยานก็ต้องดูแล 🚲','ใครเอากระป๋องฉันไป 🛢️'],
CAT:['ยกของหนักได้คนเดียว','ขุดหาไม้จิ้มฟันด้วยรถตัก','หลีกหน่อย รถใหญ่มา 🚜','หลุมนี้ฉันไม่ได้ขุดนะ 🕳️'],
BA:['ใฝ่ฝันอยากบิน','ประกาศเตือนรัดเข็มขัดในลิฟต์','โปรดรัดเข็มขัด ลิฟต์กำลังออก ✈️','อีกสองชั้นจะลงจอด 🛬'],
HD:['ซ่อมได้ทุกอย่าง','เจาะผนังตอนเจ็ดโมงเช้าวันอาทิตย์','แค่รูเดียว สัญญา 🔨','ใครยืมสว่านไป 🔩'],
UBER:['พาเพื่อนไปส่งถึงห้อง','ขอคะแนนห้าดาวหลังเดินเป็นเพื่อน','อย่าลืมให้ห้าดาวนะ ⭐','อีก 3 นาทีถึง (มา 10 นาทีแล้ว) 🚗'],
ABNB:['ต้อนรับแขกเก่ง','ปล่อยเช่าโซฟาของคนอื่น','โซฟาตัวนี้ว่างคืนนี้นะ 🛋️','เช็กเอาต์สิบเอ็ดโมงนะ 🔑'],
SPOT:['เปิดเพลงถูกอารมณ์','ทำเพลย์ลิสต์ให้การล้างจาน','เพลย์ลิสต์ล้างจานภาคสาม 🎧','ท่อนนี้เด็ด ฟังๆ 🎵']};
const FB={
'เทคโนโลยี':[['ซ่อมไวไฟได้','คุยกับเราเตอร์เหมือนเป็นเพื่อน','เราเตอร์วันนี้งอนฉัน 📶','ลองปิดแล้วเปิดใหม่ยัง 🔌'],['คิดเลขไว','พิมพ์แชตหาเพื่อนที่นั่งข้างกัน','ทักไปแล้วนะ อ่านด้วย 💬','ขอเวลาอีกหนึ่งบรรทัด ⌨️']],
'สื่อสาร':[['รู้ข่าวก่อนใคร','เล่าข่าวลือพร้อมเอฟเฟกต์เสียง','ด่วนนน! ข้าวในหม้อหมด 📢','แหล่งข่าวบอกว่า... 🤫']],
'การเงิน':[['นับเงินแม่น','พับแบงก์เป็นนกกระเรียน','ตัวนี้พับจากเงินทอน 🕊️','เหรียญตกหนึ่งเหรียญ หยุดทุกคน! 🪙'],['ไว้ใจได้','ล็อกประตูห้องสามรอบก่อนไปล้างหน้า','ล็อกหรือยังนะ 🔐','ขอกลับไปเช็กอีกที 🔑']],
'เฮลท์แคร์':[['ห่วงใยทุกคน','จับชีพจรให้ตู้เย็น','ตู้เย็นชีพจรปกติ 🩺','หายใจลึกๆ นะทุกคน 😮‍💨']],
'อุตสาหกรรม':[['ขันน็อตได้ทุกตัว','ขันแน่นจนไม่มีใครเปิดได้','แน่นไปนิดนึงเนอะ 🔧','เสียงนี้ไม่ใช่ฉัน 🔩'],['ตรงเวลา','เป่านกหวีดเรียกเพื่อนกินข้าว','ปี๊ดด! ข้าวมาแล้ว 📣','เข้าแถวก่อนขึ้นลิฟต์ 🦺']],
'สินค้าฟุ่มเฟือย':[['แต่งตัวเก่ง','เปลี่ยนชุดห้ารอบก่อนไปทิ้งขยะ','ชุดนี้ทิ้งขยะได้ไหม 👗','ขอเปลี่ยนรองเท้าแป๊บ 👟']],
'สินค้าจำเป็น':[['ดูแลของใช้ทั้งตึก','เรียงกระป๋องตามสีรุ้ง','ใครสลับกระป๋องเขียว 🥫','สบู่ใกล้หมดแล้วนะ 🧼']],
'พลังงาน':[['ไฟแรงตลอด','เผลอเปิดฮีตเตอร์หน้าร้อน','อุ่นดีออก 🔥','ใครหนาว ยกมือ 🙋']],
'สาธารณูปโภค':[['ดูแลน้ำไฟไม่เคยขาด','เดินปิดไฟไล่หลังทุกคน','ออกจากห้องปิดไฟด้วย 💡','ใครอาบน้ำเกินห้านาที 🚿']],
'วัสดุ':[['แข็งแรงทนทาน','เก็บก้อนหินมาตั้งชื่อ','ก้อนนี้ชื่อสมชาย 🪨','อย่านั่งทับสมชาย! 🪨']],
'อสังหาริมทรัพย์':[['รู้ทุกซอกของตึก','พาแขกชมห้องคนอื่น','ห้องนี้วิวดี เจ้าของนอนอยู่ 🏠','ตรงนี้ทุบได้นะ 🧱']]};
const trait=d=>TR[d.t]||(L=>L[hash(d.t)%L.length])(FB[d.sec]||FB['การเงิน']);

/* ---------- ท่าและของประกอบ ---------- */
const st=document.createElement('style'); st.textContent=`
.tw-ch{-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;touch-action:pan-y}
.tw-ch.dz1>svg,.tw-ch.dz1>*>svg{animation:dz1 .84s ease-in-out infinite!important}.tw-ch.dz2>svg,.tw-ch.dz2>*>svg{animation:dz2 .8s ease-in-out infinite!important}
.tw-ch.dz3>svg,.tw-ch.dz3>*>svg{animation:dz3 1.6s ease-in-out infinite!important}.tw-ch.dz4>svg,.tw-ch.dz4>*>svg{animation:dz4 1.6s steps(1) infinite!important}
.tw-ch.shk>svg,.tw-ch.shk>*>svg{animation:dzs .12s linear infinite alternate!important}.tw-ch.sad>svg,.tw-ch.sad>*>svg{animation:dzd 1.1s ease-in-out infinite alternate!important}.tw-ch.hug>svg,.tw-ch.hug>*>svg{animation:dzh .7s ease-in-out infinite alternate!important}
@keyframes dz1{0%,100%{transform:translateX(-7%) rotate(-9deg)}25%{transform:translateY(-6%)}50%{transform:translateX(7%) rotate(9deg)}75%{transform:translateY(-6%)}}
@keyframes dz2{0%,50%,100%{transform:scale(1.08,.88)}25%{transform:translateY(-24%) rotate(-7deg) scale(.95,1.06)}75%{transform:translateY(-24%) rotate(7deg) scale(.95,1.06)}}
@keyframes dz3{0%,40%,100%{transform:scaleX(1)}10%{transform:scaleX(-1)}20%{transform:scaleX(1)}30%{transform:scaleX(-1)}55%{transform:translateY(-16%)}70%{transform:rotate(-12deg)}85%{transform:rotate(12deg)}}
@keyframes dz4{0%{transform:rotate(0)}12.5%{transform:rotate(-10deg)}25%{transform:rotate(-10deg) translateY(-8%)}37.5%{transform:scaleX(-1)}50%{transform:scaleX(-1) translateY(-8%)}62.5%{transform:rotate(10deg)}75%{transform:rotate(10deg) translateY(-8%)}87.5%{transform:scale(1.08,.9)}}
@keyframes dzs{from{transform:translateX(-3%)}to{transform:translateX(3%)}}@keyframes dzd{from{transform:scale(1.04,.9)}to{transform:scale(1.09,.82) rotate(-3deg)}}@keyframes dzh{from{transform:rotate(-5deg)}to{transform:rotate(5deg) scale(1.04)}}
.tw-ch.star>svg,.tw-ch.star>*>svg{scale:1.42}.tw-ch.star{z-index:7}.tw-ch>svg,.tw-ch>*>svg{transition:scale .3s cubic-bezier(.2,1.6,.4,1)}.tw-ch.star .tw-bb{margin-bottom:calc(var(--ch)*.36)}
.tw-stg{position:absolute;z-index:3;overflow:hidden;pointer-events:none;opacity:0;transition:opacity .3s}.tw-stg.on{opacity:1}.tw-stg.disco{background:rgba(32,18,74,.5)}.tw-stg.spot{background:radial-gradient(ellipse 64px 120px at var(--sx) 78%,transparent 55%,rgba(24,16,58,.62) 100%)}.tw-stg.sad{background:rgba(52,74,130,.38)}
.tw-stg i{position:absolute;top:-30%;left:0;width:46%;height:170%;background:linear-gradient(90deg,transparent,rgba(255,90,170,.62),transparent);animation:stg 1.7s ease-in-out infinite alternate}.tw-stg i:nth-child(2){background:linear-gradient(90deg,transparent,rgba(70,210,255,.62),transparent);left:30%;animation-duration:1.3s;animation-direction:alternate-reverse}.tw-stg i:nth-child(3){background:linear-gradient(90deg,transparent,rgba(255,220,70,.6),transparent);left:55%;animation-duration:2.1s}
.tw-stg b{position:absolute;top:2px;left:50%;margin-left:-17px;font-size:34px;line-height:1;font-weight:400}.tw-stg.disco b{animation:stb .55s steps(2) infinite alternate}.tw-stg.sad b{left:var(--sx);animation:dzs .5s linear infinite alternate}
@keyframes stg{from{transform:translateX(-45%) rotate(14deg)}to{transform:translateX(75%) rotate(-14deg)}}@keyframes stb{from{transform:none}to{transform:scale(1.12) rotate(8deg)}}
.tw-fx{position:absolute;left:50%;top:-12px;font-size:25px;line-height:1;pointer-events:none;opacity:0;z-index:3;animation:fxu 1.7s ease-out infinite}.tw-fx.b{animation-delay:.55s;left:16%}.tw-fx.c{animation-delay:1.1s;left:78%}
.tw-fx.dn{animation-name:fxd}.tw-pp{position:absolute;bottom:0;left:112%;font-size:27px;line-height:1;pointer-events:none}.tw-pp.l{left:-26%}
.tw-pud{position:absolute;left:-14%;right:-14%;bottom:-3px;height:9px;border-radius:50%;background:#7cc8ff;opacity:.85;transform:scaleX(.1);transition:transform 5s ease-out;pointer-events:none}.tw-pud.on{transform:none}
.tw-blk{position:absolute;left:-7%;right:-7%;bottom:-2px;height:62%;border-radius:46% 46% 12px 12px;background:repeating-linear-gradient(90deg,#b7a4ff 0 9px,#d9ceff 9px 18px);border:2.5px solid #2b2350;pointer-events:none}
@keyframes fxu{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translate(-10%,-46px) rotate(16deg)}}@keyframes fxd{0%{opacity:0;transform:translate(-50%,2px)}25%{opacity:1}100%{opacity:0;transform:translate(-50%,46px)}}
.twd{text-align:left}.twd h2{margin:0;font-size:19px;flex:1}.twd .hd{display:flex;align-items:center;gap:8px;margin-bottom:4px}.twd .dy{display:flex;align-items:center;gap:6px;margin:0 0 8px}.twd .dy b{flex:1;text-align:center;font-size:15px}.twd .dy button,.twd .cx{width:44px;height:44px;border:0;border-radius:12px;background:var(--sv-bg);color:inherit;font:inherit;font-size:18px;cursor:pointer}.twd .dy button:disabled{opacity:.35;cursor:default}
.twd ul{list-style:none;margin:0;padding:0}.twd li{display:flex;gap:12px;padding:10px 0;border-top:1px solid var(--sv-line);font-size:15px;line-height:1.55}.twd li time{flex:none;width:44px;color:var(--sv-muted);font-size:13.5px;font-variant-numeric:tabular-nums;padding-top:1px}.twd details{margin-top:6px;border-top:1px solid var(--sv-line)}.twd summary{cursor:pointer;font-weight:700;min-height:46px;display:flex;align-items:center;margin:0;padding:0}.twd dl{margin:0}.twd dt{font-weight:700;font-size:15px}.twd dd{margin:0 0 10px;font-size:14px;line-height:1.5;color:var(--sv-muted)}.twd .nt{font-size:13px;color:var(--sv-muted);margin:10px 0 0}
.twl .hd{gap:12px}.twl .pf{width:64px;height:64px;flex:none}.twl .pf svg{width:100%;height:100%;display:block}.twl h2 small{display:block;font-size:13.5px;font-weight:500;color:var(--sv-muted)}.twl .nw{margin:4px 0 10px;font-size:16px;font-weight:700;background:var(--sv-accent-2);border-radius:12px;padding:10px 12px;line-height:1.5}.twl h3{margin:14px 0 4px;font-size:15px}.twl .bs div{display:flex;align-items:center;gap:10px;font-size:14px;min-height:30px}.twl .bs span{width:92px;flex:none}.twl .bs i{flex:1;height:11px;border-radius:6px;background:var(--sv-line);overflow:hidden}.twl .bs u{display:block;height:100%;border-radius:6px}.twl .bs b{width:28px;text-align:right;font-variant-numeric:tabular-nums}.twl .tl li{padding:7px 8px;border:0;border-radius:10px}.twl .tl .on{background:#fff3c4;font-weight:700}.twl .tl .ps{color:var(--sv-muted)}.twl .tr{font-size:14.5px;line-height:1.6;margin:0}.twl .acts.lf{margin:0 0 10px;position:static}
#modal .pop.twd{background:var(--sv-surface);width:min(480px,100%);box-sizing:border-box;padding:16px;max-height:88vh;overflow-y:auto}
@media (prefers-reduced-motion:reduce){.tw-fx{display:none}.tw-ch[class*=dz]>svg,.tw-ch>svg{animation:none!important}}`; document.head.appendChild(st);
const POSE=['dz1','dz2','dz3','dz4','shk','sad','hug'];
const pose=(c,k)=>{ c.el.classList.remove(...POSE); if(k) c.el.classList.add(k); };
const star=(c,on)=>c.el.classList.toggle('star',on!==false);
const fx=(c,em,down)=>{ if(lite()||still()) return; [].concat(em).slice(0,3).forEach((e,i)=>{ const s=document.createElement('span'); s.className='tw-fx '+['','b','c'][i]+(down?' dn':''); s.textContent=e; c.el.appendChild(s); }); };
const add=(c,cls,t)=>{ const s=document.createElement('span'); s.className=cls; if(t) s.textContent=t; c.el.appendChild(s); return s; };
const clear=c=>{ pose(c); star(c,false); if(c.stg){ c.stg(); c.stg=null; } c.el.querySelectorAll('.tw-fx,.tw-pp,.tw-pud,.tw-blk').forEach(x=>x.remove()); };
const style=d=>'dz'+(1+hash(d.t)%4), NOTE=['🎵','✨','🎶'];
/* เรื่องหนึ่งเรื่อง = async (c,A) · A มี ok() say() walk() wait() others() go() home() */
const lit=(c,A,k)=>{ if(c.stg) c.stg(); c.stg=A.stage(c,k); star(c); };
const S={
 async dance(c,A){ A.say(c,pick(['เพลงนี้ของฉัน! 🕺','ขอเต้นแป๊บ 💃','ท่าใหม่ ดูๆ 🪩']),1500); await A.wait(500); if(!A.ok()) return; lit(c,A,'disco'); pose(c,style(c.d)); fx(c,NOTE); await A.wait(5200); if(!A.ok()) return; clear(c); A.say(c,pick(['แฮ่ก... เหนื่อย 😮‍💨','ใครเห็นบ้าง อายจัง 🙈','พรุ่งนี้เอาใหม่ 😎']),1800); },
 async sing(c,A){ lit(c,A,'spot'); fx(c,['🎤','🎵','🎶']); pose(c,'dz1'); for(const t of [pick(['ลั้ลลา~ ล้าาา 🎵','ฮืมมม ฮื่อฮือ~ 🎶','ดูบี้ดูบี้ ดู้วว 🎤']),pick(['โน้ตสูงนะ... อ๊าาาา 🎶','ท่อนฮุกมาแล้ว ว้าวว 🎤'])]){ A.say(c,t,2300); await A.wait(2500); if(!A.ok()) return; }
   const o=A.near(c)[0]; if(o){ o.busy=true; try{ pose(o,'shk'); A.say(o,pick(['เบาหน่อย! 😤','หูฉันนน 🙉','ขอร้อง หยุดร้อง 🙏','คนจะนอน! 😾']),2300); await A.wait(1300); if(!A.ok()) return; clear(c); A.say(c,pick(['ขอโทษค้าบ 🙇','ศิลปินมักถูกเข้าใจผิด 🎭','ไม่มีหูฟังดนตรีเลย 😌']),2000); await A.wait(1200); } finally { clear(o); o.busy=false; } } },
 async clip(c,A){ const p=add(c,'tw-pp','📱'); A.say(c,pick(['อัดอยู่นะ ห้ามเดินผ่าน 📱','สาม สอง หนึ่ง... 🎬']),1700); await A.wait(1800); if(!A.ok()) return; star(c); pose(c,style(c.d)); fx(c,NOTE); await A.wait(2600); if(!A.ok()) return;
   const o=A.near(c)[0]; if(o&&Math.random()<.6){ o.busy=true; try{ const bx=o.x; await A.walk(o,c.x+(o.x>c.x?1:-1)*A.cw*.9); if(!A.ok()) return; A.say(o,pick(['อุ๊ย ถ่ายอยู่เหรอ 😳','เห็นแปรงสีฟันฉันไหม 🪥','ทำอะไรกัน 👀']),2100); pose(c,'shk'); A.say(c,'โอ๊ยยย เอาใหม่! 😭',2000); await A.wait(2200); if(!A.ok()) return; await A.walk(o,bx); } finally { o.busy=false; } } else await A.wait(2200);
   if(!A.ok()) return; clear(c); p.remove(); A.say(c,pick(['ยอดวิว 3 คน แม่ดู 2 รอบ 📉','ไวรัลแน่ (ไม่ไวรัล) 😎','มีคนกดใจแล้ว! อ๋อ กดเอง ❤️']),2600); await A.wait(1200); },
 async quirk(c,A){ const t=trait(c.d); A.say(c,t[2+Math.floor(Math.random()*2)],3000); await A.wait(2400); },
 async happy(c,A){ A.say(c,pick(['วันนี้วันของฉัน! 🥳','ใครก็ได้เปิดไฟดิสโก้ 🪩','หยุดเต้นไม่ได้ ช่วยด้วย 💃']),1900); lit(c,A,'disco'); pose(c,style(c.d)); fx(c,['✨','🎉','🎶']); await A.wait(3600); if(!A.ok()) return; pose(c,'dz2'); await A.wait(2600); if(!A.ok()) return; clear(c); A.say(c,pick(['แจกขนมทุกห้อง! 🍩','เหงื่อออกแล้ว 💦']),1900); },
 async melt(c,A){ const k=hash(c.d.t+'m')%5; if(k!==2) lit(c,A,'sad');
   if(k===0){ pose(c,'sad'); fx(c,['💧','💧'],true); const q=add(c,'tw-pud'); requestAnimationFrame(()=>q.classList.add('on')); A.say(c,'ฮืออ น้ำท่วมห้องแล้ว 😭',2600); await A.wait(5600); }
   else if(k===1){ fx(c,['🍩','🍟','🍜']); pose(c,'shk'); A.say(c,'กินแก้เครียด ชิ้นที่ 14 🍩',2600); await A.wait(5000); }
   else if(k===2){ const p=add(c,'tw-pp','🧹'), h=c.home; A.say(c,'ขัด! ต้องขัดให้สะอาด! 🧼',2200); for(let i=0;i<4&&A.ok();i++) await A.walk(c,h.x0+(i%2?h.w*.16:Math.max(12,h.w-A.cw*1.2))); if(!A.ok()) return; p.remove(); }
   else if(k===3){ add(c,'tw-blk'); A.say(c,'วันนี้ฉันคือโรตี ห้ามเรียก 🌯',2800); await A.wait(5600); }
   else { pose(c,'shk'); fx(c,['💢','💨']); A.say(c,'อ๊าาาาก (ใส่หมอน) 😫',2400); await A.wait(4200); }
   if(!A.ok()) return;
   const o=A.near(c).find(x=>(x.d.chg||0)>-1.5); if(o){ o.busy=true; const bx=o.x; try{ await A.walk(o,A.side(o,c)); if(!A.ok()) return; A.say(o,pick(['โอ๋ๆ มานี่มา 🫂','กินไอติมไหม 🍦','พรุ่งนี้ก็วันใหม่ 🌤️']),2200); pose(o,'hug'); await A.wait(900); clear(c); pose(c,'hug'); fx(c,['💗','💗']); await A.wait(2100); if(!A.ok()) return; clear(c); clear(o); A.say(c,'ดีขึ้นแล้ว ขอบใจนะ 🥹',2000); await A.wait(1300); if(A.ok()) await A.walk(o,bx); } finally { clear(o); o.busy=false; } }
   else { clear(c); A.say(c,pick(['โอเค หายละ 😌','ร้องพอแล้ว หิวข้าว 🍚']),2000); } },
 /* เดินไปชวนอีกห้องเต้นท่าเดียวกัน */
 async duo(c,A){ const o=pick(A.others(c)); if(!o||!A.lift()) return false; o.busy=true; try{ if(!await A.go(c,o)) return; A.say(c,pick(['มาเต้นกัน! 🕺','ท่านี้ต้องสองคน มาๆ 💃','ขาดคนเต้นอีกหนึ่ง 👉👈']),2000); await A.wait(2000); if(!A.ok()) return;
   if(Math.random()<.24){ A.say(o,pick(['ไม่ว่าง ทำงบอยู่ 📊','เข่าไม่ดี 🦵','ขอผ่าน อายเพื่อนบ้าน 🙈','ไม่เต้น แต่ยืนดูได้ 🕴️']),2300); await A.wait(1700); if(!A.ok()) return; pose(c,style(c.d)); fx(c,['🎵']); A.say(c,'เต้นคนเดียวก็ได้ 🥲',2000); await A.wait(3000); }
   else { A.say(o,pick(['จัดไป! 😆','ในที่สุดก็มีคนชวน 🥹','ท่าไหน นำเลย 👯']),1500); await A.wait(1300); if(!A.ok()) return; const k=style(c.d); lit(c,A,'disco'); star(o); pose(c,k); pose(o,k); fx(c,NOTE); fx(o,NOTE); await A.wait(5400); if(!A.ok()) return; clear(c); clear(o); A.say(c,pick(['เป๊ะมาก! 🙌','ซ้อมอีกสิบรอบ 😤']),1800); A.say(o,pick(['เหยียบเท้าฉันสองที 😂','พรุ่งนี้อีกนะ 🫶']),1800); await A.wait(1700); }
   if(!A.ok()) return; clear(c); await A.back(c); } finally { clear(c); clear(o); o.busy=false; } }};
/* เลือกเรื่องให้ตัวละคร · คืน true ถ้าเล่นแล้ว */
async function act(c,A){ const T=A.T; if(c.busy||T.fun>=(lite()?1:2)) return false; if(still()){ if(Math.random()<.5) return false; await S.quirk(c,A); return true; }
  const ch=c.d.chg||0, r=Math.random(); let k; if(ch<=-2.5&&r<.5) k='melt'; else if(ch>=2.5&&r<.45) k='happy'; else k=pick(['duo','duo','duo','dance','sing','sing','clip','clip','quirk','quirk','quirk']); if(T.last===k&&k!=='quirk') k=pick(['quirk','dance','sing']); T.last=k;
  c.busy=true; T.fun++; try{ return (await S[k](c,A))!==false; } finally { clear(c); c.busy=false; T.fun--; } }
/* แตะค้าง: เต้นทันที และตัวที่อยู่ชั้นเดียวกันเต้นตาม */
async function hold(c,A){ if(still()){ A.say(c,trait(c.d)[2],2200); return; } if(c.busy){ A.say(c,pick(['เดี๋ยวๆ ยังไม่จบเพลง 😂','แป๊บ ติดธุระอยู่ 🏃']),1500); return; } const L=[c,...A.near(c).slice(0,3)], k=style(c.d); L.forEach(o=>o.busy=true); try{ if(navigator.vibrate) try{ navigator.vibrate(18); }catch(e){} A.say(c,pick(['ทุกคน! ท่านี้! 🪩','เปิดเพลง! 🎶']),1500); lit(c,A,'disco'); pose(c,k); fx(c,NOTE); await A.wait(650); if(!A.ok()) return; L.slice(1).forEach(o=>{ star(o); pose(o,k); fx(o,['🎵']); }); await A.wait(5600); if(!A.ok()) return; if(L[1]) A.say(L[1],pick(['อีกรอบ! 🙌','ใครเปิดเพลง 😂']),1800); } finally { L.forEach(o=>{ clear(o); o.busy=false; }); } }

/* ---------- ไดอารี่ตึก: สุ่มจากวันที่ + รายชื่อลูกบ้าน (วันเดียวกันได้เรื่องเดิม) ---------- */
const rng=s=>()=>{ s=Math.imul(s^s>>>15,2246822507)+0x9e3779b9|0; let t=Math.imul(s^s>>>13,3266489909); return ((t^t>>>16)>>>0)/4294967296; };
const TWO=[['21:10',(a,b)=>a+' ชวน '+b+' เต้นหน้าลิฟต์ ลิฟต์เลยปิดประตูไม่ได้ 14 นาที'],['22:35',(a,b)=>a+' ร้องเพลงในห้องน้ำ '+b+' เคาะผนังตามจังหวะ สรุปกลายเป็นวงดนตรี'],['19:20',(a,b)=>a+' กับ '+b+' ถ่ายคลิปเต้น 27 เทค เลือกใช้เทคแรก'],['08:05',(a,b)=>b+' ใส่รองเท้าของ '+a+' ไปทำงาน ทั้งวันไม่มีใครรู้ตัว'],['20:45',(a,b)=>a+' กับ '+b+' เถียงกันว่าใครกินพุดดิ้งในตู้เย็น ทั้งคู่มีครีมติดปาก'],['23:50',(a,b)=>a+' เล่าเรื่องผีลิฟต์ให้ '+b+' ฟัง คืนนี้นอนห้องเดียวกันเปิดไฟ'],['17:30',(a,b)=>a+' ตัดผมให้ '+b+' ตอนนี้ '+b+' ใส่หมวกอยู่'],['12:15',(a,b)=>a+' ท้า '+b+' กินเผ็ด ตอนนี้น้ำในตึกหมด'],['16:40',(a,b)=>b+' ซ้อมเต้นจนพื้นสั่น '+a+' ที่อยู่ข้างล่างนึกว่าแผ่นดินไหว เลยเต้นตาม'],['06:30',(a,b)=>a+' ปลุก '+b+' มาวิ่ง วิ่งไปได้ถึงร้านโจ๊ก'],['18:05',(a,b)=>a+' ส่งใบเตือนเรื่องเสียงดังให้ '+b+' ครั้งที่ 3 '+b+' พับเป็นเครื่องบินส่งกลับมา'],['21:55',(a,b)=>a+' กับ '+b+' แข่งกันไม่พูด 1 ชั่วโมง แพ้พร้อมกันในนาทีที่ 2']];
const ONE=[['00:20',a=>a+' เดินละเมอไปกดลิฟต์ทุกชั้น แล้วบ่นว่าใครกดลิฟต์'],['07:15',a=>a+' ตั้งนาฬิกาปลุก 11 ครั้ง ทั้งตึกตื่นยกเว้นเจ้าตัว'],['15:25',a=>a+' ติดป้าย "เงียบด้วย" แล้วตะโกนบอกทุกห้องว่าติดป้ายแล้ว'],['13:40',a=>a+' งีบ 5 นาที ตื่นมาถามว่าวันนี้วันอะไร'],['22:10',a=>a+' ทำบะหมี่หอมทั้งตึก มีคนมาเคาะประตู 6 ห้อง'],['10:30',a=>a+' ตั้งชื่อให้ต้นไม้ในล็อบบี้ครบทุกต้น ห้ามเรียกผิด']];
const NIGHT=[['23:15',a=>a+' เขย่งเต้นในความมืด แล้วเตะโต๊ะ'],['01:05',a=>'มีเสียงกุกกักในครัว ทุกคนถือไม้กวาดลงไปดู เจอ '+a+' กับแซนด์วิช']];
function diary(list,off){ const D=new Date(); D.setHours(12,0,0,0); D.setDate(D.getDate()-(off||0)); const key=D.getFullYear()+'-'+(D.getMonth()+1)+'-'+D.getDate(), L=[...list].sort((a,b)=>a.t<b.t?-1:1), R=rng(hash(key+L.map(d=>d.t).join())), tk=a=>a.splice(Math.floor(R()*a.length),1)[0], nm=d=>'<b>'+esc(d.t)+'</b>';
  if(!L.length) return {date:D,rows:[]}; const pool=[...L], who=()=>pool.length?tk(pool):L[Math.floor(R()*L.length)], NOW=off?'24:00':String(new Date().getHours()).padStart(2,'0')+':'+String(new Date().getMinutes()).padStart(2,'0'), past=x=>x[0]<=NOW, two=TWO.filter(past), one=[...ONE,...NIGHT].filter(past), out=[];
  if(window.TWSCHED){ const g=TWSCHED.log(list,D,off?24:TWSCHED.hr(new Date())); for(let i=0;i<3&&g.length;i++) out.push(tk(g)); }
  for(let i=0;i<(L.length>1?(out.length>1?1:2):0)&&two.length;i++){ const a=who(); let b=who(); if(a===b) b=L[(L.indexOf(a)+1)%L.length]; const t=tk(two); out.push([t[0],t[1](nm(a),nm(b))]); }
  { const a=who(), t=trait(a); { const tt=['09:10','11:45','14:20'].filter(x=>x<=NOW); if(tt.length) out.push([tt[Math.floor(R()*tt.length)],nm(a)+' '+esc(t[1])+' อีกแล้ว']); } }
  if(one.length){ const t=tk(one); out.push([t[0],t[1](nm(who()))]); }
  if(!off){ const s=[...L].filter(d=>typeof d.chg==='number').sort((a,b)=>Math.abs(b.chg)-Math.abs(a.chg))[0]; if(s&&Math.abs(s.chg)>=2&&'04:10'<=NOW) out.push(['04:10',s.chg>0?nm(s)+' ราคาขึ้น '+s.chg.toFixed(1)+'% เลยเต้นถึงตีสี่ เพื่อนบ้านขอให้ถอดรองเท้าส้นแข็ง':nm(s)+' ราคาลง '+Math.abs(s.chg).toFixed(1)+'% ห่มผ้าเป็นโรตีทั้งคืน เพื่อนๆ เอาไอติมไปวางหน้าห้อง']); }
  return {date:D,rows:out.sort((a,b)=>a[0]<b[0]?-1:1)}; }
/* การ์ดชีวิต: ตอนนี้ทำอะไร ค่าสถานะ ตารางทั้งวัน นิสัย */
function openLife(o){ const S=TWSCHED, L=o.list, d=L.find(x=>x.t===o.t); if(!d) return; const now=new Date(), h=S.hr(now), P=S.plan(L,d.t,now), cur=S.at(L,d.t,now), t=trait(d), st=S.stat(L,d,now), here=P.find(x=>h>=x.a&&h<x.b)||P[P.length-1], w=cur?cur.who.filter(x=>x!==d.t):[];
  o.box.innerHTML='<div class="glass pop twd twl"><div class="hd"><div class="pf">'+charSVG(d)+'</div><h2>'+esc(d.t)+'<small>'+esc(d.n||'')+'</small></h2><button type="button" class="cx" aria-label="ปิด">✕</button></div>'
   +'<p class="nw">'+(cur?S.PL[cur.k].e+' อยู่'+S.PL[cur.k].n+(w.length?'กับ '+w.map(esc).join(', '):'คนเดียว')+' กลับ '+S.hm(cur.b):here.e+' '+here.n+' อยู่ที่ห้อง')+'</p>'
   +'<div class="acts lf">'+(cur?'<button type="button" class="btn" data-in="1"><i>🚪</i>เข้าไปดูข้างใน</button>':'')+'<button type="button" class="btn alt" data-st="1"><i>📊</i>ข้อมูลหุ้น</button></div>'
   +'<div class="bs">'+st.map(x=>'<div><span>'+x.e+' '+x.n+'</span><i><u style="width:'+(x.v==null?0:x.v)+'%;background:'+x.c+'"></u></i><b>'+(x.v==null?'–':x.v)+'</b></div>').join('')+'</div><p class="nt">❤️ สุขภาพและ 💰 เงิน มาจากตัวเลขจริงของบริษัทเทียบกับหุ้นทั้งหมด ที่เหลือเป็นค่าในเกม</p>'
   +'<h3>ตารางวันนี้</h3><ul class="tl">'+P.map(x=>'<li class="'+(x===here?'on':h>=x.b?'ps':'')+(x.k?' go':'')+'"><time>'+S.hm(x.a)+'</time><span>'+x.e+' '+x.n+(x.w&&x.w.length?' กับ '+x.w.map(esc).join(', '):'')+'</span></li>').join('')+'</ul><h3>นิสัย</h3><p class="tr">👍 '+esc(t[0])+'<br>🤪 '+esc(t[1])+'</p></div>';
  o.show(); o.box.querySelector('.cx').onclick=o.close; const a=o.box.querySelector('[data-in]'); if(a) a.onclick=()=>o.follow(d.t); o.box.querySelector('[data-st]').onclick=()=>o.stock(d); }
function openDiary(o){ let off=0; const L=o.list; const draw=()=>{ const d=diary(L,off);
  o.box.innerHTML='<div class="glass pop twd"><div class="hd"><h2>📔 ไดอารี่ตึก</h2><button type="button" class="cx" aria-label="ปิด">✕</button></div><div class="dy"><button type="button" data-o="1" aria-label="วันก่อนหน้า"'+(off>=6?' disabled':'')+'>‹</button><b>'+(off===0?'วันนี้ · ':off===1?'เมื่อวาน · ':'')+d.date.toLocaleDateString('th-TH',{weekday:'short',day:'numeric',month:'short'})+'</b><button type="button" data-o="-1" aria-label="วันถัดไป"'+(off<=0?' disabled':'')+'>›</button></div><ul>'+(d.rows.length?'':'<li>วันนี้ยังเงียบอยู่ ทุกคนเพิ่งตื่น</li>')+d.rows.map(r=>'<li><time>'+r[0]+'</time><span>'+r[1]+'</span></li>').join('')+'</ul>'
   +'<details><summary>🏷️ นิสัยลูกบ้านทั้งตึก</summary><dl>'+L.map(x=>{ const t=trait(x); return '<dt>'+esc(x.t)+'</dt><dd>👍 '+esc(t[0])+'<br>🤪 '+esc(t[1])+'</dd>'; }).join('')+'</dl></details><p class="nt">เรื่องแต่งขำๆ ไม่ใช่ข่าวหรือการกระทำของบริษัทจริง</p></div>';
  o.box.querySelector('.cx').onclick=o.close; o.box.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ off=Math.max(0,Math.min(6,off+ +b.dataset.o)); draw(); }); }; draw(); o.show(); }
window.TWLIFE={act,hold,trait,diary,openDiary,openLife,S};
})();
