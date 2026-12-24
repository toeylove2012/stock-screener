"""ให้ AI (Gemini) เขียนโพสต์+คอมเมนต์ของหุ้นในฟีดเมือง วันละครั้ง แล้วเก็บเป็นไฟล์ data/aifeed.json
- ทุกคนที่เปิดเว็บอ่านไฟล์เดียวกัน ไม่มีการเรียก AI จากเครื่องผู้ใช้
- ตัวเลขทุกตัวมาจากข้อมูลจริง: AI เขียนช่องว่าง เช่น {chg} แล้วสคริปต์นี้เติมตัวเลขเอง
- ข้อความที่มีตัวเลขแต่งเอง คำชี้นำซื้อขาย หรือการเมือง จะถูกตัดทิ้ง
- ถ้าไม่มี GEMINI_KEY หรือ AI ล่ม: ไม่เขียนไฟล์ใหม่ เว็บใช้ระบบคำตอบเดิมแทน
ต้องตั้ง GitHub secret ชื่อ GEMINI_KEY
"""
import json, os, random, re, socket, sys, tempfile, time, urllib.request, urllib.error
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'aifeed.json')
KEY = os.environ.get('GEMINI_KEY', '').strip()
API = 'https://generativelanguage.googleapis.com/v1beta'
GIFS = ['moon', 'ice', 'fine', 'smug', 'hug', 'clap', 'pop', 'gem', 'cry', 'flex']

# นิสัยการพิมพ์ 9 แบบ ตรงกับ V ใน replies.js (เลือกด้วยแฮชเดียวกัน ตัวเดิมพูดแบบเดิมทุกวัน)
VOICES = [
    'สุภาพเรียบร้อย ลงท้ายครับ ชอบส่ง 🙏',
    'สายหวานขี้อ้อน ลงท้ายค่ะ/คะ ชอบ ✨🥹',
    'ร่าเริงเกินเบอร์ ลงท้ายจ้า ชอบ 🎉',
    'วัยรุ่นปากแจ๋ว ลงท้ายอะ/อ่ะ หัวเราะ 5555555 ส่ง 💀🤣',
    'คูลๆ ขี้อวด พิมพ์สั้นห้วน ชอบ 😎🔥',
    'น่ารักขี้น้อยใจ ลงท้ายฮะ ชอบ 🥺🫶',
    'เป็นกันเองสำเนียงอีสาน ลงท้ายเด้อ/เน้อ',
    'เนิร์ดตัวเลข ชอบพูดเหมือนอ่านกราฟ ใช้ 📊🧐',
    'ใจเย็นสายปรัชญา พูดคมๆ ห้วนๆ เหมือนพระอาจารย์ขี้แซะ ลงท้ายนะ ชอบ 😌',
]


def fnv(s):  # แฮชเดียวกับ H() ใน replies.js
    h = 2166136261
    for c in s:
        h = ((h ^ ord(c)) * 16777619) & 0xFFFFFFFF
    return h


