// Builds public/lead/zuri-lessons.json (the lesson text Zuri may answer from) from lib/lead/content.
// Runs before every build so Zuri always knows the current lessons.
import { readFileSync, writeFileSync } from 'node:fs';
const out = {};
for (const lang of ['en', 'fr', 'es']) {
  out[lang] = [];
  for (const p of ['p1', 'p2', 'p3']) {
    for (const d of JSON.parse(readFileSync(`lib/lead/content/${p}.${lang}.json`, 'utf8'))) {
      const parts = [`DAY ${d.day}: ${d.title}`, ...(d.insight ?? [])];
      for (const k of ['example', 'closing']) if (d[k]) parts.push(d[k]);
      for (const q of d.quiz ?? []) if (q.explain) parts.push('Note: ' + q.explain);
      if (d.action) parts.push('Action: ' + d.action);
      if (d.proverb) parts.push('Proverb: ' + d.proverb);
      out[lang].push({ day: d.day, text: parts.join('\n') });
    }
  }
}
writeFileSync('public/lead/zuri-lessons.json', JSON.stringify(out));
console.log('zuri-lessons.json written');
