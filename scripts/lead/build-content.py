#!/usr/bin/env python3
"""Build the Equip2Lead App lesson content.

Two steps, both re-runnable:

1. content/lead/raw/*.json  -> content/lead/source/*.md
   The raw files are exports of the Path 1-3 docs (one per path and language).
   Skip this step by passing --md-only once the markdown is edited by hand.

2. content/lead/source/*.md -> lib/lead/content/*.json
   The markdown is the editable source of truth for the app.

Usage: python3 scripts/lead/build-content.py [--md-only]
"""
import glob
import json
import os
import re
import sys
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'content', 'lead', 'raw')
SRC = os.path.join(ROOT, 'content', 'lead', 'source')
OUT = os.path.join(ROOT, 'lib', 'lead', 'content')


# ---------------------------------------------------------------- step 1: raw -> markdown

def inline_md(el):
    """Markdown for one paragraph element: its <text> runs, with bold/italic."""
    parts = []
    for t in el.iter('text'):
        txt = ''.join(t.itertext())
        if not txt:
            continue
        bold = t.find('bold') is not None
        italic = t.find('italic') is not None
        if bold and italic:
            txt = f'***{txt}***'
        elif bold:
            txt = f'**{txt}**'
        elif italic:
            txt = f'*{txt}*'
        parts.append(txt)
    s = ''.join(parts)
    # adjacent runs of the same style: **a****b** -> **ab**
    s = s.replace('****', '').replace('**  **', ' ')
    return s


def raw_to_md(path):
    t = json.load(open(path))[0]['text']
    d, _ = json.JSONDecoder().raw_decode(t)
    root = ET.fromstring(d['data']['xml'])
    lines = []
    for el in root:
        if el.tag == 'paragraph':
            h = el.get('heading')
            text = inline_md(el)
            if h:
                lines.append('#' * int(h) + ' ' + re.sub(r'\*+', '', text))
            else:
                lines.append(text)
            lines.append('')
        elif el.tag == 'list':
            ordered = el.get('kind') == 'ordered'
            for i, li in enumerate(el.findall('listItem'), 1):
                p = li.find('paragraph')
                lines.append(f'{i}. ' if ordered else '- ')
                lines[-1] += inline_md(p)
            lines.append('')
    return '\n'.join(lines).strip() + '\n'


# ---------------------------------------------------------------- step 2: markdown -> json

LABELS = {
    'example': ('Example.', 'Exemple.', 'Ejemplo.'),
    'closing': ('Closing.', 'Conclusion.', 'Cierre.'),
}
TF = ('true or false', 'vrai ou faux', 'verdadero o falso')
TRUE_WORDS = ('true', 'vrai', 'verdadero')
FILL = ('fill in', 'complétez', 'complete')
ORDER = ('put in order', 'remettez dans', 'ordene')
CHOOSE = ('choose', 'choisissez', 'elija', 'multiple choice', 'choix multiple', 'opción múltiple')


def strip_md(s):
    return re.sub(r'\*+', '', s).strip()


def split_label(line):
    """'**Example.** rest' -> ('Example.', 'rest')"""
    m = re.match(r'^\*\*(.+?)\*\*\s*(.*)$', line)
    return (m.group(1).strip(), m.group(2).strip()) if m else (None, line)


def parse_option(item):
    """'**B. ✓** text → *feedback*' -> dict"""
    label, rest = split_label(item)
    correct = '✓' in (label or '')
    key = re.sub(r'[^A-Z]', '', label or '')[:1]
    text, _, fb = rest.partition('→')
    return {'key': key, 'text': strip_md(text), 'feedback': strip_md(fb), 'correct': correct}


def parse_quiz(item):
    m = re.match(r'^\*([^*]+?)\*\s*(.*)$', item)
    if not m:
        return {'type': 'note', 'text': strip_md(item)}
    kind, body = m.group(1).strip().rstrip(':').strip(), m.group(2).strip()
    k = kind.lower()
    if any(w in k for w in TF):
        stmt, _, ans = body.partition('→')
        ans_m = re.match(r'^\s*\*\*(.+?)\*\*\s*(.*)$', ans.strip())
        word = (ans_m.group(1) if ans_m else ans).strip().rstrip('.').lower()
        return {'type': 'truefalse', 'prompt': kind, 'statement': strip_md(stmt),
                'answer': word in TRUE_WORDS,
                'explain': strip_md(ans_m.group(2)) if ans_m else ''}
    if any(w in k for w in FILL):
        stmt, _, ans = body.partition('→')
        return {'type': 'fill', 'prompt': kind,
                'statement': strip_md(stmt).replace('\\_', '_'),
                'answer': strip_md(ans)}
    if any(w in k for w in ORDER):
        steps = [strip_md(s) for s in body.split('→') if strip_md(s)]
        return {'type': 'order', 'prompt': kind, 'steps': steps}
    if any(w in k for w in CHOOSE) or re.search(r'\b[A-Ca-c]\)', body):
        # forms: "Question? A) x B) y ✓ C) z"  or  "Question… a) x · b) y · c) z → **b**"
        q, _, ans = body.partition('→')
        parts = re.split(r'\s*\b([A-Ca-c])\)\s*', q)
        question = strip_md(parts[0])
        opts = []
        for i in range(1, len(parts) - 1, 2):
            txt = parts[i + 1].strip().strip('·').strip()
            opts.append({'key': parts[i].upper(), 'text': strip_md(txt.replace('✓', '')),
                         'correct': '✓' in txt})
        a = strip_md(ans).lower()[:1]
        if a:
            for o in opts:
                o['correct'] = o['key'].lower() == a
        return {'type': 'choice', 'prompt': kind, 'question': question, 'options': opts}
    # match / sort: "A → x · B → y"
    pairs = []
    for chunk in body.split('·'):
        left, sep, right = chunk.partition('→')
        if sep:
            pairs.append([strip_md(left), strip_md(right)])
    if pairs:
        return {'type': 'match', 'prompt': kind, 'pairs': pairs}
    return {'type': 'note', 'prompt': kind, 'text': strip_md(body)}


