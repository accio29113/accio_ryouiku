const fieldLabels = [
  ['age', '年齢・学年'], ['diagnosis', '診断・発達特性'], ['concern', '主に困っていること'],
  ['scene', '場面・頻度・続く時間'], ['before', '直前と直後の状況'], ['voice', '本人の気持ち・希望'],
  ['strengths', '強み・興味・うまくいく条件'], ['communication', '理解・伝え方'],
  ['sensory', '感覚・体調・生活面'], ['tried', '試した支援と結果'], ['environment', '支援環境'], ['goal', '相談したいこと・目指したい姿']
];
export function buildConsultPrompt(values) {
  const context = fieldLabels.map(([key, label]) => `【${label}】\n${String(values[key] || '').trim() || '未確認・未入力'}`).join('\n\n');
  return `児童発達支援・放課後等デイサービスの支援を検討するため、次の状況について相談します。職員が現場で使える、具体的で実行可能な支援案を日本語で提案してください。

【回答の方針】
・本人の尊厳、意思、強み、興味、発達段階と環境との相互作用を尊重してください。診断名だけで行動の原因や能力を決めつけないでください。
・以下の記録は相談の材料です。観察した事実、本人の言葉、支援者の推測を区別し、不足情報を創作しないでください。診断・治療判断は行わないでください。
・参加や服従だけを目標にせず、本人の困りごとを減らす環境調整、休憩、選択、伝え方を含めてください。
・根拠が確認できる情報を使い、不確実な点を明示してください。制度や加算に触れる場合は最新の公的資料を確認し、確認できなければ断定しないでください。出典やURLを作り上げないでください。

【回答してほしい内容】
1. 状況の整理：事実・強み・困りやすい条件・未確認事項。
2. 背景として考えられる複数の仮説と、それぞれを確かめる観察ポイント（原因と断定しない）。
3. まず試す支援を3つ程度、優先順に。「どの場面で／準備・環境調整／職員の声かけ例／手順／本人が嫌がった場合の代案」を示す。
4. 避けたい対応と理由、安全面で確認すること。必要な場合の専門職との連携。
5. 評価・記録：本人の負担や参加のしやすさ、必要だった支援、起きた場面など、何を観察して見直すか。実績や基準値は捏造しない。
6. 個別支援計画に活かせる目標・支援内容の例を「案」として示す。関係する5領域（健康・生活、運動・感覚、認知・行動、言語・コミュニケーション、人間関係・社会性）と理由を示し、無理に全領域へ当てはめない。
7. 安全で個別的な提案に必要な追加の聞き取りを最大3つ。重要な情報が足りない場合は、個別提案を断定せず確認を優先する。

【相談内容】
${context}`;
}
if (typeof document !== 'undefined') {
  const el = id => document.getElementById('consult-' + id);
  const form = el('form'), output = el('output'), status = el('status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    output.value = buildConsultPrompt(Object.fromEntries(new FormData(form)));
    el('result').hidden = false;
    status.textContent = 'プロンプトを作成しました。内容を確認してコピーしてください。';
    output.focus();
  });
  form.addEventListener('input', () => {
    if (!el('result').hidden) {
      el('result').hidden = true; output.value = '';
      status.textContent = '入力が変わりました。「プロンプトを作成」を押して更新してください。';
    }
  });
  el('copy').addEventListener('click', async () => {
    if (!output.value.trim()) { status.textContent = 'プロンプトを作成してください。'; return; }
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = 'コピーしました。ChatGPTを開いて貼り付けてください。';
    } catch {
      output.focus(); output.select(); output.setSelectionRange(0, output.value.length);
      status.textContent = '自動コピーできませんでした。選択した文章を長押し、または Ctrl+C（Macは⌘C）でコピーしてください。';
    }
  });
  el('reset').addEventListener('click', () => { el('reset-confirm').hidden = false; el('reset-yes').focus(); });
  el('reset-no').addEventListener('click', () => { el('reset-confirm').hidden = true; el('reset').focus(); });
  el('reset-yes').addEventListener('click', () => {
    form.reset(); output.value = ''; el('result').hidden = true; el('reset-confirm').hidden = true;
    status.textContent = '入力とプロンプトを消しました。次の相談を入力できます。'; el('age').focus();
  });
}
