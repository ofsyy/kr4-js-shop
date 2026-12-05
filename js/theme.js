// Применяем сохранённую тему до первой отрисовки страницы.
function applyTheme(theme) {
  document.documentElement.dataset.bsTheme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#f7f5ef' : '#101112';
}
try { applyTheme(localStorage.getItem('shopproject-theme') === 'dark' ? 'dark' : 'light'); }
catch { applyTheme('light'); }
document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('.theme-button');
  function update() {
    const light = document.documentElement.dataset.bsTheme === 'light';
    button.textContent = light ? '☾' : '☀';
    button.title = light ? 'Включить тёмную тему' : 'Включить светлую тему';
    button.setAttribute('aria-pressed', String(!light));
  }
  button.addEventListener('click', () => {
    const theme = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    try { localStorage.setItem('shopproject-theme', theme); } catch {}
    update();
  });
  update();
});
