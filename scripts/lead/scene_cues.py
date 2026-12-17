"""Estimate when key phrases are spoken in a lesson recording.

No speech recognition: we spread the lesson text over the speaking time
(by syllable-like weight), then snap sentence starts to the nearest real
pause in the audio. Good to about a quarter of a second for our pacing.

usage: python3 scene_cues.py <path> <day> <anchors.json> <out.json>
anchors.json: {"lang": {"key": "phrase", "~key": "word (no snap)"}}
"""
import json, re, subprocess, sys

def pauses(mp3):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', mp3, '-af', 'silencedetect=noise=-35dB:d=0.25', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
    dur = float(re.search(r'Duration: (\d+):(\d+):([0-9.]+)', out).group(3)) + 60 * int(re.search(r'Duration: (\d+):(\d+)', out).group(2))
    return list(zip(st, en)), dur

def weight(s):
    # vowel groups ≈ syllables; punctuation adds a little time
    return len(re.findall(r'[aeiouyàâéèêëîïôûùüœ]+', s.lower())) + 0.6 * len(re.findall(r'[.,;:!?»]', s))

def cues(text, mp3, anchors):
    ps, dur = pauses(mp3)
    start = ps[0][1] if ps and ps[0][0] < 0.05 else 0.0
    end = ps[-1][0] if ps and ps[-1][1] > dur - 0.3 else dur
    total = weight(text)
    out = {}
    last = start
    for key, phrase in anchors.items():
        snap = not key.startswith('~')
        k = key.lstrip('~')
        nth = 0
        m = re.match(r'(.*)#(\d+)$', phrase)
        if m: phrase, nth = m.group(1), int(m.group(2))
        idx = -1
        for _ in range(nth + 1):
            idx = text.find(phrase, idx + 1)
        if idx < 0:
            raise SystemExit(f'anchor not found: {phrase}')
        est = start + weight(text[:idx]) / total * (end - start)
        t = est
        if snap:
            best = None
            for a, b in ps:
                d = abs(b - est)
                if d <= 2.2:
                    score = d - 0.8 * min(b - a, 0.7)
                    if best is None or score < best[0]: best = (score, b)
            if best: t = best[1]
            # two phrases can't start at the same pause: fall back to the estimate
            if t <= last + 0.4: t = max(est, last + 0.6)
            last = t
        out[k] = round(t, 2)
    return out, round(dur, 2)

if __name__ == '__main__':
    # python3 scene_cues.py <path> <day> <anchors.json> <out.json>  (all languages in the anchors file)
    path, day, anchors_file, out_file = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
    res = {}
    for lang, anchors in json.load(open(anchors_file)).items():
        lesson = [d for d in json.load(open(f'lib/lead/content/p{path}.{lang}.json')) if d['day'] == day][0]
        text = ' '.join(lesson['insight'])
        mp3 = f'public/lead/audio/E2L_P{path}_D{day}_{lang.upper()}.mp3'
        c, dur = cues(text, mp3, anchors)
        res[lang] = {'duration': dur, 'cues': c}
    json.dump(res, open(out_file, 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(res, ensure_ascii=False))
