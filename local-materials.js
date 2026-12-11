(() => {
  const key = 'ryoiku-local-materials-v1';
  const el = id => document.getElementById(id);
  const list = el('local-list'), status = el('local-status');
  function read() { try { const x = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(x) ? x : []; } catch { return []; } }
  function render() { list.replaceChildren(new Option('資料を選択', ''), ...read().map(x => new Option(x.title, x.id))); }
  el('local-save').onclick = () => {
    const title = el('title').value.trim(), body = el('draft').value;
    if (!title || !body.trim()) { status.textContent = '資料名と本文を入力してください。'; return; }
    try { const items = read(); items.unshift({ id: crypto.randomUUID(), title, body }); localStorage.setItem(key, JSON.stringify(items)); render(); list.value = items[0].id; status.textContent = 'このブラウザに保存しました。'; } catch { status.textContent = '保存できませんでした。ブラウザの保存設定や空き容量を確認してください。'; }
  };
  el('local-open').onclick = () => {
    const item = read().find(x => x.id === list.value);
    if (!item) { status.textContent = '資料を選択してください。'; return; }
    if (!confirm('入力中の内容を選んだ資料で置き換えますか？')) return;
    el('title').value = item.title; el('draft').value = item.body; status.textContent = '資料を開きました。';
  };
  el('local-delete').onclick = () => {
    const item = read().find(x => x.id === list.value);
    if (!item) { status.textContent = '資料を選択してください。'; return; }
    if (!confirm('「' + item.title + '」を削除しますか？')) return;
    try { localStorage.setItem(key, JSON.stringify(read().filter(x => x.id !== item.id))); render(); status.textContent = '資料を削除しました。'; } catch { status.textContent = '削除できませんでした。'; }
  };
  render();
})();
