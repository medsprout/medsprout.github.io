#!/usr/bin/env python3
"""src/*.txt -> data/*.js, with checks. Run: python3 tools/build.py
One best answer questions only: there is no matching type on this site."""
import json, re, sys, pathlib, hashlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'src', ROOT / 'data'
art = ''.join(f.read_text('utf8') for f in sorted((ROOT / 'js').glob('art*.js')))
FIGS = set(re.findall(r'^([a-z]\w*):\{t:', art, re.M))
TOOLS = {'gcs'}
MARKS = ('off', 'see', 'heads', 'und', 'past')
ORDER = 'ym'  # psychology first, then medicine
bad, warn = [], []
err = lambda w, m: bad.append(f'{w}: {m}')
AR = '\u0621-\u064A'

def text_ok(w, s):
    if s.count('==') % 2: err(w, 'odd == in: ' + s[:90])
    z = re.sub(r'(^|[\s(،=:])[وفبكل](?=[A-Za-z])', r'\1', s)  # one-letter prefixes may touch; the page adds a thin gap
    if re.search(f'[{AR}][A-Za-z]|[A-Za-z][{AR}]', z): err(w, 'Arabic and English letters touch: ' + s[:90])
    if re.search(r'الـ(?=\S)', s) and not re.search(r'الـ(==|\()', s): err(w, 'الـ without a space: ' + s[:90])
    if '  ' in s: err(w, 'double space: ' + s[:90])
    if re.search(r'\d : \d', s): err(w, 'a ratio with spaces turns round in Arabic text: ' + s[:90])

def slides(s):
    out = set()
    for x in re.split(r'[,+]\s*', s.strip()):
        a, _, b = x.partition('-')
        out |= set(range(int(a), int(b or a) + 1))
    return out

def stem(w, s):
    k = re.findall(r'\{(.+?)\}', s)
    q = re.sub(r'[{}]', '', s).strip()
    text_ok(w, q)
    if re.search(f'[{AR}]', q): err(w, 'Arabic in stem')
    return q, k

HEAD = re.compile(r'^Q ([CMDX])([123]) ([\d, -]+?) ~ (.+)$')
def parse(path):
    lec, part, cur = None, None, None
    for n, raw in enumerate(path.read_text('utf8').split('\n'), 1):
        w, s = f'{path.name}:{n}', raw.rstrip()
        if not s: continue
        t, _, r = s.partition(' ')
        if t == '@':
            a = [x.strip() for x in r.split('|')]
            if a[0] != path.stem: err(w, 'id differs from the file name')
            lec = dict(id=a[0], title=a[1], ar=a[2], sec=a[3], intro='', parts=[])
        elif t == '$':  # what the lecturer marked: a kind and its slides
            a = [x.strip() for x in r.split(' ; ')]
            if len(a) != 2 or a[0] not in MARKS: err(w, 'bad mark'); continue
            slides(a[1]); lec.setdefault('dr', []).append(a)
        elif t == '%off':  # deleted by the lecturer: closed on the page, never in a question, a card or a fact
            a = [x.strip() for x in r.split('|')]; text_ok(w, a[1]); back = part['body']; box = dict(off=a[0], t=a[1], b=[])
            if not slides(a[0]) <= slides(part['sl']): err(w, 'deleted slide outside the part')
            back.append(box); part['body'] = box['b']
        elif t == '%end': part['body'] = back
        elif t == '%dr':
            if r not in MARKS: err(w, 'bad mark')
            part['body'].append(dict(dr=r))
        elif t == '>': lec['intro'] = r; text_ok(w, r)
        elif t == '#':
            a = [x.strip() for x in r.split('|')]
            part = dict(id=a[0], title=a[1], sl=a[2].replace(' ', ''), body=[], quiz=[], cards=[]); lec['parts'].append(part); cur = None
            if a[0] != f'p{len(lec["parts"])}': err(w, 'part id out of order')
            text_ok(w, a[1])
        elif t == '~':  # short English facts for the capsule at the top of the home page
            m = re.search(r' \{([\d, -]+)\}$', r)
            if not m or not slides(m[1]) <= slides(part['sl']): err(w, 'fact without a slide of its own part')
            f = re.sub(r' \{[^}]*\}$', '', r); part.setdefault('facts', []).append(f); text_ok(w, f)
            if re.search(f'[{AR}]', f) or len(f.replace('==', '')) > 58: err(w, f'a fact is English and at most 58 letters ({len(f.replace("==", ""))})')
        elif t == 'Q':
            m = HEAD.match(s)
            if not m: err(w, 'bad question line'); continue
            q, k = stem(w, m[4]); cur = dict(q=q, k=k, o=[], a=None, w=[], e='', t=m[1], v=int(m[2]), s=m[3].replace(',', ', ').replace('  ', ' '), at=w); part['quiz'].append(cur)
        elif t in ('+', '-') and cur is not None:
            o, sep, y = r.partition(' // ')
            if t == '+':
                if cur['a'] is not None: err(w, 'second correct option')
                cur['a'] = len(cur['o'])
                if sep: err(w, 'reason on the correct option')
            elif not sep: err(w, 'wrong option without a reason')
            if re.search(f'[{AR}]', o): err(w, 'Arabic in an option')
            text_ok(w, y); cur['o'].append(o.strip()); cur['w'].append(y.strip())
        elif t == '=' and cur is not None: cur['e'] = r; text_ok(w, r); cur = None
        elif t == 'N':
            a = [x.strip() for x in r.split(' ; ')]
            if len(a) != 3: err(w, 'N needs 3 fields'); continue
            text_ok(w, a[0]); part['cards'].append([a[0], a[1], a[2]])
            if not slides(a[2]) <= slides(part['sl']): err(w, f'card slide {a[2]} outside part {part["sl"]}')
        elif t == '|':
            cells = [c.strip() for c in s[1:].split('|')]
            for c in cells: text_ok(w, c)
            b = part['body']
            if b and isinstance(b[-1], list): b[-1].append(cells)
            else: b.append([cells])
        elif t == '^':
            a = [x.strip() for x in r.split(' ; ')]
            if len(a) != 4 or a[2] not in ('ok', 'bad', 'warn', 'n'): err(w, 'bad comparison card'); continue
            for c in a: text_ok(w, c)
            b = part['body']
            if b and isinstance(b[-1], dict) and 'cmp' in b[-1]: b[-1]['cmp'].append(a)
            else: b.append(dict(cmp=[a]))
        elif t.startswith('%'):
            kind, name = t[1:], r.strip()
            if name not in (FIGS if kind == 'fig' else TOOLS): err(w, 'unknown ' + s)
            part['body'].append({kind: name})
        elif t in ('##', '-', '!', '?', '=>', '*'):  # * = a remark: the slides disagree, or practice has changed
            text_ok(w, r)
            if t == '##':
                m = re.search(r'\{([\d, -]+)\}$', r)
                if not m: err(w, 'heading without slide numbers')
                elif not slides(m[1]) <= slides(part['sl']): err(w, f'heading slides {m[1]} outside part {part["sl"]}')
            part['body'].append(s)
        elif re.match(f'[{AR}A-Z0-9=]', s): text_ok(w, s); part['body'].append(s)
        else: err(w, 'unknown line: ' + s[:60])
    return lec