def load(p, d=None):
    try:
        with open(os.path.join(ROOT, p), encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return d


def roles():
    """อาชีพของแต่ละตัวจาก persona.js (เช่น VRT = ช่างแอร์)"""
    try:
        src = open(os.path.join(ROOT, 'persona.js'), encoding='utf-8').read()
    except Exception:
        return {}
    props = dict(re.findall(r"^\s*(\w+):\['([^']+)','<", src, re.M))
    out = {}
    for t, p in re.findall(r"([A-Z][A-Z.]*):\['(\w+)','", src):
        if p in props:
            out[t] = props[p]
    return out


def pct(x):
    return ('+' if x > 0 else '') + ('%.1f' % x) + '%'


# ---------- เลือกเหตุการณ์จริงของวันนี้ + จัดบทให้คนคอมเมนต์ ----------
COMFY = 5   # นิสัย "ขี้น้อยใจ" เท่านั้นที่ปลอบ/อ้อนได้
NERD = 7    # นิสัย "เนิร์ดตัวเลข"


def rivals():
    """คู่ปรับจริงจาก relations.js (เอาแค่คู่ ticker ไม่เอาคำอธิบาย เพราะมีชื่อแบรนด์จริง)"""
    try:
        src = open(os.path.join(ROOT, 'relations.js'), encoding='utf-8').read()
    except Exception:
        return {}
    R = defaultdict(set)
    for a, b, k in re.findall(r"\['([A-Z.]+)','([A-Z.]+)','([fr])'", src):
        if k == 'r':
            R[a].add(b); R[b].add(a)
    return R


def events(D, LOG):
    S = [s for s in D['stocks'] if s.get('chg') is not None and s.get('px')]
    by = {s['t']: s for s in S}
    sec = defaultdict(list)
    for s in S:
        sec[s['sec']].append(s)
    secavg = {k: sum(x['chg'] for x in L) / len(L) for k, L in sec.items() if L}
    for x in S:
        x['_sec'] = secavg[x['sec']]
    days = defaultdict(list)   # เหตุการณ์ใหญ่ย้อนหลังจาก feedlog
    for e in (LOG or {}).get('log', []):
        if e.get('k') == 'm':
            days[e['t']].append((e['d'], e['chg']))
    big = sorted(S, key=lambda s: -abs(s['chg']))
    RV = rivals()
    import datetime as _d
    today = D.get('updated_at', '')[:10]
    try:
        since = (_d.date.fromisoformat(today) - _d.timedelta(days=3)).isoformat()
    except Exception:
        since = ''

    use = defaultdict(int)   # กันตัวเดิมได้บทซ้ำทุกเรื่อง (เช่น สายขิงคนเดิมทั้งฟีด)

    def cast(s):
        """จัดบทตายตัว: ① สายขิง ② เพื่อนรักหักเหลี่ยม ③ สายเนิร์ด ④-⑥ ต่อเธรด"""
        same = sorted([x for x in sec[s['sec']] if x['t'] != s['t']], key=lambda x: -(x.get('mc') or 0))[:5]
        opp = [x for x in big[:60] if (x['chg'] > 0) != (s['chg'] > 0) and x['t'] != s['t']][:3]
        mega = [by[t] for t in ('NVDA', 'AAPL', 'MSFT', 'KO', 'JPM', 'WMT') if t in by and t != s['t']]
        pool, seen = [], {s['t']}
        for x in same + opp + mega:
            if x['t'] not in seen:
                seen.add(x['t']); pool.append(x)
        taken = set()
        def take(x):
            taken.add(x['t']); use[x['t']] += 1; return x
        fresh = [x for x in pool if use[x['t']] < 2] or pool
        flex = take(max(fresh, key=lambda x: x['chg']))
        rv = [by[t] for t in RV.get(s['t'], ()) if t in by and t not in taken]
        rv = rv or [x for x in same if x['t'] not in taken]
        rv = rv or [x for x in pool if x['t'] not in taken]
        banter = take(rv[0])
        free = [x for x in pool if x['t'] not in taken]
        nd = [x for x in free if fnv(x['t']) % 9 == NERD and use[x['t']] < 3] or sorted(free, key=lambda x: use[x['t']])
        nerd = take(nd[0])
        extra = [x for x in pool if x['t'] not in taken][:3]
        return {'flex': flex, 'banter': banter, 'nerd': nerd, 'extra': extra}

    def facts(s, kind):
        """ข้อเท็จจริงที่สายเนิร์ดใช้อธิบายได้ (ห้ามเดาสาเหตุนอกจากนี้)"""
        F = []
        nw = s.get('nw') or {}
        if nw.get('th') and nw.get('day', '') >= since:
            F.append('หัวข้อข่าวล่าสุดของบริษัทนี้: "%s" (ถ้าหัวข้อเป็นคำถาม ห้ามสรุปเป็นข้อเท็จจริง)' % mask(nw['th'][:100], s))
        else:
            F.append('ช่วงนี้ยังไม่มีข่าวเฉพาะของบริษัทนี้ชัดๆ')
        F.append('ทั้งกลุ่ม%s วันนี้เฉลี่ย %s (เขียนเป็น {sec:%s})' % (s['sec'], pct(secavg.get(s['sec'], 0)), s['t']))
        F.append('ตลาดรวม S&P 500 วันนี้ (เขียนเป็น {spx})')
        if s.get('tech'):
            F.append('ผลงาน 5 วัน (เขียนเป็น {r5:%s}) และ 1 เดือน (เขียนเป็น {r1m:%s})' % (s['t'], s['t']))
        return F

    ev = []
    for s in big[:14]:
        if abs(s['chg']) < 3:
            break
        prev = [h for h in sorted(days.get(s['t'], [])) if h[0] < today]
        ev.append({'kind': 'move', 's': s, 'prev': prev[-1] if prev else None, 'cast': cast(s), 'facts': facts(s, 'move')})
    for name, L in sec.items():   # ทั้งกลุ่มขยับพร้อมกัน
        if len(L) >= 8 and abs(secavg[name]) >= 1.5:
            top = sorted(L, key=lambda x: -(x.get('mc') or 0))[0]
            ev.append({'kind': 'sector', 's': top, 'sec': name, 'avg': secavg[name], 'cast': cast(top), 'facts': facts(top, 'sector')})
    for e in ev:
        c = e['cast']; e['c'] = [c['flex'], c['banter'], c['nerd']] + c['extra']
    return ev[:16], by


def mask(txt, s):
    """ซ่อนชื่อบริษัทจริงในหัวข้อข่าว ไม่ให้ AI หยิบชื่อแบรนด์ไปพูด"""
    for w in [s.get('n', '')] + re.split(r'[\s,.&()-]+', s.get('n', '')):
        if len(w) >= 3:
            txt = re.sub(re.escape(w), 'บริษัทนี้', txt, flags=re.I)
    return re.sub(r'\b%s\b' % re.escape(s['t']), 'บริษัทนี้', txt)


def who(x, R):
    return '@%s (%s, กลุ่ม%s, วันนี้ %s, นิสัย: %s)' % (x['t'].lower(), R.get(x['t'], 'บริษัท'), x['sec'], pct(x['chg']), VOICES[fnv(x['t']) % 9])


def describe(e, R):
    s, c = e['s'], e['cast']
    if e['kind'] == 'move':
        line = 'วันนี้%s %s' % ('พุ่ง' if s['chg'] > 0 else 'ร่วง', pct(s['chg']))
        if e['prev']:
            line += ' (ครั้งก่อนที่ขยับแรงคือ %s เมื่อ %s ทวงได้)' % (pct(e['prev'][1]), e['prev'][0])
    else:
        line = 'ทั้งกลุ่ม%s เฉลี่ย %s วันนี้ คนโพสต์เป็นตัวแทนกลุ่ม' % (e['sec'], pct(e['avg']))
    up = s['chg'] > 0
    flex_role = ('สายหมั่นไส้: แซะว่าอวดเกินเบอร์ หรือขิงกลับด้วย {chg} ของตัวเอง' if up else
                 ('สายขิง: ขิงด้วย {chg} ของตัวเองที่ดีกว่า' if c['flex']['chg'] > s['chg'] else 'สายขิง: ขิงว่าตัวเองร่วงน้อยกว่า'))
    L = ['คนโพสต์: ' + who(s, R), 'เรื่อง: ' + line,
         'ข้อเท็จจริงที่ใช้อธิบายได้: ' + ' · '.join(e['facts']),
         'คอมเมนต์ที่ 1 → %s · บท %s' % (who(c['flex'], R), flex_role),
         'คอมเมนต์ที่ 2 → %s · บท เพื่อนรักหักเหลี่ยมโหด: มุกจากอาชีพตัวเองหรือสแลงไทย แซะแรงแต่ไม่หยาบ' % who(c['banter'], R),
         'คอมเมนต์ที่ 3 → %s · บท สายเนิร์ด: อธิบายสาเหตุให้มือใหม่เข้าใจ ใช้เฉพาะข้อเท็จจริงที่ให้มา' % who(c['nerd'], R)]
    if c['extra']:
        L.append('คอมเมนต์ที่ 4-6 (ตอบกลับคนที่คอมเมนต์ก่อนหน้า ใส่ "to"): เจ้าของโพสต์ หรือ ' + ', '.join(who(x, R) for x in c['extra']))
    return '\n'.join(L)


PROMPT = """คุณเขียนบทให้ "ฟีดเมืองหุ้น" ในเกมการเงินสำหรับมือใหม่ ตัวละครคือหุ้นสหรัฐที่เป็นมาสคอต โพสต์และคอมเมนต์คุยกันเหมือนแก๊งเพื่อนคนไทยในโซเชียลจริงๆ ที่แซะกันมันส์ ขิงกัน เล่นมุก ไม่ใช่ปลอบกัน
ภาพรวมตลาดวันนี้: S&P 500 {spx}, Nasdaq {ndx}

กติกาสำคัญ (ห้ามผิด):
1. **ใน text ห้ามมีตัวเลขอารบิกหรือเลขไทยใดๆ เด็ดขาด** (ไม่มีราคา % วันที่ จำนวนวัน อันดับ) จำนวนให้เขียนเป็นคำ เช่น สามวัน ถ้าต้องพูดตัวเลขให้ใช้ช่องว่างเท่านั้น: {{chg}} = % วันนี้ของคนพูด, {{px}} = ราคาคนพูด, {{r5}} = % 5 วัน, {{r1m}} = % 1 เดือน, {{sec}} = % เฉลี่ยวันนี้ของกลุ่มอุตสาหกรรม, {{spx}} = % วันนี้ของตลาดรวม · ถ้าพูดถึงตัวเลขของหุ้นอื่นให้ต่อ :TICKER เช่น {{chg:NVDA}} {{r5:NVDA}} {{sec:NVDA}} · ห้ามใช้ {{chg}} แทนตัวเลขของกลุ่มหรือของคนอื่นเด็ดขาด · หัวเราะ 555 ได้
2. ห้ามแนะนำการลงทุน ห้ามคำว่า ซื้อ ช้อน เข้าเลย ถือยาว คัทลอส เป้าราคา ลงทุน เทขาย ขายทิ้ง
3. ห้ามการเมือง ศาสนา คำหยาบ การด่าเหยียด ห้ามชื่อแบรนด์/ชื่อบริษัท/ชื่อคนจริง เรียกกันด้วย @ticker ตัวเล็ก และใช้ได้เฉพาะ ticker ที่ให้ไว้ในเรื่องนั้น
4. **ห้ามปลอบแบบเฝือ** ห้ามคำว่า สู้ๆ เป็นกำลังใจ เดี๋ยวก็กลับมา เดี๋ยวก็ขึ้น พักก่อน ดื่มน้ำ กอดๆ ใจเย็นๆ ไม่เป็นไรนะ โอ๋ๆ ยกเว้นตัวที่นิสัย "ขี้น้อยใจ" อ้อนได้นิดหน่อย
5. ทำตามบทที่กำหนดของแต่ละคอมเมนต์ เรียงตามลำดับ และพูดตามนิสัยของตัวเองชัดๆ
6. สายเนิร์ดอธิบายได้เฉพาะจาก "ข้อเท็จจริงที่ใช้อธิบายได้" ห้ามเดาสาเหตุอื่น ถ้าไม่มีข่าวให้บอกว่ายังไม่มีข่าวชัด แล้วชี้ว่าเป็นทั้งกลุ่มหรือทั้งตลาด
7. มุกต้องหลากหลาย: อาชีพตัวเอง สแลงไทย ชีวิตออฟฟิศ รถติด ตลาดนัด ห้าง ดอย มีมไทย ห้ามขึ้นต้นเหมือนกันทุกโพสต์ ห้ามใช้มุกซ้ำ
8. คอมเมนต์ 4-6 ต้องตอบโต้คนที่คอมเมนต์ก่อนหน้า (ใส่ "to") ให้เป็นการเถียง/แซะกลับ/ซ้ำเติมขำๆ บางคอมเมนต์ส่ง GIF อย่างเดียวได้ (text ว่าง)
10. ภาษา: พิมพ์แบบคนไทยแชตกันจริง สั้น ห้วน มีหางเสียง (อะ ป่ะ ดิ ละ จ้า 555) ไม่ใช่ภาษาเขียน ห้ามลงท้าย "ครับ/ค่ะ" ทุกประโยค ใช้คำฮิตได้ไม่เกินหนึ่งคำต่อโพสต์และต้องถูกความหมาย เช่น สาดไปสมาชิก (ลุยเลย) สลิ้งแตก (หัวร้อนฉับพลัน) ตีเก๊ (จับโป๊ะว่าของปลอม) แพ้เสียงในหัว (อดใจซื้อของกินของใช้ไม่ไหว ห้ามใช้กับหุ้น) ชีเสิร์ฟ (จัดเต็ม) คนไทยคนแรก (แซวเรื่องธรรมดาที่ทำเหมือนยิ่งใหญ่) ช็อตฟีล อ่อม นอยด์ ฉ่ำ
9. ความยาว: โพสต์ไม่เกิน 120 ตัวอักษร คอมเมนต์ไม่เกิน 90 ตัวอักษร

ตัวอย่างโทนที่ต้องการ (ตัวละครสมมติ ห้ามลอกมุก):
■ @umb (ช่างทำร่ม, คูลขี้อวด): ร่มกางไม่ทัน {{chg}} ฝนมาไม่บอก แต่ยังหล่อเหมือนเดิม 😎
 └ @sun (ร้านแว่นกันแดด) [สายขิง]: ฝนตกบ้านนาย แดดเปรี้ยงบ้านเรา {{chg:SUN}} ☀️ ยืมแว่นไหม
 └ @rcoat (ร้านเสื้อกันฝน) [เพื่อนรักหักเหลี่ยม]: ขอบคุณที่ส่งลูกค้ามาให้ร้านผมครับ ร่มพังทีไรผมรวยทุกที 🙏
 └ @calc (นักบัญชี) [สายเนิร์ด]: สรุปให้มือใหม่: วันนี้ทั้งกลุ่มลงพร้อมกัน ไม่ใช่ร่มพังคนเดียว ยังไม่มีข่าวเฉพาะของร่มนะ 📊
 └ @umb → @rcoat: เสื้อกันฝนสีเดียวทั้งร้าน อย่ามาเนียนนน
 └ @sun → @umb: ปากแข็งกว่าโครงร่มอีก 555
■ @bkr (ร้านขนมปัง, ร่าเริง): ขนมปังหมดเตาแต่เช้า {{chg}} ใครยังไม่ได้ชิม เสียใจด้วยจ้า 🥐
 └ @tea (ร้านชา) [สายหมั่นไส้]: ขึ้นวันเดียวโพสต์เหมือนได้รางวัลระดับโลก 🙄
 └ @cake (ร้านเค้ก) [เพื่อนรักหักเหลี่ยม]: เตาร้อนดีนะ ระวังไหม้เหมือนเดือนก่อนล่ะ {{r1m:BKR}} 🔥
 └ @chart (นักสถิติ) [สายเนิร์ด]: ที่พุ่งเพราะข่าวว่ายอดขายดีกว่าที่ตลาดคาด พูดง่ายๆ ร้านขายดีกว่าที่ทุกคนเดา 🧐
 └ @bkr → @cake: อิจฉาก็บอก เค้กร้านนายแข็งยังกับอิฐ
 └ @tea → @cake: [GIF:pop]

ตอบเป็น JSON เท่านั้น รูปแบบ:
{{"posts":[{{"id":<เลขเรื่อง>,"text":"...","replies":[{{"by":"ticker","text":"...","to":"ticker หรือว่าง","gif":"ว่าง หรือหนึ่งใน {gifs}"}}]}}]}}
ทุกเรื่องต้องมีคอมเมนต์ 1-3 ครบตามบท แล้วต่อด้วยคอมเมนต์ 4-6 อีก 1-3 อัน

เรื่องของวันนี้:
{events}
"""


def models():
    """หารุ่น Flash ที่ใช้ได้ตอนนี้ (ชื่อรุ่นเปลี่ยนบ่อย จึงถามจาก API ทุกครั้ง)"""
    req = urllib.request.Request(API + '/models?pageSize=200', headers={'x-goog-api-key': KEY})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            L = json.load(r).get('models', [])
    except Exception as e:
        print('list models fail', e)
        return ['gemini-flash-latest', 'gemini-flash-lite-latest']
    ok = []
    for m in L:
        n = m['name'].split('/')[-1]
        if 'generateContent' not in m.get('supportedGenerationMethods', []):
            continue
        if 'flash' not in n or re.search(r'image|tts|audio|live|embed|exp|preview|thinking', n):
            continue
        ok.append(n)
    def key(n):
        v = re.findall(r'\d+(?:\.\d+)?', n)
        return (-(float(v[0]) if v else 0), 'lite' in n, n)
    ok.sort(key=key)
    print('models:', ok[:6])
    return ok or ['gemini-flash-latest']


TIMEOUT = 150          # วินาทีต่อคำขอ
BACKOFF = [15, 45, 90]  # รอก่อนลองใหม่เมื่อเจอ 503/429/หมดเวลา (+สุ่มไม่เกิน 20% กันชนพร้อมกัน)
BATCH = 7              # เรื่องต่อคำขอ (คำขอเล็ก = โอกาสคำตอบถูกตัดกลางทางน้อยลง และพังทีละส่วน)
DEADLINE = float(os.environ.get('AIFEED_DEADLINE', '660'))   # เวลารวมสูงสุดของทั้งสคริปต์ (วินาที)
SLEEP = time.sleep      # แยกไว้ให้ test แทนที่ได้
# โครงสร้าง JSON ที่บังคับให้ตอบ · ถ้ารุ่นไหนไม่รับ schema (HTTP 400) จะลองใหม่แบบไม่มี schema อัตโนมัติ
SCHEMA = {'type': 'OBJECT', 'properties': {'posts': {'type': 'ARRAY', 'items': {'type': 'OBJECT', 'properties': {
    'id': {'type': 'INTEGER'}, 'text': {'type': 'STRING'},
    'replies': {'type': 'ARRAY', 'items': {'type': 'OBJECT', 'properties': {
        'by': {'type': 'STRING'}, 'text': {'type': 'STRING'}, 'to': {'type': 'STRING'}, 'gif': {'type': 'STRING'}},
        'required': ['by', 'text']}}}, 'required': ['id', 'text', 'replies']}}}, 'required': ['posts']}


def ask_retry(prompt, mlist, t0, log=print):
    """ลองรุ่นตามลำดับ · แต่ละรุ่นลองซ้ำแบบรอนานขึ้นเรื่อยๆ เมื่อเจอ 503/429/500/504/หมดเวลา/JSON เสีย แล้วค่อยสลับรุ่น
    ไม่ส่งข้อความกลับไปให้ AI แก้บรรทัด (ประหยัดโควตา) · คืน (ผลลัพธ์, รุ่น) หรือ (None, None)"""
    for m in mlist:
        schema = True
        for attempt in range(len(BACKOFF) + 1):
            if time.time() - t0 > DEADLINE:
                log('deadline reached: stop asking'); return None, None
            try:
                return ask(m, prompt, schema), m
            except urllib.error.HTTPError as e:
                msg = ''
                try:
                    msg = e.read().decode()[:200]
                except Exception:
                    pass
                log('fail', m, e.code, msg.replace('\n', ' '))
                if e.code == 400 and schema:
                    schema = False; continue
                if e.code not in (429, 500, 503, 504):
                    break
            except (urllib.error.URLError, socket.timeout, TimeoutError, ConnectionError) as e:
                log('fail', m, 'timeout/network', repr(e)[:120])
            except (ValueError, KeyError, IndexError) as e:
                log('fail', m, 'bad json', repr(e)[:120])
            if attempt < len(BACKOFF):
                w = BACKOFF[attempt] + random.uniform(0, BACKOFF[attempt] * 0.2)
                if time.time() - t0 + w > DEADLINE:
                    break
                log('retry %s in %.0fs' % (m, w)); SLEEP(w)
    return None, None


def ask(model, prompt, schema=True):
    gc = {'temperature': 1.0, 'responseMimeType': 'application/json', 'maxOutputTokens': 16000}
    if schema:
        gc['responseSchema'] = SCHEMA
    body = {'contents': [{'role': 'user', 'parts': [{'text': prompt}]}], 'generationConfig': gc}
    req = urllib.request.Request('%s/models/%s:generateContent' % (API, model), data=json.dumps(body).encode(),
                                 headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        j = json.load(r)
    parts = j['candidates'][0]['content']['parts']
    txt = ''.join(p.get('text', '') for p in parts if not p.get('thought'))
    txt = re.sub(r'^```(?:json)?|```$', '', txt.strip()).strip()
    return json.loads(txt)


# คำชี้นำการลงทุน / การเมือง / หยาบ (คำว่า "ขาย" เฉยๆ ใช้ได้ เช่น ยอดขาย ขายดี)
BAN = re.compile(r'ซื้อ|ช้อน(ซื้อ|เก็บ|เลย|ของ)|ไปช้อน|(เท|รีบ|ควร|น่า)ขาย|ขาย(ทิ้ง|หมู|ออก|เลย|หุ้น)|เข้าเลย|ถือยาว|คัทลอส|คัตลอส|ตัดขาดทุน|เป้าราคา|ลงทุน|แนะนำ|การเมือง|เลือกตั้ง|รัฐบาล|ศาสนา|สงคราม|ประธานาธิบดี|นายก|เหี้ย|สัส|ควย|เย็ด|ไอ้โง่|ปัญญาอ่อน|มึง|กู(?![้])|ไอ้|อีดอก|ควาย|ชิบหาย|แม่ง', re.I)
# ปลอบแบบเฝือ: ใช้ได้เฉพาะตัวที่นิสัยขี้น้อยใจ
COMFORT = re.compile(r'สู้\s*ๆ|สู้นะ|สู้ต่อ|กำลังใจ|เดี๋ยวก็(กลับ|ขึ้น|ดี|ผ่าน|หาย)|พักก่อน|พักผ่อน|ดื่มน้ำ|กอด\s*ๆ|กอดแน่น|ใจเย็น\s*ๆ|ไม่เป็นไรนะ|โอ๋|ปลอบ|เป็นห่วง')
GENERIC = {'American', 'General', 'United', 'International', 'First', 'Public', 'News', 'Texas', 'Charles', 'Dollar',
           'Rocket', 'Johnson', 'Williams', 'Constellation', 'Huntington', 'Global', 'Digital', 'Health', 'Energy', 'Group'}
THAI_BRANDS = ['แอปเปิ้ล', 'แอปเปิล', 'ไมโครซอฟท์', 'กูเกิล', 'กูเกิ้ล', 'อเมซอน', 'แอมะซอน', 'เน็ตฟลิกซ์', 'เฟซบุ๊ก', 'เฟสบุ๊ค',
               'อินสตาแกรม', 'ยูทูบ', 'ไอโฟน', 'เทสลา', 'เอ็นวิเดีย', 'อินวิเดีย', 'โค้ก', 'วินโดวส์', 'ไลน์', 'แมคบุ๊ก', 'แมคบุ๊ค', 'แมค', 'ไอแพด', 'แอนดรอยด์']
BRAND = None
SPX = 0.0


def brand_re(D):
    """ชื่อบริษัทจริงทุกตัวในข้อมูล + ชื่อแบรนด์ภาษาไทยที่พบบ่อย ห้ามโผล่ในบท"""
    words = set()
    for s in D['stocks']:
        w = re.split(r'[\s,.&()-]+', s.get('n', ''))[0]
        if len(w) >= 4 and w not in GENERIC:
            words.add(re.escape(w))
    words |= {'iPhone', 'Google', 'Windows', 'Xbox', 'Facebook', 'Instagram', 'YouTube', 'WhatsApp', 'ChatGPT'}
    return re.compile(r'(?<![A-Za-z@])(%s)(?![A-Za-z])|%s' % ('|'.join(sorted(words)), '|'.join(THAI_BRANDS)), re.I)


def clean(text, me, by, allowed, why=None):
    """เติมตัวเลขจริง และตัดข้อความที่ผิดกติกา · คืน None ถ้าใช้ไม่ได้"""
    if text is None:
        return None
    t = str(text).strip()
    def no(r):
        if why is not None:
            why[r] = why.get(r, 0) + 1
        return None
    if BAN.search(t):
        return no('ban')
    if COMFORT.search(t) and fnv(me) % 9 != COMFY:
        return no('comfort')
    if BRAND and BRAND.search(t):
        return no('brand')
    def rep(m):
        k, arg = m.group(1), m.group(2)
        s = by.get((arg or me).upper())
        if not s:
            raise KeyError(arg)
        if k == 'px':
            return '$%.2f' % s['px']
        if k == 'spx':
            return pct(SPX)
        if k == 'sec':
            return pct(s['_sec'])
        v = s['chg'] if k == 'chg' else (s.get('tech') or {}).get(k)
        if v is None:
            raise KeyError(k)
        return pct(v)
    t = re.sub(r'\{\{?\s*(PCT|PRICE)\s*(:[A-Za-z.]+)?\s*\}?\}', lambda m: '{' + {'PCT': 'chg', 'PRICE': 'px'}[m.group(1)] + (m.group(2) or '') + '}', t)   # ชื่อสำรอง
    try:
        t = re.sub(r'\{(chg|px|r5|r1m|sec|spx)(?::([A-Za-z.]+))?\}', rep, t)
    except KeyError:
        return no('placeholder')
    if '{' in t or '}' in t:
        return no('placeholder')
    # ตัวเลขที่ AI แต่งเอง (ยกเว้นเสียงหัวเราะ 555 และตัวเลขที่เราเพิ่งเติม)
    bare = re.sub(r'[+-]?\d+\.\d%|\$\d+\.\d\d|5{3,}\+?', '', t)
    if re.search(r'\d', bare):
        return no('digit')
    for m in re.findall(r'@([a-z.]+)', t):
        if m.upper() not in allowed:
            return no('mention')
    return t


def session_date():
    """วันของราคาปิดล่าสุดตามเวลานิวยอร์ก (ตรงกับ feedSession() ในหน้าเว็บ)"""
    import datetime as dt
    from zoneinfo import ZoneInfo
    n = dt.datetime.now(ZoneInfo('America/New_York'))
    d = n.date() if n.hour >= 16 else n.date() - dt.timedelta(days=1)
    while d.weekday() >= 5:
        d -= dt.timedelta(days=1)
    return d.isoformat()


def process(res, ids, EV, by, why):
    """ตรวจคำตอบของหนึ่ง batch หลังแทนค่าตัวเลขจริง · ตัดทิ้งเฉพาะบรรทัดที่ผิดกฎ (ตัวเลขแต่งเอง/คำต้องห้าม/ชื่อแบรนด์)
    คืน (posts, dropped, total, thin)"""
    posts, drop, total, thin = [], 0, 0, 0
    for p in res.get('posts', []):
        try:
            i = int(p.get('id'))
            if i not in ids:
                continue
            e = EV[i]
        except Exception:
            continue
        s, c = e['s'], e['cast']
        allowed = {s['t']} | {x['t'] for x in e['c']}
        total += 1
        txt = clean(p.get('text'), s['t'], by, allowed, why)
        if not txt:
            drop += 1; continue
        reps = []
        for r in p.get('replies', []):
            wt = str(r.get('by', '')).lstrip('@').upper()
            total += 1
            if wt not in allowed:
                drop += 1; why['speaker'] = why.get('speaker', 0) + 1; continue
            g = r.get('gif') if r.get('gif') in GIFS else None
            rt = clean(r.get('text') or '', wt, by, allowed, why)
            if rt is None or (not rt and not g):
                drop += 1; continue
            to = str(r.get('to') or '').lstrip('@').upper()
            reps.append({'t': wt, 'text': rt, 'to': to if to in allowed and to != wt else None, 'gif': g})
        # ตัดคอมเมนต์ที่ตอบคนที่ถูกตัดไปแล้ว (เธรดจะไม่ขาดตอน)
        seen, keep = {s['t']}, []
        for r in reps:
            if r['to'] and r['to'] not in seen:
                continue
            keep.append(r); seen.add(r['t'])
        reps = keep
        # ต้องมีบท ①②③ อย่างน้อย 2 ใน 3 ถ้าไม่ครบ = เธรดจืด ตัดทั้งเธรด
        got = {r['t'] for r in reps if r['text']}
        if sum(x['t'] in got for x in (c['flex'], c['banter'], c['nerd'])) < 2:
            thin += 1; continue
        posts.append({'t': s['t'], 'kind': e['kind'], 'sec': e.get('sec'), 'chg': s['chg'], 'text': txt, 'replies': reps})
    return posts, drop, total, thin


def main():
    global BRAND, SPX
    dry = os.environ.get('DRYRUN') == '1'
    if not KEY and not dry:
        print('GEMINI_KEY not set: skip'); return
    D = load('data.json'); LOG = load('feedlog.json', {})
    if not D:
        print('no data.json'); return
    BRAND = brand_re(D)
    R = roles()
    EV, by = events(D, LOG)
    if not EV:
        print('no events today'); return
    mac = D.get('macro', {}).get('num', {})
    SPX = mac.get('spx', {}).get('d1', 0) or 0
    def mk(idx):
        return PROMPT.format(spx=pct(mac.get('spx', {}).get('d1', 0)), ndx=pct(mac.get('ndx', {}).get('d1', 0)), gifs='/'.join(GIFS),
                             events='\n\n'.join('เรื่องที่ %d\n%s' % (i, describe(EV[i], R)) for i in idx))
    batches = [list(range(i, min(i + BATCH, len(EV)))) for i in range(0, len(EV), BATCH)]
    if dry:
        for b in batches:
            print('=== batch', b, '===\n' + mk(b))
        return
    t0, mlist, used = time.time(), models()[:6], []
    posts, drop, total, why, thin = [], 0, 0, {}, 0
    for b in batches:
        res, m = ask_retry(mk(b), mlist, t0)
        if not res:
            print('batch', b, 'failed: skip'); continue
        mlist = [m] + [x for x in mlist if x != m]   # รุ่นที่เพิ่งสำเร็จ ลองก่อนในคำขอถัดไป
        used.append(m)
        P, d0, t1, th = process(res, b, EV, by, why)
        posts += P; drop += d0; total += t1; thin += th
        print('batch', b, 'model', m, '· posts', len(P))
    used = ','.join(sorted(set(used))) or None
    print('dropped by reason:', why, '· thin threads cut:', thin)
    print('model %s · posts %d · dropped %d/%d lines' % (used, len(posts), drop, total))
    if len(posts) < 3:
        print('too few usable posts: keep old file'); return
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(OUT), suffix='.tmp')   # เขียนไฟล์ชั่วคราวก่อน แล้วสลับทีเดียว
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        json.dump({'date': session_date(), 'model': used, 'posts': posts}, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, OUT)
    # พิมพ์ตัวอย่างลง log ให้คนอ่าน
    for p in posts:
        print('\n■ @%s: %s' % (p['t'].lower(), p['text']))
        for r in p['replies']:
            print('   └ @%s%s: %s%s' % (r['t'].lower(), (' → @' + r['to'].lower()) if r['to'] else '', r['text'], ' [GIF:%s]' % r['gif'] if r['gif'] else ''))


if __name__ == '__main__':
    main()
