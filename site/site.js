// 조회 칸 아래에 대화 도우미(런타임)를 붙인다. 런타임이 못 떠도 조회 칸(app.js)은 따로 동작한다.
const mount = document.getElementById('assistant');
const notice = document.getElementById('assistant-note');

function say(text) {
  notice.textContent = text;
  notice.hidden = false;
}

try {
  const { boot } = await import('./runtime/index.js');
  const { engine } = await boot('#assistant');
  const hasKey = engine.byokKey && engine.byokKey !== 'demo';
  if (!hasKey) say('Assistant needs your LLM API key. The lookup above works without one. Open the settings below to add your key; it stays in this browser.');
} catch (error) {
  mount.hidden = true;
  say('The chat assistant could not start. The lookup above still works.');
  console.warn('assistant boot failed:', error);
}
