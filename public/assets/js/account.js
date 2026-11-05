(async () => {
  if (!(await requireLogin())) return;
  const f = document.getElementById('del'), msg = f.querySelector('.msg');
  f.addEventListener('submit', async e => {
    e.preventDefault(); msg.textContent = '';
    if (f.elements.word.value.trim() !== 'DELETE') { msg.textContent = 'Type DELETE in capital letters to confirm.'; return; }
    try { await api('deleteAccount', {}); location.href = '/?deleted=1'; } catch (err) { msg.textContent = err.message; }
  });
})();
