const projectCatalog = document.querySelector('[data-project-catalog]');

function createComparison(project) {
  const frame = document.createElement('div');
  frame.className = 'comparison-frame';
  frame.style.setProperty('--comparison-position', '50%');

  const afterImage = document.createElement('img');
  afterImage.src = project.after;
  afterImage.alt = `${project.title} — після`;
  afterImage.loading = 'lazy';
  afterImage.width = 1200;
  afterImage.height = 675;

  const beforeImage = document.createElement('img');
  beforeImage.className = 'comparison-before';
  beforeImage.src = project.before;
  beforeImage.alt = `${project.title} — до`;
  beforeImage.loading = 'lazy';
  beforeImage.width = 1200;
  beforeImage.height = 675;

  const beforeLabel = document.createElement('span');
  beforeLabel.className = 'comparison-label left-3';
  beforeLabel.textContent = 'До';

  const afterLabel = document.createElement('span');
  afterLabel.className = 'comparison-label right-3';
  afterLabel.textContent = 'Після';

  const range = document.createElement('input');
  range.className = 'comparison-range';
  range.type = 'range';
  range.min = '0';
  range.max = '100';
  range.value = '50';
  range.setAttribute('aria-label', `Порівняння до і після: ${project.title}`);
  range.addEventListener('input', () => {
    frame.style.setProperty('--comparison-position', `${range.value}%`);
  });

  const divider = document.createElement('div');
  divider.className = 'comparison-divider';
  divider.setAttribute('aria-hidden', 'true');

  const handle = document.createElement('span');
  handle.className = 'comparison-handle';
  divider.append(handle);
  frame.append(afterImage, beforeImage, beforeLabel, afterLabel, range, divider);

  return frame;
}

function createCover(project) {
  const link = document.createElement('a');
  link.className = 'project-art no-underline';
  link.href = project.cover;
  link.dataset.fancybox = 'portfolio';
  link.dataset.caption = project.title;
  link.setAttribute('aria-label', `Відкрити збільшене зображення: ${project.title}`);

  const image = document.createElement('img');
  image.className = 'project-cover';
  image.src = project.cover;
  image.alt = `Інтер’єр проєкту «${project.title}»`;
  image.width = 1200;
  image.height = 675;
  image.loading = 'lazy';

  link.append(image);
  return link;
}

function createProjectCard(project) {
  const article = document.createElement('article');
  article.className = 'surface-card flex h-full min-w-0 flex-col p-4 sm:p-5';
  article.id = project.id;

  const hasComparison =
    typeof project.before === 'string' &&
    project.before.trim() &&
    typeof project.after === 'string' &&
    project.after.trim();

  article.append(hasComparison ? createComparison(project) : createCover(project));

  const content = document.createElement('div');
  content.className = 'flex flex-1 flex-col px-1 pb-1 pt-5';

  const meta = document.createElement('p');
  meta.className = 'text-sm text-accent dark:text-dark-accent';
  meta.textContent = `${project.type} · ${project.area} м² · ${project.style}`;

  const heading = document.createElement('h2');
  heading.className = 'mt-2 text-2xl';
  heading.textContent = project.title;

  const description = document.createElement('p');
  description.className = 'mt-3 text-sm text-ink/75 dark:text-dark-ink/75';

  const beforeLabel = document.createElement('strong');
  beforeLabel.textContent = 'Було: ';
  description.append(beforeLabel, document.createTextNode(project.beforeDescription));

  const separator = document.createElement('span');
  separator.textContent = ' ';
  description.append(separator);

  const afterLabel = document.createElement('strong');
  afterLabel.textContent = 'Стало: ';
  description.append(afterLabel, document.createTextNode(project.afterDescription));

  const packageText = document.createElement('p');
  packageText.className = 'mt-3 text-xs text-ink/60 dark:text-dark-ink/60';
  packageText.textContent = `Пакет: ${project.package}`;

  content.append(meta, heading, description, packageText);
  article.append(content);

  return article;
}

async function loadProjects() {
  if (!projectCatalog) return;

  try {
    const response = await fetch('data.json');
    if (!response.ok) throw new Error(`data.json responded with ${response.status}`);

    const data = await response.json();
    if (!Array.isArray(data.projects)) throw new Error('Projects data is not an array');

    const projectsById = new Map(data.projects.map((project) => [project.id, project]));
    const orderedProjects = [
      'quiet-center',
      'light-home',
      'green-corner',
      'soft-studio'
    ].map((id) => projectsById.get(id)).filter(Boolean);

    projectCatalog.replaceChildren(...orderedProjects.map(createProjectCard));

    if (window.Fancybox) {
      let lightboxTrigger = null;

      projectCatalog.addEventListener('click', (event) => {
        const trigger = event.target.closest('[data-fancybox]');
        if (trigger) lightboxTrigger = trigger;
      }, true);

      window.Fancybox.bind('[data-fancybox="portfolio"]', {
        on: {
          destroy: () => {
            if (lightboxTrigger) {
              lightboxTrigger.focus();
              lightboxTrigger = null;
            }
          }
        }
      });

      document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !document.querySelector('.fancybox__container')) return;
        window.Fancybox.close();
        if (lightboxTrigger) {
          lightboxTrigger.focus();
          lightboxTrigger = null;
        }
      });
    }
  } catch (error) {
    console.error('Не вдалося завантажити проєкти портфоліо.', error);
    const message = document.createElement('p');
    message.className = 'text-sm text-error dark:text-dark-error';
    message.textContent = 'Не вдалося завантажити проєкти. Оновіть сторінку.';
    projectCatalog.replaceChildren(message);
  }
}

loadProjects();
