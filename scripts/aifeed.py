"""ให้ AI (Gemini) เขียนโพสต์+คอมเมนต์ของหุ้นในฟีดเมือง วันละครั้ง แล้วเก็บเป็นไฟล์ data/aifeed.json
- ทุกคนที่เปิดเว็บอ่านไฟล์เดียวกัน ไม่มีการเรียก AI จากเครื่องผู้ใช้
- ตัวเลขทุกตัวมาจากข้อมูลจริง: AI เขียนช่องว่าง เช่น {chg} แล้วสคริปต์นี้เติมตัวเลขเอง
- ข้อความที่มีตัวเลขแต่งเอง คำชี้นำซื้อขาย หรือการเมือง จะถูกตัดทิ้ง
- ถ้าไม่มี GEMINI_KEY หรือ AI ล่ม: ไม่เขียนไฟล์ใหม่ เว็บใช้ระบบคำตอบเดิมแทน
ต้องตั้ง GitHub secret ชื่อ GEMINI_KEY
"""
import json, os, re, sys, time, urllib.request, urllib.error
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
    'ใจเย็นสายชิล ปลอบเก่ง ลงท้ายนะ ชอบ 😌',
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


# ---------- เลือกเหตุการณ์จริงของวันนี้ ----------
def events(D, LOG):
    S = [s for s in D['stocks'] if s.get('chg') is not None and s.get('px')]
    by = {s['t']: s for s in S}
    sec = defaultdict(list)
    for s in S:
        sec[s['sec']].append(s)
    # ร่วง/พุ่งติดกันจาก feedlog
    days = defaultdict(list)
    for e in (LOG or {}).get('log', []):
        if e.get('k') == 'm':
            days[e['t']].append((e['d'], e['chg']))
    big = sorted(S, key=lambda s: -abs(s['chg']))
    import datetime as _d
    try:
        since = (_d.date.fromisoformat(D['updated_at'][:10]) - _d.timedelta(days=3)).isoformat()
    except Exception:
        since = ''
    ev, used = [], set()

    def cands(s, n=7):
        """คนที่มาคอมเมนต์: คู่แข่งในกลุ่มเดียวกัน + ตัวที่วิ่งสวนทาง + ตัวใหญ่ที่ชอบแซว"""
        same = sorted([x for x in sec[s['sec']] if x['t'] != s['t']], key=lambda x: -(x.get('mc') or 0))[:4]
        opp = [x for x in big[:40] if (x['chg'] > 0) != (s['chg'] > 0) and x['t'] != s['t']][:2]
        mega = [by[t] for t in ('NVDA', 'AAPL', 'MSFT', 'KO', 'JPM') if t in by and t != s['t']]
        L, seen = [], set()
        for x in same + opp + mega:
            if x['t'] not in seen:
                seen.add(x['t']); L.append(x)
        return L[:n]

    for s in big[:14]:
        if abs(s['chg']) < 3:
            break
        hist = sorted(days.get(s['t'], []))[-4:]
        prev = [h for h in hist if h[0] < D.get('updated_at', '9')[:10]]
        ev.append({'kind': 'move', 'since': since, 's': s, 'prev': prev[-1] if prev else None, 'c': cands(s)})
        used.add(s['t'])
    # กลุ่มที่ขยับพร้อมกัน
    for name, L in sec.items():
        if len(L) < 8:
            continue
        avg = sum(x['chg'] for x in L) / len(L)
        if abs(avg) >= 1.5:
            top = sorted(L, key=lambda x: -(x.get('mc') or 0))[0]
            ev.append({'kind': 'sector', 's': top, 'sec': name, 'avg': avg, 'c': cands(top)})
    return ev[:16], by


