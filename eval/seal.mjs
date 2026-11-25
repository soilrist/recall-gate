// 봉인 확인: eval/SEAL.txt(shasum -a 256 출력)의 해시와 실제 파일이 같은지 본다.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, join } from 'node:path';

// root 폴더(기본: 이 파일이 있는 eval/) 안의 봉인 파일(기본 SEAL.txt, v2 셋은 SEAL2.txt)을 읽어 어긋난 파일 이름 목록을 돌려준다.
export function checkSeal(root, sealFile = 'SEAL.txt') {
  const sealPath = join(root, sealFile);
  if (!existsSync(sealPath)) return { ok: false, bad: [`${sealFile} 없음`] };
  const bad = [];
  let n = 0;
  for (const line of readFileSync(sealPath, 'utf8').split('\n')) {
    const m = line.match(/^([0-9a-f]{64})\s+\*?(.+)$/);
    if (!m) continue;
    n++;
    const file = join(root, basename(m[2].trim()));
    const got = existsSync(file) ? createHash('sha256').update(readFileSync(file)).digest('hex') : null;
    if (got !== m[1]) bad.push(basename(m[2].trim()));
  }
  if (n === 0) bad.push(`${sealFile} 에 해시 줄 없음`);
  return { ok: bad.length === 0, bad };
}
