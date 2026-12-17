"""Find when key phrases are spoken in a lesson recording.

No speech recognition is available, so we align SENTENCES to the real pauses
in the audio: dynamic programming picks, in order, the pause that ends each
sentence so that every sentence's length matches its number of syllables
(longer pauses preferred). A phrase inside a sentence is then placed by its
syllable position within that sentence.

usage: python3 scene_cues.py <path> <day> <anchors.json> <out.json>
anchors.json: {"en": {"key": "phrase" | "phrase#n" (n-th time it appears)}, "fr": {...}}
"""
import json, re, subprocess, sys

def pauses(mp3):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', mp3, '-af', 'silencedetect=noise=-35dB:d=0.12', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
    m = re.search(r'Duration: (\d+):(\d+):([0-9.]+)', out)
    dur = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    if len(en) < len(st): en.append(dur)
    return list(zip(st, en)), dur

def weight(s):
    return len(re.findall(r'[aeiouyàâéèêëîïôûùüœ]+', s.lower())) + 0.15 * len(re.findall(r'\d', s))

def sentences(text):
    # split after . ! ? (and closing quotes) followed by a space and a capital / quote
    parts = re.split(r'(?<=[.!?»"”])\s+(?=[«"“A-ZÀ-ÖØ-Þ])', text)
    out, pos = [], 0
    for p in parts:
        i = text.index(p, pos)
        out.append((i, p))
        pos = i + len(p)
    return out

def align(text, mp3):
    ps, dur = pauses(mp3)
    start = ps[0][1] if ps and ps[0][0] < 0.05 else 0.0
    end = ps[-1][0] if ps and ps[-1][1] > dur - 0.2 else dur
    inner = [(a, b) for a, b in ps if a > start + 0.2 and b < end - 0.2]
    sents = sentences(text)
    w = [weight(s) for _, s in sents]
    N, M = len(sents), len(inner)
    speak = (end - start) - sum(b - a for a, b in inner) * 0.5
    rate = speak / sum(w)  # seconds per syllable (rough)
    INF = float('inf')
    # dp[i][j]: best cost with sentence i ending at pause j (j=-1 means start)
    dp = [[INF] * M for _ in range(N)]
    back = [[-1] * M for _ in range(N)]
    def cost(t0, t1, wi, plen):
        exp = wi * rate
        return ((t1 - t0) - exp) ** 2 / max(exp, 0.5) - 1.2 * min(plen, 0.8)
    for j in range(M):
        dp[0][j] = cost(start, inner[j][0], w[0], inner[j][1] - inner[j][0])
    for i in range(1, N - 1):
        for j in range(i, M):
            best, bk = INF, -1
            for k in range(i - 1, j):
                if dp[i - 1][k] == INF: continue
                v = dp[i - 1][k] + cost(inner[k][1], inner[j][0], w[i], inner[j][1] - inner[j][0])
                if v < best: best, bk = v, k
            dp[i][j], back[i][j] = best, bk
    # last sentence runs to the end
    best, bj = INF, -1
    for j in range(M):
        if dp[N - 2][j] == INF: continue
        v = dp[N - 2][j] + cost(inner[j][1], end, w[N - 1], 0)
        if v < best: best, bj = v, j
    ends = [bj]
    for i in range(N - 2, 0, -1):
        ends.append(back[i][ends[-1]])
    ends = ends[::-1]
    spans = []
    t0 = start
    for i in range(N):
        t1 = inner[ends[i]][0] if i < N - 1 else end
        spans.append((t0, t1))
        if i < N - 1: t0 = inner[ends[i]][1]
    return sents, spans, round(dur, 2)

def cues(text, mp3, anchors):
    sents, spans, dur = align(text, mp3)
    out = {}
    for key, phrase in anchors.items():
        nth = 0
        m = re.match(r'(.*)#(\d+)$', phrase)
        if m: phrase, nth = m.group(1), int(m.group(2))
        idx = -1
        for _ in range(nth + 1):
            idx = text.find(phrase, idx + 1)
            if idx < 0: raise SystemExit(f'anchor not found: {phrase}')
        si = max(i for i, (p, _) in enumerate(sents) if p <= idx)
        p0, s = sents[si]
        a, b = spans[si]
        frac = weight(s[: idx - p0]) / max(weight(s), 1)
        out[key.lstrip('~')] = round(a + frac * (b - a), 2)
    return out, dur, [(round(a, 2), round(b, 2), s[:40]) for (a, b), (_, s) in zip(spans, sents)]

if __name__ == '__main__':
    path, day, anchors_file, out_file = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
    res = {}
    for lang, anchors in json.load(open(anchors_file)).items():
        lesson = [d for d in json.load(open(f'lib/lead/content/p{path}.{lang}.json')) if d['day'] == day][0]
        # the recording reads the insight, then the example story, then the closing
        text = ' '.join(lesson['insight'] + [x for x in (lesson.get('example'), lesson.get('closing')) if x])
        mp3 = f'public/lead/audio/E2L_P{path}_D{day}_{lang.upper()}.mp3'
        c, dur, spans = cues(text, mp3, anchors)
        res[lang] = {'duration': dur, 'cues': c}
        print(lang, dur)
        for sp in spans: print('  ', sp)
    json.dump(res, open(out_file, 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(res, ensure_ascii=False))
