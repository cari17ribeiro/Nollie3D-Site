// Only public labels and opaque RGB swatches leave the stock manager.
(() => {
  const base = new URL('filamentos.json', document.currentScript.src);
  const raw = 'https://raw.githubusercontent.com/cari17ribeiro/Nollie3D-Site/main/filamentos.json';
  const subscribers = new Set();
  let current, pending = false;
  function normalize(rows) {
    if (!Array.isArray(rows)) throw Error('Catálogo inválido');
    const colors = new Map();
    for (const {nome, cor} of rows) {
      if (typeof nome !== 'string' || !nome.trim() || !/^#[0-9a-f]{6}$/i.test(cor)) throw Error('Cor inválida');
      const hex = cor.toLowerCase();
      colors.set(hex, {nome:nome.trim(), cor:hex, id:'cor-'+hex.slice(1)});
    }
    return [...colors.values()];
  }
  async function read(url) {
    const response = await fetch(url, {cache:'no-store', signal:AbortSignal.timeout(7000)});
    if (!response.ok) throw Error('Catálogo indisponível');
    return normalize(await response.json());
  }
  async function sync() {
    if (pending || document.hidden) return;
    pending = true;
    try {
      const version = '?v=' + Math.floor(Date.now()/30000);
      const rows = await read(raw + version).catch(() => current ?? read(base.href + version));
      if (JSON.stringify(rows) === JSON.stringify(current)) return;
      current = rows;
      for (const callback of subscribers) callback(current);
    } catch (error) {
      console.warn('Falha ao atualizar as cores',error);
      if (!current) for (const callback of subscribers) callback(null);
    } finally { pending = false; }
  }
  window.observarCoresNollie = callback => {
    subscribers.add(callback);
    if (current) callback(current);
    else sync();
  };
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('online',sync);
  setInterval(sync,30000);
})();