only = [a for a in sys.argv[1:] if re.fullmatch(r'[my]\d\d', a)]  # python3 tools/build.py y01 y02 = check these files only, write nothing
lecs = [parse(p) for p in sorted(SRC.glob('[my][0-9][0-9].txt'), key=lambda p: (ORDER.index(p.stem[0]), p.stem)) if not only or p.stem in only]
seen, longest, total, kinds, lv = {}, 0, 0, {}, {}
plain = lambda x: re.sub(r'==|[{}]', '', x)
for l in lecs:
    gone = set().union(*[slides(s) for k, s in l.get('dr', []) if k == 'off'])
    if gone:
        for p in l['parts']:
            for x in [q['s'] for q in p['quiz']] + [c[2] for c in p['cards']] + [m for h in p['body'] if isinstance(h, str) and h.startswith('## ') for m in re.findall(r'\{([\d, -]+)\}$', h)]:
                if slides(x) & gone: err(l['id'] + ' ' + p['id'], 'uses a deleted slide: ' + x)
for l in lecs:
    for p in l['parts']:
        here = l['id'] + ' ' + p['id']
        if not p.get('facts'): err(here, 'no fact')
        if len(p['quiz']) < 5: err(here, f'only {len(p["quiz"])} questions')
        if not p['cards']: err(here, 'no card')
        if not any(isinstance(b, str) and b.startswith('=> ') for b in p['body']): err(here, 'no takeaway')
        for t in [b for b in p['body'] if isinstance(b, list)]:
            if len({len(r) for r in t}) != 1: err(here, 'table rows differ in length: ' + str(t[0]))
        for q in p['quiz']:
            w = q.pop('at')
            if len(q['o']) != 5: err(w, f'{len(q["o"])} options')
            if q['a'] is None: err(w, 'no correct option'); continue
            if not q['e']: err(w, 'no explanation')
            if len({o.lower() for o in q['o']}) != len(q['o']): err(w, 'repeated option')
            if q['q'].lower() in seen: err(w, 'same stem as ' + seen[q['q'].lower()])
            seen[q['q'].lower()] = w
            if (q['t'] == 'X') != bool(re.search(r'EXCEPT|is FALSE|NOT TRUE', q['q'])): err(w, 'X type and wording differ')
            if q['q'][-1] not in '?:.': err(w, 'stem ends with ' + q['q'][-1])
            L = [len(o) for o in q['o']]; total += 1; long = L[q['a']] == max(L) and L.count(max(L)) == 1; longest += long
            if long and L[q['a']] > 1.45 * sorted(L)[-2] and L[q['a']] > 24: warn.append(f'{w}: correct option stands out by length: {q["o"][q["a"]]} / next {sorted(L)[-2]}')
            if q['t'] == 'C' and not q['k']: err(w, 'case without clue words')
            if not slides(q['s']) <= slides(p['sl']): err(w, f'slide {q["s"]} outside part {p["sl"]}')
            kinds[q['t']] = kinds.get(q['t'], 0) + 1; lv[q['v']] = lv.get(q['v'], 0) + 1
