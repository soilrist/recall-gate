// 영상 대본 검사: 초 합계 ≤ 110, 영어 낱말 수(Say 줄) ≤ 260
import { readFileSync } from 'node:fs';
const t = readFileSync(new URL('../제출본/video-script.md', import.meta.url), 'utf8');
let secs = 0, words = 0, scenes = 0;
for (const l of t.split('\n')) {
  const m = l.match(/^## Scene \d+ \((\d+)s\)/);
  if (m) { secs += +m[1]; scenes++; }
  const s = l.match(/^- Say: (.*)$/);
  if (s) words += s[1].split(/\s+/).filter(Boolean).length;
}
console.log(`scenes ${scenes} secs ${secs} words ${words}`);
const ok = scenes >= 5 && secs <= 110 && words <= 260;
console.log(ok ? 'VIDEO SCRIPT OK' : 'VIDEO SCRIPT FAIL');
process.exit(ok ? 0 : 1);