def describe(e, R):
    s = e['s']
    who = '@' + s['t'].lower()
    base = '%s (%s, กลุ่ม%s, นิสัย: %s)' % (who, R.get(s['t'], 'บริษัท'), s['sec'], VOICES[fnv(s['t']) % 9])
    if e['kind'] == 'move':
        line = 'วันนี้ %s %s' % ('พุ่ง' if s['chg'] > 0 else 'ร่วง', pct(s['chg']))
        if e['prev']:
            line += ' (ครั้งก่อนที่ขยับแรงคือ %s เมื่อ %s)' % (pct(e['prev'][1]), e['prev'][0])
        nw = (s.get('nw') or {}).get('th')
        if nw and (s.get('nw') or {}).get('day', '') >= e.get('since', ''):
            line += ' · ข่าวล่าสุด: ' + nw[:90]
    else:
        line = 'ทั้งกลุ่ม%s เฉลี่ย %s วันนี้' % (e['sec'], pct(e['avg']))
    cs = ', '.join('@%s (%s, %s, วันนี้ %s, นิสัย: %s)' % (c['t'].lower(), R.get(c['t'], 'บริษัท'), c['sec'], pct(c['chg']), VOICES[fnv(c['t']) % 9]) for c in e['c'])
    return 'คนโพสต์: %s\nเรื่อง: %s\nคนที่มาคอมเมนต์ได้: %s' % (base, line, cs)