# every question has its own list of options: two questions may share three of them at most
lists = [(f"{l['id']} {p['id']} {q['q'][:40]}", {o.lower() for o in q['o']}) for l in lecs for p in l['parts'] for q in p['quiz']]
for i, (a, x) in enumerate(lists):
    for c, y in lists[:i]:
        if len(x & y) > 3: err(a, 'nearly the same options as ' + c)
nq = sum(len(p['quiz']) for l in lecs for p in l['parts'])
print(f'{len(lecs)} lectures, {sum(len(l["parts"]) for l in lecs)} parts, {nq} questions, {sum(len(p["cards"]) for l in lecs for p in l["parts"])} cards, {sum(len(p.get("facts", [])) for l in lecs for p in l["parts"])} facts')
print('types', kinds, 'levels', dict(sorted(lv.items())), f'correct is the single longest option: {longest}/{total} = {100*longest//max(1, total)}%')
for x in warn: print('  note', x)
if bad:
    print(len(bad), 'errors'); [print('  ', x) for x in bad]; sys.exit(1)
if only: print('checked', *only); sys.exit(0)
OUT.mkdir(exist_ok=True)
for f in OUT.glob('*.js'): f.unlink()
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
for l in lecs: (OUT / (l['id'] + '.js')).write_text('LECS.push(' + js(l) + ');\n', 'utf8')
print('written', sum(f.stat().st_size for f in OUT.glob('*.js')) // 1024, 'KB')
# light-dark() needs iPadOS 17.5, and many students have an older iPad: src/app.css uses it, css/app.css gets plain variables for the two themes
css, pairs = (SRC / 'app.css').read_text('utf8'), {}
css = re.sub(r'light-dark\(([^(),]+),([^(),]+)\)', lambda m: f'var(--c{pairs.setdefault((m[1], m[2]), len(pairs))})', css)
if 'light-dark' in css: sys.exit('light-dark() with a value the build cannot read')
val = lambda i: ';'.join(f'--c{n}:{k[i]}' for k, n in pairs.items())
(ROOT / 'css' / 'app.css').write_text('/* made by tools/build.py from src/app.css: change that file */\n' + f':root{{{val(0)}}}\n@media(prefers-color-scheme:dark){{:root:not([data-theme=light]){{{val(1)}}}}}\n:root[data-theme=dark]{{{val(1)}}}\n' + css, 'utf8')
# the scripts share one scope: a name declared in two files stops the whole page
import shutil, subprocess
if shutil.which('node'):
    names = re.findall(r'src="(js/[\w.-]+)', (ROOT / 'index.html').read_text('utf8'))
    both = subprocess.run(['node', '--check', '-'], input='\n;'.join((ROOT / f).read_text('utf8') for f in names), text=True, capture_output=True)
    if both.returncode: sys.exit('the scripts do not run together:\n' + both.stderr[:400])
# each css/js address carries a mark of its content, so a phone never keeps an old copy after an update
page = ROOT / 'index.html'
if page.exists():
    h = page.read_text('utf8')
    h = re.sub(r'<!--data-->.*?<!--/data-->', lambda m: '<!--data-->' + ''.join(f'<script defer src="data/{l["id"]}.js"></script>' for l in lecs) + '<!--/data-->', h, flags=re.S)
    mark = lambda m: f'{m[1]}?v={hashlib.sha256((ROOT / m[1]).read_bytes()).hexdigest()[:8]}"'
    page.write_text(re.sub(r'((?:css|js|data)/[\w.-]+\.(?:css|js))(?:\?v=\w+)?"', mark, h), 'utf8')
# the offline copy: every file with its mark, and one version for all of them
h = page.read_text('utf8')
files = re.findall(r'"((?:css|js|data)/[^"]+\?v=\w+)"', h) + ['manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png'] + sorted(f'fonts/{f.name}' for f in (ROOT / 'fonts').glob('*.woff2'))
ver = hashlib.sha256(h.encode() + b''.join((ROOT / f.split('?')[0]).read_bytes() for f in files)).hexdigest()[:10]
sw = ROOT / 'sw.js'
sw.write_text(re.sub(r'const VER="\w*",FILES=\[.*?\];', lambda m: f'const VER="{ver}",FILES={js(files)};', sw.read_text('utf8')), 'utf8')
