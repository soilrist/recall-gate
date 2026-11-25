// 공개 전 점검: 비밀·개인정보 패턴 0줄(허용 목록 외) + 사이트 바깥 링크 응답 코드 표.
import { execSync } from 'node:child_process';
const PAT = 'sk-[A-Za-z0-9]{20}|@gmail|@naver|010-[0-9]{4}';
// 허용: 로드맵 자기 인용, 남의 번들 주석(고치지 않는 런타임 사본)
// eval/ 의 Garmin 모델번호 010-02064 는 전화번호가 아님
const ALLOW = [/^eval\/(build_items\.mjs|items\.test2\.json):\d+:.*010-02064/, /^docs\/(ROADMAP|STATUS)\.md:/, /^scripts\/check_public\.mjs:/, /^site\/runtime\/generated\/agent-runner\.bundle\.js:\d+:\* @author /];
let out = '';
try { out = execSync(`git grep -nE "${PAT}"`, { encoding: 'utf8' }); } catch (e) { out = e.stdout || ''; }
const bad = out.split('\n').filter(l => l && !ALLOW.some(r => r.test(l)));
console.log(`SECRET HITS ${bad.length}`); bad.forEach(l => console.log('  ' + l.slice(0, 160)));
const urls = [...new Set(execSync(`git grep -ohE 'https?://[A-Za-z0-9./_?=&%#:~-]+' -- site ':!site/runtime' 제출본`, { encoding: 'utf8' }).split('\n').filter(Boolean))];
// 사람이 누르는 링크가 아니라 API 주소(GET 404 가 정상)
const API = [/^https:\/\/api\.openai\.com\/v1$/, /\/deadline_desk$/];
let dead = 0;
for (const u of urls) {
  let c; try { c = (await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) })).status; } catch { c = 'ERR'; }
  const api = API.some(r => r.test(u));
  if (c !== 200 && !api) dead++;
  console.log(`LINK ${c}${api ? ' (API 주소)' : ''} ${u.slice(0, 120)}`);
}
console.log(`DEAD LINKS ${dead}`);
process.exit(bad.length || dead ? 1 : 0);
