// 채점 (RUBRIC.md 표 그대로). 한 입력 → 이름 하나. 순수 함수.
export function classify(item, out) {
  const v = out.verdict;
  const exp = item.expected;
  if (exp.verdict === 'RECALL_FOUND') {
    if (v === 'RECALL_FOUND') {
      const hit = (out.evidence ?? []).some((e) => String(e.recall_number) === String(exp.recall_number));
      return hit ? 'hit' : 'wrong_recall';
    }
    return v === 'NO_MATCH' ? 'missed' : 'hold_on_recall';
  }
  if (exp.verdict === 'NO_MATCH') {
    if (v === 'NO_MATCH') return 'correct_none';
    return v === 'RECALL_FOUND' ? 'false_alarm' : 'hold_on_none';
  }
  if (v === 'HOLD') return out.reason_code === exp.reason_code ? 'correct_hold' : 'hold_wrong_reason';
  return 'hold_missed';
}

export const NAMES = ['hit', 'missed', 'wrong_recall', 'hold_on_recall', 'correct_none', 'false_alarm', 'hold_on_none', 'correct_hold', 'hold_wrong_reason', 'hold_missed'];

export function tally(rows) {
  const counts = Object.fromEntries(NAMES.map((n) => [n, 0]));
  const names = Object.fromEntries(NAMES.map((n) => [n, []]));
  for (const r of rows) { counts[r.result]++; names[r.result].push(r.id); }
  return { counts, names };
}
