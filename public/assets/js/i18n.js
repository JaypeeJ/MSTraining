// Translation helper. Pages use data-i18n="key" for text and data-i18n-attr="attr:key" for attributes.
// The chosen language is kept in localStorage (wb.lang). Missing keys fall back to English, then to the key itself.
(function () {
  const KEY = 'wb.lang', RTL = ['ar', 'he', 'fa', 'ur'];
  const available = () => Object.keys(window.I18N_MESSAGES || {});
  const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const browser = () => ((navigator.language || 'en').split('-')[0]).toLowerCase();
  let current = null;
  function pick() { const want = stored() || browser(); return available().includes(want) ? want : 'en'; }
  function t(key, vars) {
    const msgs = (window.I18N_MESSAGES || {}), order = [current, 'en'];
    let s = key; for (const l of order) { if (msgs[l] && msgs[l][key] !== undefined) { s = msgs[l][key]; break; } }
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return s;
  }
  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(',').forEach(pair => { const [attr, key] = pair.split(':').map(x => x.trim()); if (attr && key) el.setAttribute(attr, t(key)); });
    });
  }
  function setLang(code) {
    if (!available().includes(code)) return false;
    try { localStorage.setItem(KEY, code); } catch {}
    current = code; document.documentElement.lang = code; document.documentElement.dir = RTL.includes(code) ? 'rtl' : 'ltr';
    apply(); document.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: code } }));
    return true;
  }
  function languagePicker() {
    const sel = document.createElement('select'); sel.className = 'lang-pick'; sel.setAttribute('aria-label', t('lang.choose'));
    available().forEach(code => { const o = document.createElement('option'); o.value = code; o.textContent = (window.I18N_MESSAGES[code]['lang.name'] || code); if (code === current) o.selected = true; sel.appendChild(o); });
    sel.addEventListener('change', () => setLang(sel.value));
    return sel;
  }
  window.I18N = { t, apply, setLang, languagePicker, current: () => current, available };
  function start() { current = pick(); document.documentElement.lang = current; document.documentElement.dir = RTL.includes(current) ? 'rtl' : 'ltr'; }
  start();
  document.addEventListener('DOMContentLoaded', () => {
    start(); apply();
    const nav = document.querySelector('.top nav'), slot = document.querySelector('[data-langslot]');
    if (available().length > 1) { if (nav) nav.prepend(languagePicker()); else if (slot) slot.appendChild(languagePicker()); }
  });
})();
