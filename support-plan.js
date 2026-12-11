const el = id => document.getElementById(id);
const fields = [
  ['person', '本人の希望・好きなこと'],
  ['family', '家族の希望'],
  ['strengths', '強み・参加しやすい条件'],
  ['observed', '観察した場面・行動'],
  ['long', '長期目標'],
  ['short', '短期目標'],
  ['support', '本人支援・環境調整'],
  ['domains', '本人支援に関連する5領域'],
  ['review', '評価・見直し'],
  ['family-support', '家族支援'],
  ['transition', '移行支援'],
  ['community', '地域支援・地域連携']
];
const panel = el('plan');
const planInputs = panel.querySelectorAll('.plan-fields textarea, input[name="plan-domain"]');
const output = el('plan-output');
const status = el('plan-status');

function generatePlan(forAI) {
  const notes = fields.map(([key, label]) => {
    const value = key === 'domains'
      ? Array.from(panel.querySelectorAll('input[name="plan-domain"]:checked'), input => input.value).join('、')
      : el('plan-' + key).value.trim();
    return '【' + label + '】\n' + (value || '要確認');
  }).join('\n\n');
  const instructions = [
    '児童発達支援または放課後等デイサービスの個別支援計画の検討用下書きを作成してください。',
    '本人の希望と家族の希望を分け、本人の選択や得意なこと、参加しやすい条件を支援に活かしてください。',
    '観察した事実と今後の提案を分けてください。未入力の希望、観察結果、支援の実績、数値、期限を補わず「要確認」としてください。目標や支援の書き換え例は「案」と明記してください。',
    '総合的な支援の方針、長期目標、短期目標、具体的な支援内容と担当、達成時期、評価・見直しの順に整理してください。担当と時期が不明なら「要確認」としてください。',
    '本人支援は5領域全体の視点で確認し、支援内容ごとに関係する領域とその理由を書いてください。結びつきが確認できない領域は確認事項にしてください。',
    '家族支援、移行支援、地域支援・地域連携を必要に応じて検討し、情報がない項目は確認事項にしてください。',
    '評価は、いつ・どの場面で、どんな行動や参加の様子を、どの程度の支援がある状態で見るかを具体的にしてください。診断や加算の該当性は判断しないでください。'
  ].join('\n');
  output.value = forAI ? instructions + '\n\n【入力した情報】\n\n' + notes
    : '【総合的な支援の方針】\n要確認\n\n' + notes;
  el('plan-result').hidden = false;
  el('plan-transfer').hidden = forAI;
  el('plan-output-label').textContent = forAI ? 'ChatGPTに貼り付ける依頼文' : '個別支援計画の下書き';
  status.textContent = forAI ? '依頼文を作りました。コピーしてChatGPTに貼り付けてください。'
    : '下書きを作りました。未入力の欄は「要確認」と表示しています。';
  output.focus({ preventScroll: true });
}

el('plan-build').onclick = () => generatePlan(false);
el('plan-ai').onclick = () => generatePlan(true);
el('plan-reset').onclick = () => {
  for (const input of planInputs) {
    if (input.type === 'checkbox') input.checked = false;
    else input.value = '';
  }
  output.value = '';
  el('plan-result').hidden = true;
  status.textContent = '入力を消しました。次の下書きを作成できます。';
  panel.scrollIntoView({ block: 'start' });
  el('plan-person').focus({ preventScroll: true });
};
panel.addEventListener('input', event => {
  if (!event.target.matches('.plan-fields textarea, input[name="plan-domain"]') || el('plan-result').hidden) return;
  el('plan-result').hidden = true;
  status.textContent = '入力を変更しました。下書きまたは依頼文を作り直してください。';
});
el('plan-copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    status.textContent = 'コピーしました。';
  } catch {
    output.focus();
    output.select();
    status.textContent = '選択した内容をコピーしてください。';
  }
};
el('plan-transfer').onclick = () => {
  const title = el('title');
  const draft = el('draft');
  const changed = title.value !== title.defaultValue || draft.value !== draft.defaultValue;
  if (changed && !window.confirm('資料の出力欄にある内容を、この下書きに置き換えますか？')) return;
  title.value = '個別支援計画の下書き';
  draft.value = output.value;
  el('materials').scrollIntoView({ block: 'start' });
  title.focus({ preventScroll: true });
};
