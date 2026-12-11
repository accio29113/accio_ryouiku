const el = id => document.getElementById(id);
const requests = {
  '5領域をふまえた活動案': '活動のねらい、準備物、進め方、関連する5領域と観察ポイントを、A4一枚の活動案にまとめてください。',
  '観察記録表': 'Excel用のタブ区切りの表を作ってください。先頭行は「日付・活動と場面・本人の行動や選択・職員の支援・支援後の様子・次回の工夫」の列見出しにし、その下に架空の記入例1行と空欄を用意してください。列区切りには実際のタブを使い、Markdownの表は使わず、コピー用のコードブロックに入れてください。',
  '職員向け共有メモ': '職員間で支援の方針を共有できる短いメモを作ってください。「共有したい場面」「職員でそろえたい関わり方」「声かけの例」「次回に確認すること」の順に箇条書きでまとめてください。入力された事実と、今後試す支援の案を分けてください。',
  '職員研修資料': '職員向けに、①研修のねらい ②場面の説明 ③環境づくりと声かけの例 ④チームで話し合う問い ⑤現場で試したあとに確認すること、の順に見出しを付けてください。制度やガイドラインに言及する場合は確認できる出典を添え、不明な点は要確認と書いてください。',
  '絵カード': '手順や選択肢が見える絵カード案を作ってください。1枚につき1つの動作や選択肢に絞り、カードの順番・短い日本語ラベル・絵に描く内容を示してください。画像を作れる場合は絵だけを作り、ラベルは別に書いてください。'
};
let selectedSupport = null;

function updatePrompt() {
  const topic = el('topic').value.trim();
  const audience = el('audience').value.trim();
  const conditions = el('conditions').value.trim();
  const kind = el('kind').value;
  const sections = [
    '児童発達支援・放課後等デイサービスの職員が使う「' + kind + '」の下書きを、日本語で作ってください。',
    '【依頼の条件】',
    'テーマ・ねらい：' + (topic || '未入力。具体例を示す場合は例と明記する。'),
    '対象・人数：' + (audience || '指定なし。特定の年齢や人数を前提にしない。'),
    '時間・場所・道具：' + (conditions || '指定なし。必要な場合は調整できる目安を提案する。')
  ];
  if (selectedSupport) {
    sections.push(
      '', '【選んだ支援例】',
      '主に関係する領域：' + selectedSupport.domain,
      '支援例：' + selectedSupport.title,
      '場面：' + selectedSupport.scene,
      '支援の工夫：' + selectedSupport.support,
      '観察すること：' + selectedSupport.observe,
      'この場面・工夫・観察点を、依頼した資料の具体的な内容に反映してください。安全確保や相談・通告に関する記載がある場合は省略せず、優先して扱ってください。本人のことば、職員が観察した事実、確認できていない情報を分けてください。'
    );
  }
  sections.push('', '【出力してほしいもの】', requests[kind]);
  if (kind === '5領域をふまえた活動案') {
    sections.push(
      '次の順に見出しを付けてください。①活動名とねらい ②準備物と環境 ③導入・活動・振り返りの流れ ④職員の声かけ例 ⑤本人が選べる参加方法や難しさの調整 ⑥観察する行動と記録例 ⑦関係する領域とその理由。',
      '5領域は、活動と具体的につながる領域を示してください。記録例は「場面・本人の行動・職員の支援」の順で、架空例と分かるように書いてください。'
    );
  }
  sections.push(
    '', '【書き方】',
    '本人の得意なこと、選択、休憩や見学などの参加方法を尊重してください。観察できる行動を具体的に書き、診断や能力を決めつけないでください。入力にない事実や達成結果は作らず、提案・架空例・職員が確認する点を区別してください。'
  );
  el('prompt').value = sections.join('\n');
}
for (const id of ['topic', 'audience', 'conditions']) el(id).addEventListener('input', updatePrompt);
el('kind').addEventListener('change', updatePrompt);
el('clear-support').onclick = () => {
  selectedSupport = null;
  el('selected-support').hidden = true;
  updatePrompt();
  el('topic').focus();
};
updatePrompt();
const presetKey = 'hiroba-prompt-presets';
const presetList = el('preset-list');
const presetStatus = el('preset-status');
let presets = [];

try {
  const saved = JSON.parse(localStorage.getItem(presetKey) || '[]');
  if (Array.isArray(saved)) {
    presets = saved.filter(item => typeof item?.name === 'string' && item.name &&
      typeof item.audience === 'string' && typeof item.conditions === 'string');
  }
} catch {
  presetStatus.textContent = '保存済みの条件を読み込めませんでした。';
}

function updatePresetButtons() {
  el('apply-preset').disabled = el('delete-preset').disabled = !presetList.value;
}

