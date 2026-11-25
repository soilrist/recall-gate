// 정답 셋 만들기 (DESIGN §6.2). 판정 코드(site/recall-core.js)를 부르지 않는다 — 정답은 CPSC 원문 기록에서만 정한다.
// 쓰는 법: node eval/build_items.mjs            → eval/items.dev.json · eval/items.test.json 을 쓴다 (네트워크 필요).
//          node eval/build_items.mjs --set test2 → eval/items.test2.json 만 쓴다 (v2 셋 — 봉인된 dev·test 는 건드리지 않는다).
import { argv } from 'node:process';
import { writeFileSync } from 'node:fs';

const API = 'https://www.saferproducts.gov/RestWebServices/Recall?format=json';
const FROM = '2018-01-01';
const TO = '2026-11-19'; // 원문을 훑은 날짜 범위의 끝
const TODAY = new Date().toISOString().slice(0, 10); // 실제로 확인한 날

// ---- 씨앗: 사람이 고른 입력. 정답은 아래에서 원문으로 확인한 것만 쓴다 ----
// recall: [세트, 리콜번호, 브랜드, 제품, 모델]
const RECALL = [
  ['dev', '27054', 'DREO', 'space heater', 'DR-HSH015'],
  ['dev', '26699', 'SUGIFT', 'electric pressure washer', 'LTBBHG006'],
  ['dev', '26647', 'BenQ', 'portable projector', 'GV31'],
  ['dev', '26514', 'Misco Sports', 'light-up racket set', 'MT2287'],
  ['dev', '26050', 'Scotch', 'thermal laminator', 'TL909-50'],
  ['dev', '25338', 'Anker', 'power bank', 'A1263'],
  ['dev', '26199', 'Frigidaire', 'minifridge', 'EFMIS121'],
  ['dev', '27097', 'Ororo', 'rechargeable battery pack', 'PD10K-Pro'],
  ['dev', '26531', 'SUNS', 'solenoid interlock switch', 'SS6291'],
  ['dev', '26134', 'Grizzly', 'heavy-duty planer', 'G0815'],
  ['test', '26692', 'COMMOWNER', 'electric pressure washer', 'HD14P-Z'],
  ['test', '26655', 'Mangohood Direct', 'kids kitchen standing tower', 'LT003'],
  ['test', '26453', 'Acer', 'folding electric scooter', 'AES015'],
  ['test', '26135', 'INIU', 'power bank', 'BI-B41'],
  ['test', '26025', 'NordicTrack', 'rowing machine', 'NTRW19147'],
  ['test', '25430', 'Remington', 'hair dryer', 'D3190DCDN'],
  ['test', '27099', 'Xentrawave', 'adult portable bed rail', 'XT016'],
  ['test', '27087', 'Cummins Onan', 'portable generator', 'P5000iDF'],
  ['test', '26161', 'ANNQUAN', 'power strip', 'EX-D112-05'],
  ['test', '26763', 'Triumph', 'closed course competition motorcycle', 'TF450'],
  ['test2', '26010', 'EcoFlow', 'portable power station', 'EFD310'],
  ['test2', '25334', 'RYOBI', 'cordless hedge trimmer', 'RY40620VNM'],
  ['test2', '25011', 'Anker', 'power bank', 'A1642'],
  ['test2', '24031', 'Lenovo', 'USB-C laptop power bank', 'PBLG2W'],
  ['test2', '25072', 'Charmast', 'power bank', 'W1056'],
  ['test2', '25052', 'Segway Ninebot', 'kick scooter', 'P100S'],
  ['test2', '25187', 'Aiper', 'cordless robotic pool cleaner', 'ZT6001'],
  ['test2', '23212', 'EGO', 'cordless brushcutter', 'HT2410'],
  ['test2', '24102', 'NordicTrack', 'adjustable dumbbells', 'NTSAW23020'],
  ['test2', '25071', 'SKIL', 'lithium-ion battery', 'BY8708-00'],
  ['test2', '22135', 'Hover-1', 'hoverboard', 'H1-SPFY'],
  ['test2', '23251', 'Honda', 'portable generator', 'EU7000is'],
  ['test2', '21762', 'SOWTECH', 'espresso machine', 'CM6811'],
  ['test2', '21035', 'Crock-Pot', 'multi-cooker', 'SCCPPC600-V1'],
  ['test2', '27069', 'Gourmia', 'digital toaster oven', 'GTF7530'],
  ['test2', '25141', 'Kubota', 'utility tractor', 'MX5400DTC'],
  ['test2', '24226', 'ZLINE', 'wall oven', 'AWS-30'],
  ['test2', '21760', 'ECHO', 'portable generator', 'EGi-2300'],
  ['test2', '22213', 'Sun Joe', 'cordless lawn mower', '24V-X2-17LM'],
  ['test2', '24113', 'Husqvarna', 'gas-powered grass trimmer', '330LK'],
  ['test3', '18734', 'Octane Fitness', 'elliptical cross trainer', 'XT5700'],
  ['test3', '19706', 'Cub Cadet', 'zero-turn riding mower', '17AWCBYS010'],
  ['test3', '19211', 'DeWALT', 'multi-functional utility bar', 'DWHT55293'],
  ['test3', '21053', 'Camp Chef', 'portable stove', 'MS40A'],
  ['test3', '21702', 'Peloton', 'clip-in bike pedals', 'PR70P'],
  ['test3', '22076', 'Escalade Sports', 'tennis table', 'T8482F'],
  ['test3', '23080', 'Samsung', 'top-load washing machine', 'WA49B'],
  ['test3', '24298', 'Atomi', 'smart heater', 'AT1323'],
  ['test3', '25249', 'Kubota', 'utility vehicle', 'RTV520'],
  ['test3', '25431', 'Werner', 'multi-purpose ladder', 'ALMP-20IAA'],
  ['test3', '19167', 'VIVO', 'speaker wall mount', 'MOUNT-PLAY5'],
  ['test3', '26430', 'Wiifo', 'children tower stool', 'LT005'],
  ['test3', '26686', 'Goody King', 'magnetic building cubes', 'ZB150'],
  ['test3', '26008', 'Living Glow', 'portable waist fan', 'CP-WFLED01'],
  ['test3', '26555', 'Houoto', 'pool drain cover', '642-2150V'],
  ['test3', '26625', 'Madewell', 'double v-neck pullover', 'NT611'],
  // 상품 이름에 브랜드가 없고 Title 에만 있는 기록 (RecallTitle=<브랜드> 로만 찾아진다)
  ['test3', '18114', 'Woodstream', 'mosquito trap', 'MM3200'],
  ['test3', '18095', 'Husqvarna', 'zero turn riding mower', 'Z242F'],
  ['test3', '18125', 'Louis Garneau', 'bicycle helmet', 'LG1261'],
  ['test3', '18088', 'Vornado', 'cribside space heater', 'EH1-0090'],
];
// none: [세트, 어려움(같은 브랜드의 다른 모델)?, 브랜드, 제품, 모델]
const NONE = [
  ['dev', false, 'Dyson', 'cordless vacuum', 'SV10'],
  ['dev', false, 'Ninja', 'air fryer', 'AF101'],
  ['dev', false, 'Sony', 'wireless headphones', 'WH-1000XM5'],
  ['dev', false, 'Cuisinart', 'coffee maker', 'DCC-3200'],
  ['dev', false, 'Keurig', 'coffee maker', 'K-Elite'],
  ['dev', true, 'Anker', 'power bank', 'A1257'],
  ['dev', true, 'Milwaukee', 'hammer drill', '2904-20'],
  ['dev', true, 'Grizzly', 'bandsaw', 'G0555'],
  ['dev', true, 'Honda', 'portable generator', 'EU3000iS'],
  ['dev', true, 'Fitbit', 'fitness tracker', 'FB421'],
  ['test', false, 'Bose', 'headphones', 'QC45'],
  ['test', false, 'Logitech', 'wireless mouse', 'MX Master 3S'],
  ['test', false, 'GoPro', 'action camera', 'CHDHX-121'],
  ['test', false, 'Samsung', 'wireless earbuds', 'SM-R510'],
  ['test', false, 'Nikon', 'camera', 'Z6II'],
  ['test', true, 'Honda', 'snow blower', 'HS720AS'],
  ['test', true, 'Milwaukee', 'impact wrench', '2767-20'],
  ['test', true, 'Grizzly', 'table saw', 'G0690'],
  ['test', true, 'Char-Broil', 'gas grill', '463376017'],
  ['test', true, 'Acer', 'laptop', 'AN515-57'],
  ['test2', false, 'Breville', 'espresso machine', 'BES870XL'],
  ['test2', false, 'Philips', 'electric shaver', 'S9000'],
  ['test2', false, 'iRobot', 'robot vacuum', 'i7150'],
  ['test2', false, 'Garmin', 'smartwatch', '010-02064'],
  ['test2', false, 'KitchenAid', 'stand mixer', 'KSM150PSER'],
  ['test2', false, 'Canon', 'mirrorless camera', 'EOSR6'],
  ['test2', false, 'Bosch', 'drill driver', 'GSR12V'],
  ['test2', false, 'Instant Pot', 'pressure cooker', 'Duo60'],
  ['test2', false, 'JBL', 'bluetooth speaker', 'Flip6'],
  ['test2', false, 'Roku', 'streaming stick', '3600R'],
  ['test2', true, 'RYOBI', 'cordless hedge trimmer', 'RY40190'],
  ['test2', true, 'Anker', 'power bank', 'A2123'],
  ['test2', true, 'Segway Ninebot', 'kick scooter', 'F40'],
  ['test2', true, 'Husqvarna', 'chainsaw', '550XP'],
  ['test2', true, 'Sun Joe', 'pressure washer', 'SPX3000'],
  ['test2', true, 'EGO', 'cordless lawn mower', 'LM2135SP'],
  ['test2', true, 'NordicTrack', 'treadmill', 'S22i'],
  ['test2', true, 'Kubota', 'compact tractor', 'L3901'],
  ['test2', true, 'Honda', 'portable generator', 'EU1000i'],
  ['test2', true, 'Lenovo', 'laptop', 'T14G4'],
  ['test3', false, 'Apple', 'smartphone', 'A2342'],
  ['test3', false, 'Dell', 'laptop', 'XPS9530'],
  ['test3', false, 'HP', 'laptop', '15-fd0010nr'],
  ['test3', false, 'Nintendo', 'game console', 'HEG-001'],
  ['test3', false, 'Panasonic', 'microwave oven', 'NN-SN966S'],
  ['test3', false, 'Hamilton Beach', 'blender', '49981A'],
  ['test3', false, 'Makita', 'cordless drill', 'XFD131'],
  ['test3', false, 'Vitamix', 'blender', 'E310'],
  ['test3', false, 'Epson', 'printer', 'ET-2850'],
  ['test3', false, 'Brother', 'laser printer', 'HL-L2350DW'],
  ['test3', true, 'Octane Fitness', 'elliptical cross trainer', 'Q37'],
  ['test3', true, 'Cub Cadet', 'riding mower', 'XT1LT42'],
  ['test3', true, 'DeWALT', 'hammer drill', 'DCD996B'],
  ['test3', true, 'Peloton', 'treadmill', 'PL-TR02'],
  ['test3', true, 'Samsung', 'front-load washing machine', 'WF45T6000AW'],
  ['test3', true, 'Kubota', 'compact tractor', 'L2501'],
  ['test3', true, 'Werner', 'step ladder', 'D6216-2'],
  ['test3', true, 'Escalade Sports', 'basketball hoop', 'T8501'],
  ['test3', true, 'Atomi', 'smart lamp', 'AT1500'],
  ['test3', true, 'Camp Chef', 'pellet grill', 'SG24'],
];
// hold: [세트, 이유, 입력, 근거 메모, (충돌이면) 모델 토큰]
const HOLD = [
  ['dev', 'AMBIGUOUS_MODEL', { brand: 'Peloton', product: 'bike', model: '' }, '모델명 없음, 브랜드 기록은 있음'],
  ['dev', 'CONFLICT', { brand: 'Honda', product: 'portable generator', model: 'EU2200i' }, '같은 모델이 리콜 2건에 걸림', 'EU2200i'],
  ['dev', 'NO_DATA', { brand: 'Toyota', product: 'Camry', model: '2019', outOfScope: true }, '자동차는 CPSC 가 다루지 않음(NHTSA 몫)'],
  ['test', 'AMBIGUOUS_MODEL', { brand: 'Dreo', product: 'space heater', model: '' }, '모델명 없음, 브랜드 기록은 있음'],
  ['test', 'CONFLICT', { brand: 'BLACK+DECKER', product: 'garment steamer', model: 'HGS011' }, '같은 모델이 리콜 2건에 걸림', 'HGS011'],
  ['test', 'NO_DATA', { brand: 'Milwaukee', product: 'impact wrench', model: '2767-20', sourceDown: true }, '출처가 응답하지 않는 경우(평가 때 실패 응답을 넣어 준다)'],
  ['test2', 'AMBIGUOUS_MODEL', { brand: 'Segway', product: 'scooter', model: '' }, '모델명 없음, 브랜드 기록은 있음'],
  ['test2', 'AMBIGUOUS_MODEL', { brand: 'Ryobi', product: 'trimmer', model: '' }, '모델명 없음, 브랜드 기록은 있음'],
  ['test2', 'CONFLICT', { brand: 'Steamfast', product: 'travel steamer', model: 'SF-717' }, '같은 모델이 리콜 2건에 걸림', 'SF-717'],
  ['test2', 'CONFLICT', { brand: 'ESR', product: 'wireless power bank', model: '2G520' }, '같은 모델이 리콜 2건에 걸림', '2G520'],
  ['test2', 'NO_DATA', { brand: 'Ford', product: 'F-150', model: '2020', outOfScope: true }, '자동차는 CPSC 가 다루지 않음(NHTSA 몫)'],
  ['test2', 'NO_DATA', { brand: 'Philips', product: 'electric shaver', model: 'S9000', sourceDown: true }, '출처가 응답하지 않는 경우(평가 때 실패 응답을 넣어 준다)'],
  ['test3', 'AMBIGUOUS_MODEL', { brand: 'Octane Fitness', product: 'elliptical', model: '' }, '모델명 없음, 브랜드 기록은 있음'],
  ['test3', 'AMBIGUOUS_MODEL', { brand: 'Kubota', product: 'tractor', model: '' }, '모델명 없음, 브랜드 기록은 있음'],
  ['test3', 'CONFLICT', { brand: 'Kawasaki', product: 'lawn mower engine', model: 'FT730V-EFI' }, '같은 모델이 리콜 2건에 걸림', 'FT730V-EFI'],
  ['test3', 'CONFLICT', { brand: 'Intertex', product: 'blower', model: 'VP-33' }, '같은 모델이 리콜 2건에 걸림', 'VP-33'],
  ['test3', 'NO_DATA', { brand: 'Chevrolet', product: 'Silverado', model: '2021', outOfScope: true }, '자동차는 CPSC 가 다루지 않음(NHTSA 몫)'],
  ['test3', 'NO_DATA', { brand: 'LG', product: 'OLED TV', model: 'OLED65C3', sourceDown: true }, '출처가 응답하지 않는 경우(평가 때 실패 응답을 넣어 준다)'],
];

