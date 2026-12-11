document.querySelectorAll('.nav-toggle').forEach((toggleBtn) => {
  toggleBtn.addEventListener('click', () => {
    const group = toggleBtn.closest('.nav-group');
    if (!group) return;
    const isOpen = group.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });
});
