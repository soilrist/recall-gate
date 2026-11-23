// 평가 실행기. 봉인(채점 기준·평가용 셋의 해시)이 다르면 아무것도 하지 않고 멈춘다.
// 사용: node eval/run.mjs --set dev|test [--root <eval 폴더 사본>]
import { fileURLToPath } from 'node:url';
import { checkSeal } from './seal.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const root = opt('--root', fileURLToPath(new URL('.', import.meta.url)));
const set = opt('--set', 'dev');

const seal = checkSeal(root);
if (!seal.ok) {
  console.error(`SEAL MISMATCH: ${seal.bad.join(', ')}`);
  process.exit(1);
}
console.log(`SEAL OK (${set})`);
// 실제 채점은 M2-05 에서 이어 붙인다.
