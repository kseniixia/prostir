const featuredProjects = document.querySelector('[data-featured-projects]');

async function loadFeaturedProjects() {
  if (!featuredProjects) return;

  try {
    const response = await fetch('data.json');
    if (!response.ok) throw new Error(`data.json responded with ${response.status}`);

    const data = await response.json();
    if (!Array.isArray(data.projects)) throw new Error('Projects data is not an array');

    const projects = data.projects
      .filter((project) => project.cover)
      .slice(0, 3);

    featuredProjects.replaceChildren();

    projects.forEach((project) => {
      const article = document.createElement('article');
      const link = document.createElement('a');
      link.className = 'project-art no-underline';
      link.href = `portfolio.html#${project.id}`;

      const image = document.createElement('img');
      image.className = 'project-cover';
      image.src = project.cover;
      image.alt = `Інтер’єр проєкту «${project.title}»`;
      image.width = 1200;
      image.height = 675;
      image.loading = 'lazy';

      const text = document.createElement('div');
      const meta = document.createElement('p');
      meta.className = 'text-sm font-medium';
      meta.textContent = `${project.type} · ${project.area} м²`;

      const title = document.createElement('h3');
      title.className = 'mt-2 text-white';
      title.textContent = project.title;

      text.append(meta, title);
      link.append(image, text);
      article.append(link);
      featuredProjects.append(article);
    });
  } catch (error) {
    console.error('Не вдалося завантажити вибрані проєкти.', error);
    const message = document.createElement('p');
    message.className = 'text-sm text-error dark:text-dark-error';
    message.textContent = 'Не вдалося завантажити вибрані проєкти.';
    featuredProjects.replaceChildren(message);
  }
}

loadFeaturedProjects();
