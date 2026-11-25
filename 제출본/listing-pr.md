# 등재 PR 글 (선택)

스펙 저장소 `cognizant-ai-labs/agentic-web` 의 `docs/agentic_websites.md` 표 맨 아래에 아래 한 줄을 붙이는 PR 용 글이다. 표는 5칸이다: URL · Name · Description · DevPost Team · Agent URL (2026-11-24 기준 커밋 `3ea4b3f` 로 확인, 2026-11-26 main `370dc3f` 에서 5칸 형식 그대로임을 다시 확인).

**올리는 건 사람(또는 감독)이 한다. 공개 주소가 정해진 뒤에만.** 아래 `<recall-gate-address>` 를 실제 주소(끝에 `/` 포함 / 없음 구분은 다른 줄과 맞춤)로 바꾼다. DevPost Team 칸은 본인 Devpost 이름으로 채운다(여기엔 이름을 적지 않았다).

## 표에 넣을 한 줄

```
|https://<recall-gate-address>/|Recall Gate| Checks a product against official U.S. CPSC recall records before an agent buys it or lists it: RECALL_FOUND, NO_MATCH or HOLD (never "safe"), with the recall number, the remedy and the official link. The verdict is code, not the model; an unclear or conflicting match is held for a person. Callable by peers: a shop's checkout asks it after a consent card and locks the pay button on a recall.| <Devpost 이름> | [Link](https://<recall-gate-address>/recall_gate.network.json) |
```

## PR 제목·본문 (영어)

Title: `Add Recall Gate to agentic websites list`

Body:

```
Adds Recall Gate, a static site that checks a product against official CPSC recall records and returns RECALL_FOUND, NO_MATCH or HOLD. It follows MVP Profile 0.2 at commit e4a8727d5c6807233b8976f28494bbdac7bc1c6e and exports one network, recall_gate, that other agentic sites can call after asking their visitor.
```