PROMPT = """คุณเขียนบทให้ "ฟีดเมืองหุ้น" ในเกมการเงินสำหรับมือใหม่ ตัวละครคือหุ้นสหรัฐที่เป็นมาสคอตน่ารัก โพสต์และคอมเมนต์คุยกันเหมือนเพื่อนคนไทยในโซเชียลจริงๆ
ภาพรวมตลาดวันนี้: S&P 500 {spx}, Nasdaq {ndx}

กติกาสำคัญ (ห้ามผิด):
1. ห้ามเขียนตัวเลขเอง ให้ใช้ช่องว่างแทน: {{chg}} = % วันนี้ของคนพูด, {{chg:TICKER}} = % วันนี้ของหุ้นอื่น (เช่น {{chg:NVDA}}), {{px}} = ราคาคนพูด. หัวเราะ 555 ได้
2. ห้ามแนะนำการลงทุน ห้ามคำว่า ซื้อ ขาย ช้อน เข้าเลย ถือยาว คัทลอส เป้าราคา ลงทุน
3. ห้ามการเมือง ศาสนา คำหยาบ ห้ามพูดชื่อแบรนด์สินค้าจริง/ชื่อคนจริง เรียกกันด้วย @ticker ตัวเล็กเท่านั้น และใช้ได้เฉพาะ ticker ที่ให้ไว้
4. แต่ละตัวต้องพูดตาม "นิสัย" ของตัวเองชัดเจน ห้ามทุกโพสต์ขึ้นต้นเหมือนกัน ห้ามใช้มุกซ้ำ
5. ให้เหมือนมนุษย์: ตอบสั้นบ้างยาวบ้าง แซวกัน มุกมีม ประชด เถียงกันแล้วมีคนมาห้าม ทวงเรื่องเก่า อิงอาชีพของตัวเองเป็นมุก (เช่น ช่างแอร์บอกว่าตลาดร้อน) บางคอมเมนต์ส่ง GIF อย่างเดียวได้ (text ว่าง)
6. ความยาว: โพสต์ไม่เกิน 120 ตัวอักษร คอมเมนต์ไม่เกิน 80 ตัวอักษร

ตอบเป็น JSON เท่านั้น รูปแบบ:
{{"posts":[{{"id":<เลขเรื่อง>,"text":"...","replies":[{{"by":"ticker","text":"...","to":"ticker หรือว่าง","gif":"ว่าง หรือหนึ่งใน {gifs}"}}]}}]}}
แต่ละเรื่องมี 3-6 คอมเมนต์ และให้มีบางคอมเมนต์ที่ตอบกลับกันเป็นเธรด (ใส่ "to")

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


def ask(model, prompt):
    body = {'contents': [{'role': 'user', 'parts': [{'text': prompt}]}],
            'generationConfig': {'temperature': 1.0, 'responseMimeType': 'application/json', 'maxOutputTokens': 16000}}
    req = urllib.request.Request('%s/models/%s:generateContent' % (API, model), data=json.dumps(body).encode(),
                                 headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=180) as r:
        j = json.load(r)
    parts = j['candidates'][0]['content']['parts']
    txt = ''.join(p.get('text', '') for p in parts if not p.get('thought'))
    txt = re.sub(r'^```(?:json)?|```$', '', txt.strip()).strip()
    return json.loads(txt)


BAN = re.compile(r'ซื้อ|ขาย|ช้อน|เข้าเลย|ถือยาว|คัทลอส|คัตลอส|ตัดขาดทุน|เป้าราคา|ลงทุน|แนะนำ|การเมือง|เลือกตั้ง|รัฐบาล|ศาสนา|สงคราม|ประธานาธิบดี|นายก|เหี้ย|สัส|ควย|เย็ด', re.I)


def clean(text, me, by, allowed):
    """เติมตัวเลขจริง และตัดข้อความที่ผิดกติกา · คืน None ถ้าใช้ไม่ได้"""
    if text is None:
        return None
    t = str(text).strip()
    if BAN.search(t):
        return None
    def rep(m):
        k, arg = m.group(1), m.group(2)
        s = by.get((arg or me).upper())
        if not s:
            raise KeyError(arg)
        return pct(s['chg']) if k == 'chg' else '$%.2f' % s['px']
    try:
        t = re.sub(r'\{(chg|px)(?::([A-Za-z.]+))?\}', rep, t)
    except KeyError:
        return None
    if '{' in t or '}' in t:
        return None
    # ตัวเลขที่ AI แต่งเอง (ยกเว้นเสียงหัวเราะ 555 และตัวเลขที่เราเพิ่งเติม)
    bare = re.sub(r'[+-]?\d+\.\d%|\$\d+\.\d\d|5{3,}\+?', '', t)
    if re.search(r'\d', bare):
        return None
    for m in re.findall(r'@([a-z.]+)', t):
        if m.upper() not in allowed:
            return None
    return t


def main():
    if not KEY:
        print('GEMINI_KEY not set: skip'); return
    D = load('data.json'); LOG = load('feedlog.json', {})
    if not D:
        print('no data.json'); return
    R = roles()
    EV, by = events(D, LOG)
    if not EV:
        print('no events today'); return
    mac = D.get('macro', {}).get('num', {})
    ev_txt = '\n\n'.join('เรื่องที่ %d\n%s' % (i, describe(e, R)) for i, e in enumerate(EV))
    prompt = PROMPT.format(spx=pct(mac.get('spx', {}).get('d1', 0)), ndx=pct(mac.get('ndx', {}).get('d1', 0)), gifs='/'.join(GIFS), events=ev_txt)
    res, used = None, None
    for m in models()[:4]:
        for attempt in range(2):
            try:
                res = ask(m, prompt); used = m; break
            except urllib.error.HTTPError as e:
                msg = e.read().decode()[:300]
                print('fail', m, e.code, msg)
                if e.code == 429:
                    time.sleep(30); continue
                break
            except Exception as e:
                print('fail', m, repr(e)[:300]); break
        if res:
            break
    if not res:
        print('AI unavailable: keep old file'); return
    posts, drop, total = [], 0, 0
    for p in res.get('posts', []):
        try:
            e = EV[int(p.get('id'))]
        except Exception:
            continue
        s = e['s']; allowed = {s['t']} | {c['t'] for c in e['c']}
        total += 1
        txt = clean(p.get('text'), s['t'], by, allowed)
        if not txt:
            drop += 1; continue
        reps = []
        for r in p.get('replies', []):
            who = str(r.get('by', '')).lstrip('@').upper()
            total += 1
            if who not in allowed or who == '':
                drop += 1; continue
            g = r.get('gif') if r.get('gif') in GIFS else None
            rt = clean(r.get('text') or '', who, by, allowed)
            if rt is None or (not rt and not g):
                drop += 1; continue
            to = str(r.get('to') or '').lstrip('@').upper()
            reps.append({'t': who, 'text': rt, 'to': to if to in allowed else None, 'gif': g})
        posts.append({'t': s['t'], 'kind': e['kind'], 'sec': e.get('sec'), 'chg': s['chg'], 'text': txt, 'replies': reps})
    print('model %s · posts %d · dropped %d/%d lines' % (used, len(posts), drop, total))
    if len(posts) < 3:
        print('too few usable posts: keep old file'); return
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'date': D.get('updated_at', '')[:10], 'model': used, 'posts': posts}, f, ensure_ascii=False, separators=(',', ':'))
    # พิมพ์ตัวอย่างลง log ให้คนอ่าน
    for p in posts:
        print('\n■ @%s: %s' % (p['t'].lower(), p['text']))
        for r in p['replies']:
            print('   └ @%s%s: %s%s' % (r['t'].lower(), (' → @' + r['to'].lower()) if r['to'] else '', r['text'], ' [GIF:%s]' % r['gif'] if r['gif'] else ''))


if __name__ == '__main__':
    main()