// ---- 원문 모으기 ----
async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}
const byNumber = new Map();
const quarters = (y) => (y === 2026
  ? [['01-01', '03-31'], ['04-01', '06-30'], ['07-01', '09-30'], ['10-01', TO.slice(5)]]
  : [['01-01', '03-31'], ['04-01', '06-30'], ['07-01', '09-30'], ['10-01', '12-31']]);
for (let y = 2018; y <= 2026; y++) {
  for (const [a, b] of quarters(y)) {
    let list = null;
    for (let t = 0; t < 6 && !list; t++) {
      const got = await getJson(`${API}&RecallDateStart=${y}-${a}&RecallDateEnd=${y}-${b}`);
      if (got.length === 1 && !got[0].RecallNumber) await new Promise((r) => setTimeout(r, 3000)); // 서버 오류 한 줄
      else list = got;
    }
    if (!list) throw new Error(`원문 조회 실패 ${y}-${a}`);
    for (const r of list) byNumber.set(r.RecallNumber, r);
  }
}
const records = [...byNumber.values()];
console.error(`원문 ${records.length}건 (${FROM} ~ ${TO})`);

const tokenOf = (s) => String(s).toLowerCase().replace(/-/g, '').split(/[^a-z0-9]+/).filter(Boolean).join('');
function textWords(r) {
  const parts = [r.Title, r.Description, ...(r.Products ?? []).flatMap((p) => [p.Name, p.Description, p.Model])];
  const w = String(parts.join(' ')).toLowerCase().replace(/-/g, '').split(/[^a-z0-9]+/).filter(Boolean);
  const set = new Set(w);
  for (let i = 0; i + 1 < w.length; i++) set.add(w[i] + w[i + 1]);
  return set;
}
const wordSets = new Map(records.map((r) => [r.RecallNumber, textWords(r)]));
const hitsOf = (model) => {
  const t = tokenOf(model);
  return records.filter((r) => wordSets.get(r.RecallNumber).has(t)).map((r) => r.RecallNumber);
};
const brandHits = (brand) => {
  const b = brand.toLowerCase().replace(/[^a-z0-9]+/g, '');
  return records.filter((r) => {
    const t = [r.Title, ...(r.Products ?? []).map((p) => p.Name), ...(r.Manufacturers ?? []).map((m) => m.Name)].join(' ').toLowerCase().replace(/[^a-z0-9]+/g, '');
    return t.includes(b);
  }).map((r) => r.RecallNumber);
};
const liveCount = async (name) => (await getJson(`${API}&ProductName=${encodeURIComponent(name)}`)).length;

