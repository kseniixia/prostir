const comparisonList = document.querySelector('[data-comparisons]');

function createComparison(project) {
  const card = document.createElement('article');
  card.className = 'comparison-card';

  const heading = document.createElement('h3');
  heading.className = 'mb-4';
  heading.textContent = project.title;

  const frame = document.createElement('div');
  frame.className = 'comparison-frame';
  frame.style.setProperty('--comparison-position', '50%');

  const afterImage = document.createElement('img');
  afterImage.src = project.after;
  afterImage.alt = `${project.title} — після`;
  afterImage.loading = 'lazy';

  const beforeImage = document.createElement('img');
  beforeImage.className = 'comparison-before';
  beforeImage.src = project.before;
  beforeImage.alt = `${project.title} — до`;
  beforeImage.loading = 'lazy';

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
  range.setAttribute('aria-label', 'Порівняння до і після');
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

  const details = document.createElement('div');
  details.className = 'mt-4 space-y-2 text-sm text-ink/75 dark:text-dark-ink/75';

  const projectMeta = document.createElement('p');
  projectMeta.className = 'font-medium text-accent dark:text-dark-accent';
  projectMeta.textContent = `${project.type} · ${project.area} м²`;
  details.append(projectMeta);

  for (const [label, description] of [
    ['Було:', project.beforeDescription],
    ['Стало:', project.afterDescription]
  ]) {
    if (typeof description !== 'string' || !description.trim()) continue;

    const line = document.createElement('p');
    const labelElement = document.createElement('strong');
    labelElement.textContent = `${label} `;
    line.append(labelElement, document.createTextNode(description));
    details.append(line);
  }

  card.append(heading, frame, details);
  return card;
}

async function loadComparisons() {
  if (!comparisonList) return;

  try {
    const response = await fetch('data.json');
    if (!response.ok) {
      throw new Error(`data.json responded with ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.projects)) {
      throw new Error('data.json does not contain a projects array');
    }

    const projects = data.projects.filter(
      (project) =>
        typeof project.before === 'string' &&
        project.before.trim() &&
        typeof project.after === 'string' &&
        project.after.trim()
    );

    if (projects.length === 0) {
      const emptyMessage = document.createElement('p');
      emptyMessage.className = 'text-sm text-ink/70 dark:text-dark-ink/70';
      emptyMessage.textContent = 'Поки немає проєктів для порівняння.';
      comparisonList.replaceChildren(emptyMessage);
      return;
    }

    comparisonList.replaceChildren(...projects.map(createComparison));
  } catch (error) {
    console.error('Не вдалося завантажити проєкти для порівняння.', error);
    const errorMessage = document.createElement('p');
    errorMessage.className = 'text-sm text-error dark:text-dark-error';
    errorMessage.textContent =
      'Не вдалося завантажити проєкти. Перевірте з’єднання та спробуйте оновити сторінку.';
    comparisonList.replaceChildren(errorMessage);
  }
}

loadComparisons();
