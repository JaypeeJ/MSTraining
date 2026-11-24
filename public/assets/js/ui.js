// Shared shell for the Phase 3 simulators: title bar, tabs, ribbon, body, status bar, modal dialog.
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  function shell(root, o) {
    root.innerHTML = `<div class="app" style="--c:${o.color}"><div class="app-title"><b>${esc(o.name)}</b></div>
      <div class="app-tabs">${o.tabs.map((t, i) => `<button class="${i === o.on ? 'on' : ''}" data-tab="${t}">${window.I18N ? I18N.t('tab.' + t.toLowerCase().replace(/[^a-z]/g, '')) : t}</button>`).join('')}</div>
      <div class="app-ribbon">${o.ribbon || ''}</div><div class="app-body">${o.body}</div>
      <div class="app-status"><span class="rd">Ready</span><span class="tip">${esc(o.tip || '')}</span></div><div class="app-dlg" hidden></div></div>`;
    const app = root.firstChild, dlg = app.querySelector('.app-dlg');
    app.flash = m => { const r = app.querySelector('.rd'); r.textContent = m; clearTimeout(app._t); app._t = setTimeout(() => (r.textContent = 'Ready'), 1800); };
    app.querySelector('.app-tabs').addEventListener('click', e => { const t = e.target.dataset.tab; if (t && t !== o.tabs[o.on]) app.flash(`The ${t} tab isn't needed in this lesson`); });
    app.dialog = html => { dlg.innerHTML = `<div class="box" role="dialog">${html}</div>`; dlg.hidden = false; const f = dlg.querySelector('input,select,textarea,button'); if (f) f.focus(); return dlg; };
    app.close = () => { dlg.hidden = true; dlg.innerHTML = ''; };
    dlg.addEventListener('click', e => { if (e.target.closest('[data-close]')) app.close(); });
    dlg.addEventListener('keydown', e => { if (e.key === 'Escape') app.close(); });
    return app;
  }
  window.AppUI = { shell, esc };
})();