function renderPresets(selected = '') {
  presetList.replaceChildren(new Option('条件を選択', ''),
    ...presets.map(item => new Option(item.name, item.name)));
  presetList.value = selected;
  updatePresetButtons();
}

function savePresets(next, selected, message) {
  try {
    localStorage.setItem(presetKey, JSON.stringify(next));
  } catch {
    presetStatus.textContent = 'このブラウザでは条件を保存できませんでした。';
    return;
  }
  presets = next;
  renderPresets(selected);
  presetStatus.textContent = message;
}

presetList.addEventListener('change', updatePresetButtons);
el('save-preset').onclick = () => {
  const name = el('preset-name').value.trim();
  const audience = el('audience').value.trim();
  const conditions = el('conditions').value.trim();
  if (!name || (!audience && !conditions)) {
    presetStatus.textContent = '条件の名前と、対象・人数か時間・場所などの条件を入力してください。';
    return;
  }
  const exists = presets.some(item => item.name === name);
  if (exists && !window.confirm('同じ名前の条件を上書きしますか？')) return;
  const entry = { name, audience, conditions };
  const next = exists ? presets.map(item => item.name === name ? entry : item) : [...presets, entry];
  savePresets(next, name, '条件を保存しました。');
};
el('apply-preset').onclick = () => {
  const selected = presets.find(item => item.name === presetList.value);
  if (!selected) return;
  el('audience').value = selected.audience;
  el('conditions').value = selected.conditions;
  el('preset-name').value = selected.name;
  updatePrompt();
  presetStatus.textContent = '「' + selected.name + '」の条件を反映しました。';
};
el('delete-preset').onclick = () => {
  const name = presetList.value;
  if (!name || !window.confirm('「' + name + '」の保存を削除しますか？')) return;
  savePresets(presets.filter(item => item.name !== name), '', '保存した条件を削除しました。');
};
renderPresets();

el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('prompt').value);
    el('status').textContent = '依頼文をコピーしました。';
  } catch {
    el('prompt').focus();
    el('prompt').select();
    el('status').textContent = '選択した依頼文をコピーしてください。';
  }
};
const chatLink = el('chat');
// Mobile in-app browsers may ignore requests to open a new tab.
const mobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  navigator.userAgentData?.mobile === true ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (mobileDevice) {
  const target = window.top === window ? '_self' : '_top';
  chatLink.target = target;
  for (const link of document.querySelectorAll('#resources a[target="_blank"][href^="https://"]')) {
    link.target = target;
  }
}

const title = () => el('title').value.trim() || '支援資料';
const lines = () => el('draft').value.split(/\r?\n/);
el('pdf').onclick = () => {
  document.querySelector('#printout h1').textContent = title();
  document.querySelector('#printout div').textContent = lines().map(line => line.replaceAll('\t', '　')).join('\n');
  window.print();
};
const xml = value => value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
  .replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
