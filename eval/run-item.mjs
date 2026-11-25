// 항목 하나를 판정한다. sourceDown:true 항목은 조회가 실패한 것처럼 흉내 낸다(실제 CPSC 를 부르지 않음).
import { checkRecall } from '../site/recall-core.js';

// v1(dev·test)은 SEAL.txt 그대로, v2 셋(test2)은 SEAL2.txt, v3 셋(test3)은 SEAL3.txt.
export const sealFileFor = (set) => (set === 'test3' ? 'SEAL3.txt' : set === 'test2' ? 'SEAL2.txt' : 'SEAL.txt');

const failingFetch = async () => { throw new Error('source down (평가용 흉내)'); };

export function runItem(item, opts = {}) {
  if (item.input?.sourceDown === true) return checkRecall(item.input, { ...opts, fetchImpl: failingFetch });
  return checkRecall(item.input, opts);
}
