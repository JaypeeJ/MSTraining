// Shared shell for the Phase 3 simulators: title bar, tabs, ribbon, body, status bar, modal dialog.
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  // Shared translator. Each simulator registers its labels in window.UI_WORDS; visible text is swapped when the markup is drawn.
  function localise(html) {
    if (!window.I18N) return String(html);
    const W = window.UI_WORDS || {}, T = (k) => I18N.t(k);
    return String(html)
      .replace(/>([^<>]+)</g, (m, w) => { const k = w.trim(); return W[k] ? '>' + T(W[k]) + '<' : m; })
      .replace(/(placeholder|title|aria-label)="([^"]+)"/g, (m, a, v) => (W[v] ? a + '="' + T(W[v]) + '"' : m));
  }
  if (typeof window !== 'undefined') window.AppUI_localise = localise;
  function shell(root, o) {
    root.innerHTML = localise(`<div class="app" style="--c:${o.color}"><div class="app-title"><b>${esc(o.name)}</b></div>
      <div class="app-tabs">${o.tabs.map((t, i) => `<button class="${i === o.on ? 'on' : ''}" data-tab="${t}">${window.I18N ? I18N.t('tab.' + t.toLowerCase().replace(/[^a-z]/g, '')) : t}</button>`).join('')}</div>
      <div class="app-ribbon">${o.ribbon || ''}</div><div class="app-body">${o.body}</div>
      <div class="app-status"><span class="rd">Ready</span><span class="tip">${esc(o.tip || '')}</span></div><div class="app-dlg" hidden></div></div>`);
    const app = root.firstChild, dlg = app.querySelector('.app-dlg');
    const tr = m => { const W = (typeof window !== 'undefined' && window.UI_WORDS) || {}; return window.I18N && W[m] ? I18N.t(W[m]) : m; };
    app.flash = m => { const r = app.querySelector('.rd'); r.textContent = tr(m); clearTimeout(app._t); app._t = setTimeout(() => (r.textContent = tr('Ready')), 1800); };
    app.querySelector('.app-tabs').addEventListener('click', e => { const t = e.target.dataset.tab; if (t && t !== o.tabs[o.on]) app.flash(window.I18N ? I18N.t('ui.tabNotNeeded', { tab: tr(t) }) : `The ${t} tab isn't needed in this lesson`); });
    app.dialog = html => { dlg.innerHTML = `<div class="box" role="dialog">${localise(html)}</div>`; dlg.hidden = false; const f = dlg.querySelector('input,select,textarea,button'); if (f) f.focus(); return dlg; };
    app.close = () => { dlg.hidden = true; dlg.innerHTML = ''; };
    dlg.addEventListener('click', e => { if (e.target.closest('[data-close]')) app.close(); });
    dlg.addEventListener('keydown', e => { if (e.key === 'Escape') app.close(); });
    return app;
  }
  window.AppUI = { shell, esc };
})();
