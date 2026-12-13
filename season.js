// Before the first paint. No network request beyond this file, cookie or storage.
(() => {
  const month = new Date().getMonth();
  const season = ['winter', 'spring', 'summer', 'autumn'][Math.floor(((month + 1) % 12) / 3)];
  const root = document.documentElement;
  root.dataset.season = season;
  root.classList.add('js');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) {
    root.classList.add('motion-off');
  }
})();