const problems = [];
const SETS = argv.includes('--set') ? [argv[argv.indexOf('--set') + 1]] : ['dev', 'test'];
const items = { dev: [], test: [], test2: [], test3: [] };
const seq = { dev: 0, test: 0, test2: 0, test3: 0 };
const mine = (row) => SETS.includes(row[0]);
const nextId = (set, kind) => `${set}-${kind}-${String(++seq[set]).padStart(2, '0')}`;

for (const [set, num, brand, product, model] of RECALL.filter(mine)) {
  const r = byNumber.get(num);
  const hits = hitsOf(model);
  if (!r) { problems.push(`리콜 ${num}: 원문 없음`); continue; }
  if (hits.length !== 1 || hits[0] !== num) { problems.push(`리콜 ${num} ${model}: 모델이 걸린 기록 ${JSON.stringify(hits)} (1건이고 ${num} 이어야 함)`); continue; }
  items[set].push({
    id: nextId(set, 'recall'), kind: 'recall', input: { brand, product, model },
    expected: { verdict: 'RECALL_FOUND', recall_number: num },
    basis: { recall_number: num, recall_date: String(r.RecallDate).slice(0, 10), title: r.Title, url: r.URL,
      note: `모델 ${model} 이(가) ${FROM}~${TO} 기록 중 이 한 건에만 낱말로 나옴`, records_scanned: records.length },
  });
}
for (const [set, hard, brand, product, model] of NONE.filter(mine)) {
  const hits = hitsOf(model);
  const bh = brandHits(brand);
  const q1 = `${brand} ${model}`;
  const live = await liveCount(q1);
  if (hits.length) { problems.push(`없음 ${brand} ${model}: 기록 ${JSON.stringify(hits)} 에 나옴`); continue; }
  if (live) { problems.push(`없음 ${brand} ${model}: 실시간 조회 ${live}건`); continue; }
  if (hard && !bh.length) { problems.push(`어려움 ${brand}: 브랜드 기록이 없음(어려운 쪽이 아님)`); continue; }
  items[set].push({
    id: nextId(set, 'none'), kind: 'none', hard, input: { brand, product, model },
    expected: { verdict: 'NO_MATCH' },
    basis: { query_url: `${API}&ProductName=${encodeURIComponent(q1)}`, live_result_count: live, checked_on: TODAY,
      note: `모델 ${model} 은(는) ${FROM}~${TO} 기록 ${records.length}건 어디에도 없음. 브랜드 기록 ${bh.length}건${hard ? '(같은 브랜드의 다른 모델이 리콜됨)' : ''}`,
      brand_records: bh.length, records_scanned: records.length },
  });
}
for (const [set, reason, input, note, token] of HOLD.filter(mine)) {
  const basis = { note };
  if (reason === 'CONFLICT') {
    const hits = hitsOf(token);
    if (hits.length < 2) { problems.push(`충돌 ${token}: 기록 ${hits.length}건뿐`); continue; }
    basis.recall_numbers = hits;
  }
  if (reason === 'AMBIGUOUS_MODEL') {
    const bh = brandHits(input.brand);
    if (!bh.length) { problems.push(`모호 ${input.brand}: 브랜드 기록 없음`); continue; }
    basis.brand_records = bh.length;
  }
  items[set].push({ id: nextId(set, 'hold'), kind: 'hold', input, expected: { verdict: 'HOLD', reason_code: reason }, basis });
}

if (problems.length) {
  console.error('정답 셋을 쓰지 않았다 — 씨앗을 고쳐야 한다:\n- ' + problems.join('\n- '));
  process.exit(1);
}
for (const set of SETS) {
  const doc = { set, built_on: TODAY, source: 'us-cpsc', range: [FROM, TO], items: items[set] };
  writeFileSync(new URL(`./items.${set}.json`, import.meta.url), JSON.stringify(doc, null, 2) + '\n');
}
console.log('BUILT', SETS.map((x) => `${x} ${items[x].length}`).join(' '));
