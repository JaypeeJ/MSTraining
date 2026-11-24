// Light/dark theme: follows the device setting until the visitor chooses, then remembers the choice.
(function () {
  const K = 'wb.theme', root = document.documentElement;
  const saved = () => { try { return localStorage.getItem(K); } catch { return null; } };
  const sys = () => (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.dataset.theme = saved() || sys();
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'theme-toggle';
    const paint = () => { const d = root.dataset.theme === 'dark'; b.setAttribute('aria-pressed', String(d)); b.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); b.textContent = d ? '☀ Light' : '☾ Dark'; };
    b.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(K, t); } catch {} root.dataset.theme = t; paint(); });
    paint(); const nav = document.querySelector('.top nav'); if (nav) nav.prepend(b); else { b.classList.add('floating'); document.body.appendChild(b); }
  });
})();