const encoder = new TextEncoder();
const ns = 'http://schemas.openxmlformats.org';
const rel = ns + '/officeDocument/2006/relationships';
function zip(entries, mime) {
  const local = [], directory = [];
  let offset = 0, directorySize = 0;
  function header(fields) {
    const buffer = new Uint8Array(fields.reduce((size, field) => size + field[0], 0));
    const view = new DataView(buffer.buffer);
    let index = 0;
    for (const [bytes, value] of fields) {
      if (bytes === 2) view.setUint16(index, value, true);
      else view.setUint32(index, value, true);
      index += bytes;
    }
    return buffer;
  }
  for (const [path, content] of Object.entries(entries)) {
    const name = encoder.encode(path), data = encoder.encode(content);
    let crc = -1;
    for (const byte of data) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    const common = [[2,20],[2,0],[2,0],[2,0],[2,33],[4,~crc],[4,data.length],[4,data.length],[2,name.length],[2,0]];
    const record = header([[4,0x04034b50],...common]);
    const entry = header([[4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset]]);
    local.push(record,name,data);
    directory.push(entry,name);
    offset += record.length + name.length + data.length;
    directorySize += entry.length + name.length;
  }
  const count = Object.keys(entries).length;
  const end = header([[4,0x06054b50],[2,0],[2,0],[2,count],[2,count],[4,directorySize],[4,offset],[2,0]]);
  return new Blob([...local,...directory,end], {type:mime});
}
function packageParts(main, types, files) {
  const relationships = (target, type) => '<Relationships xmlns="' + ns + '/package/2006/relationships"><Relationship Id="rId1" Type="' + rel + '/' + type + '" Target="' + target + '"/></Relationships>';
  const contentTypes = '<Types xmlns="' + ns + '/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' + Object.entries(types).map(([path,type]) => '<Override PartName="/' + path + '" ContentType="application/vnd.openxmlformats-officedocument.' + type + '+xml"/>').join('') + '</Types>';
  return {'[Content_Types].xml':contentTypes,'_rels/.rels':relationships(main,'officeDocument'),...files,
    ...(main.startsWith('xl/') ? {'xl/_rels/workbook.xml.rels':relationships('worksheets/sheet1.xml','worksheet')} : {})};
}
function save(ext, entries, subtype) {
  const url = URL.createObjectURL(zip(entries, 'application/vnd.openxmlformats-officedocument.' + subtype));
  const link = document.createElement('a');
  link.href = url;
  link.download = title().replace(/[\\/:*?"<>|]/g, '_') + '.' + ext;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
el('word').onclick = () => {
  const main = 'word/document.xml';
  const paragraphs = [title(), ...lines()].map((line, index) => '<w:p><w:r>' + (index ? '' : '<w:rPr><w:b/><w:sz w:val="32"/></w:rPr>') + '<w:t xml:space="preserve">' + xml(line.replaceAll('\t','　')) + '</w:t></w:r></w:p>').join('');
  const doc = '<w:document xmlns:w="' + ns + '/wordprocessingml/2006/main"><w:body>' + paragraphs + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1020" w:right="1020" w:bottom="1020" w:left="1020" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>';
  save('docx',packageParts(main,{[main]:'wordprocessingml.document.main'},{[main]:doc}),'wordprocessingml.document');
};
el('excel').onclick = () => {
  const main = 'xl/workbook.xml', sheet = 'xl/worksheets/sheet1.xml', spreadsheet = ns + '/spreadsheetml/2006/main';
  const rows = lines().map((line, index) => '<row r="' + (index + 1) + '">' + line.split('\t').map(cell => '<c t="inlineStr"><is><t xml:space="preserve">' + xml(cell) + '</t></is></c>').join('') + '</row>').join('');
  const workbook = '<workbook xmlns="' + spreadsheet + '" xmlns:r="' + rel + '"><sheets><sheet name="支援資料" sheetId="1" r:id="rId1"/></sheets></workbook>';
  save('xlsx',packageParts(main,{[main]:'spreadsheetml.sheet.main',[sheet]:'spreadsheetml.worksheet'},{[main]:workbook,[sheet]:'<worksheet xmlns="' + spreadsheet + '"><sheetData>' + rows + '</sheetData></worksheet>'}),'spreadsheetml.sheet');
};

const supportCards = [...document.querySelectorAll('.support-card')];
const supportSearchText = new Map(supportCards.map(card =>
  [card, (card.textContent + ' ' + (card.dataset.keywords || '')).normalize('NFKC').toLowerCase()]));
function filterSupport() {
  const domain = el('support-filter').value;
  const terms = el('support-search').value.trim().normalize('NFKC').toLowerCase().split(/\s+/);
  let count = 0;
  for (const card of supportCards) {
    const text = supportSearchText.get(card);
    card.hidden = (domain !== 'all' && card.dataset.category !== domain) ||
      !terms.every(term => text.includes(term));
    if (!card.hidden) count++;
  }
  el('support-count').textContent = count ? '' : '条件に合う支援例はありません。';
}
el('support-filter').addEventListener('change', filterSupport);
el('support-search').addEventListener('input', filterSupport);

function useSupport(card, kind) {
  const topic = el('topic');
  const title = card.querySelector('.support-title').textContent;
  if (topic.value.trim() && topic.value !== title && topic.value !== selectedSupport?.title &&
      !window.confirm('いま入力しているテーマを、この支援例に置き換えますか？')) return;
  selectedSupport = {
    title,
    domain: card.querySelector('.support-domain').textContent,
    scene: card.querySelector('[data-field="scene"]').textContent,
    support: card.querySelector('[data-field="support"]').textContent,
    observe: card.querySelector('[data-field="observe"]').textContent
  };
  el('kind').value = kind;
  topic.value = title;
  el('selected-label').textContent = '依頼文に反映する支援例：' + selectedSupport.domain + '／' + title;
  el('selected-support').hidden = false;
  updatePrompt();
  el('prepare').focus({preventScroll:true});
  el('prepare').scrollIntoView({block:'start'});
}

const supportKinds = [
  ['活動案', '5領域をふまえた活動案'],
  ['観察記録表', '観察記録表'],
  ['職員向け共有メモ', '職員向け共有メモ']
];
for (const card of supportCards) {
  const menu = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'この例で資料を作る';
  const actions = document.createElement('div');
  actions.className = 'actions';
  for (const [label, kind] of supportKinds) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => useSupport(card, kind));
    actions.append(button);
  }
  menu.append(summary, actions);
  card.querySelector('.support-actions').append(menu);
}
