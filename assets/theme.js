// Light/dark toggle. Loaded in <head> without defer so a saved choice is applied
// before first paint (no flash of the wrong theme). With no saved choice the
// OS setting decides, via light-dark() in styles.css.
(function () {
  const root = document.documentElement;

  function readSavedTheme() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }

  function saveTheme(theme) {
    try { localStorage.setItem('theme', theme); } catch (e) { /* private mode: choice lasts this page only */ }
  }

  const saved = readSavedTheme();
  if (saved === 'light' || saved === 'dark') {
    root.dataset.theme = saved;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const toggle = document.getElementById('themeToggle');
    if (!toggle) return;

    toggle.addEventListener('click', function () {
      const osPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const current = root.dataset.theme || (osPrefersDark ? 'dark' : 'light');
      const next = current === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      saveTheme(next);
    });
  });
})();
