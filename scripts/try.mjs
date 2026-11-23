// 실제 CPSC 를 한 번 불러 판정을 출력한다: node scripts/try.mjs "<브랜드>" "<제품>" "<모델>"
import { checkRecall } from '../site/recall-core.js';

const [brand = '', product = '', model = ''] = process.argv.slice(2);
const out = await checkRecall({ brand, product, model });
console.log(JSON.stringify(out, null, 2));
