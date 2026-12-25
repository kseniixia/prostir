const root = document.documentElement;
const themeToggle = document.querySelector('[data-theme-toggle]');
const menuToggle = document.querySelector('[data-menu-toggle]');
const siteNav = document.querySelector('[data-site-nav]');
const desktopNav = window.matchMedia('(min-width: 768px)');

function getSavedTheme() {
  try {
    return localStorage.getItem('prostir-theme');
  } catch (error) {
    console.warn('Не вдалося прочитати збережену тему.', error);
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem('prostir-theme', theme);
  } catch (error) {
    console.warn('Не вдалося зберегти вибрану тему.', error);
  }
}

function setTheme(theme) {
  const isDark = theme === 'dark';
  root.classList.toggle('dark', isDark);
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute(
      'aria-label',
      isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'
    );
    themeToggle.querySelector('[data-theme-icon]').textContent = isDark ? '☼' : '◐';
  }
}

const savedTheme = getSavedTheme();
setTheme(savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

themeToggle?.addEventListener('click', () => {
  const nextTheme = root.classList.contains('dark') ? 'light' : 'dark';
  saveTheme(nextTheme);
  setTheme(nextTheme);
});

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
  if (!getSavedTheme()) {
    setTheme(event.matches ? 'dark' : 'light');
  }
});

function closeMenu() {
  if (!menuToggle || !siteNav || desktopNav.matches) return;
  siteNav.classList.add('hidden');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Відкрити меню');
}

menuToggle?.addEventListener('click', () => {
  if (!siteNav) return;
  const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isExpanded));
  menuToggle.setAttribute('aria-label', isExpanded ? 'Відкрити меню' : 'Закрити меню');
  siteNav.classList.toggle('hidden', isExpanded);
});

siteNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

desktopNav.addEventListener('change', (event) => {
  if (!menuToggle || !siteNav) return;
  if (event.matches) {
    siteNav.classList.remove('hidden');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Відкрити меню');
  } else {
    siteNav.classList.add('hidden');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Відкрити меню');
  }
});