def md_to_days(md):
    days, day, section, scen = [], None, None, None
    for line in md.splitlines():
        line = line.rstrip()
        if not line:
            continue
        if line.startswith('# '):
            continue
        m = re.match(r'^## \S+ (\d+) · (.+)$', line)
        if m:
            day = {'day': int(m.group(1)), 'title': m.group(2).strip(), 'insight': [],
                   'example': '', 'closing': '', 'scenarios': [], 'quiz': [], 'action': '',
                   'reflection': '', 'proverb': '', 'badge': []}
            days.append(day)
            section = None
            continue
        if day is None:
            continue
        sm = re.match(r'^\*\*(\d+b?) · (.+)\*\*$', line)
        if sm:
            num = sm.group(1)
            section = {'1': 'insight', '2': 'scenario', '2b': 'scenario', '3': 'quiz',
                       '4': 'action', '5': 'reflection', '6': 'proverb'}.get(num, 'other')
            if section == 'scenario':
                scen = {'title': strip_md(sm.group(2)) if num == '2b' else '', 'prompt': '', 'options': []}
                day['scenarios'].append(scen)
            continue
        if re.match(r'^\*\*[^*]+\*\*$', line) and section == 'proverb':
            section = 'badge'  # the badge-moment block after Day 7/14/21
            continue
        if section == 'insight':
            label, rest = split_label(line)
            if label in LABELS['example']:
                day['example'] = rest
            elif label in LABELS['closing']:
                day['closing'] = rest
            else:
                day['insight'].append(line)
        elif section == 'scenario':
            if line.startswith('- '):
                scen['options'].append(parse_option(line[2:]))
            else:
                scen['prompt'] = strip_md(line)
        elif section == 'quiz':
            qm = re.match(r'^\d+\.\s+(.*)$', line)
            if qm:
                day['quiz'].append(parse_quiz(qm.group(1)))
        elif section in ('action', 'reflection', 'proverb'):
            day[section] = (day[section] + ' ' + strip_md(line)).strip()
        elif section == 'badge':
            day['badge'].append(strip_md(line.lstrip('- ')))
    return days


def main():
    os.makedirs(SRC, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    if '--md-only' not in sys.argv:
        for f in sorted(glob.glob(os.path.join(RAW, '*.json'))):
            name = os.path.basename(f)[:-5]
            with open(os.path.join(SRC, name + '.md'), 'w') as fh:
                fh.write(raw_to_md(f))
    problems = []
    for f in sorted(glob.glob(os.path.join(SRC, '*.md'))):
        name = os.path.basename(f)[:-3]
        days = md_to_days(open(f).read())
        for d in days:
            for field in ('closing', 'action', 'reflection', 'proverb'):
                if not d[field]:
                    problems.append(f'{name} day {d["day"]}: missing {field}')
            if len(d['quiz']) != 3 or any(q['type'] == 'note' for q in d['quiz']):
                problems.append(f'{name} day {d["day"]}: quiz {[q["type"] for q in d["quiz"]]}')
            for s in d['scenarios']:
                if sum(o['correct'] for o in s['options']) != 1:
                    problems.append(f'{name} day {d["day"]}: scenario needs exactly one correct option')
            for q in d['quiz']:
                if q['type'] == 'choice' and sum(o['correct'] for o in q['options']) != 1:
                    problems.append(f'{name} day {d["day"]}: choice question has no single answer')
        with open(os.path.join(OUT, name + '.json'), 'w') as fh:
            json.dump(days, fh, ensure_ascii=False, indent=1)
        print(f'{name}: {len(days)} days')
    for p in problems:
        print('CHECK', p)


if __name__ == '__main__':
    main()
