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

const testimonialsTrigger = document.querySelector('[data-testimonials-trigger]');
const testimonialsSection = document.querySelector('[data-testimonials-section]');

async function loadTestimonials() {
  if (!testimonialsTrigger || !testimonialsSection) return;

  const status = testimonialsSection.querySelector('[data-testimonials-status]');
  const slider = testimonialsSection.querySelector('[data-testimonials-slider]');
  const wrapper = testimonialsSection.querySelector('[data-testimonials-wrapper]');

  try {
    const response = await fetch('data.json');
    if (!response.ok) throw new Error(`data.json responded with ${response.status}`);

    const data = await response.json();
    if (!Array.isArray(data.testimonials)) return;

    const testimonials = data.testimonials.filter(
      (item) => typeof item.name === 'string' && item.name.trim()
        && typeof item.text === 'string' && item.text.trim()
    );

    if (testimonials.length === 0) return;

    testimonials.forEach((testimonial) => {
      const slide = document.createElement('div');
      slide.className = 'swiper-slide h-auto';

      const card = document.createElement('article');
      card.className = 'h-full rounded-2xl border border-ink/10 bg-canvas p-6 shadow-soft dark:border-dark-ink/10 dark:bg-dark-canvas sm:p-8';

      const quote = document.createElement('blockquote');
      quote.className = 'flex h-full flex-col justify-between gap-6';

      const text = document.createElement('p');
      text.className = 'text-lg text-ink/85 dark:text-dark-ink/85';
      text.textContent = `“${testimonial.text.trim()}”`;

      const name = document.createElement('footer');
      name.className = 'font-semibold text-accent dark:text-dark-accent';
      name.textContent = testimonial.name.trim();

      quote.append(text, name);
      card.append(quote);
      slide.append(card);
      wrapper.append(slide);
    });

    const swiperStyles = document.createElement('link');
    swiperStyles.rel = 'stylesheet';
    swiperStyles.href = 'https://cdn.jsdelivr.net/npm/swiper@11.2.10/swiper-bundle.min.css';
    swiperStyles.integrity = 'sha384-gAPqlBuTCdtVcYt9ocMOYWrnBZ4XSL6q+4eXqwNycOr4iFczhNKtnYhF3NEXJM51';
    swiperStyles.crossOrigin = 'anonymous';

    const swiperScript = document.createElement('script');
    swiperScript.src = 'https://cdn.jsdelivr.net/npm/swiper@11.2.10/swiper-bundle.min.js';
    swiperScript.integrity = 'sha384-2UI1PfnXFjVMQ7/ZDEF70CR943oH3v6uZrFQGGqJYlvhh4g6z6uVktxYbOlAczav';
    swiperScript.crossOrigin = 'anonymous';
    swiperScript.async = true;

    await Promise.all([
      new Promise((resolve, reject) => {
        swiperStyles.addEventListener('load', resolve, { once: true });
        swiperStyles.addEventListener('error', reject, { once: true });
        document.head.append(swiperStyles);
      }),
      new Promise((resolve, reject) => {
        swiperScript.addEventListener('load', resolve, { once: true });
        swiperScript.addEventListener('error', reject, { once: true });
        document.head.append(swiperScript);
      })
    ]);

    status.hidden = true;
    slider.hidden = false;
    slider.classList.remove('hidden');
    testimonialsSection.hidden = false;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const autoplayToggle = testimonialsSection.querySelector('[data-testimonials-autoplay-toggle]');
    const autoplayIcon = autoplayToggle.querySelector('[data-autoplay-icon]');
    const swiperElement = testimonialsSection.querySelector('[data-testimonials-swiper]');
    const autoplayOptions = {
      delay: 5000,
      disableOnInteraction: false
    };
    const swiper = new window.Swiper(swiperElement, {
      slidesPerView: 1,
      spaceBetween: 16,
      speed: reducedMotion ? 0 : 300,
      watchOverflow: true,
      watchSlidesProgress: true,
      rewind: true,
      autoplay: reducedMotion ? false : autoplayOptions,
      keyboard: {
        enabled: true,
        onlyInViewport: true
      },
      navigation: {
        prevEl: '[data-testimonials-prev]',
        nextEl: '[data-testimonials-next]'
      },
      pagination: {
        el: '[data-testimonials-pagination]',
        clickable: true,
        renderBullet(index, className) {
          return `<button class="${className}" type="button" aria-label="Перейти до відгуку ${index + 1}"></button>`;
        }
      },
      a11y: {
        prevSlideMessage: 'Попередній відгук',
        nextSlideMessage: 'Наступний відгук',
        paginationBulletMessage: 'Перейти до відгуку {{index}}',
        slideLabelMessage: 'Відгук {{index}} з {{slidesLength}}'
      },
      breakpoints: {
        640: {
          slidesPerView: 2,
          spaceBetween: 20
        },
        1024: {
          slidesPerView: 3,
          spaceBetween: 24
        }
      }
    });

    let manuallyPaused = false;
    let isHovered = false;
    let hasFocus = false;

    function updateAutoplayButton() {
      const isRunning = swiper.autoplay.running && !manuallyPaused;
      autoplayToggle.setAttribute('aria-pressed', String(manuallyPaused));
      autoplayToggle.setAttribute(
        'aria-label',
        isRunning ? 'Зупинити автопрокрутку' : 'Відновити автопрокрутку'
      );
      autoplayIcon.setAttribute(
        'd',
        isRunning ? 'M8 5v14M16 5v14' : 'm8 5 11 7-11 7z'
      );
    }

    function updateLiveRegion() {
      wrapper.setAttribute('aria-live', swiper.autoplay.running ? 'off' : 'polite');
    }

    function updateSlideVisibility() {
      swiper.slides.forEach((slide) => {
        slide.setAttribute('aria-hidden', String(!slide.classList.contains('swiper-slide-visible')));
      });
    }

    function syncTemporaryPause() {
      if (!swiper.autoplay.running || manuallyPaused) return;

      if (isHovered || hasFocus) {
        swiper.autoplay.pause();
      } else {
        swiper.autoplay.resume();
      }
      updateLiveRegion();
    }

    autoplayToggle.hidden = reducedMotion;
    autoplayToggle.classList.toggle('hidden', reducedMotion);
    autoplayToggle.addEventListener('click', () => {
      manuallyPaused = !manuallyPaused;

      if (manuallyPaused) {
        swiper.autoplay.stop();
      } else {
        swiper.autoplay.start();
      }

      syncTemporaryPause();
      updateAutoplayButton();
      updateLiveRegion();
    });

    slider.addEventListener('mouseenter', () => {
      isHovered = true;
      syncTemporaryPause();
    });
    slider.addEventListener('mouseleave', () => {
      isHovered = false;
      syncTemporaryPause();
    });
    slider.addEventListener('focusin', () => {
      hasFocus = true;
      syncTemporaryPause();
    });
    slider.addEventListener('focusout', (event) => {
      if (!slider.contains(event.relatedTarget)) {
        hasFocus = false;
        syncTemporaryPause();
      }
    });

    for (const eventName of ['autoplayStart', 'autoplayStop', 'autoplayPause', 'autoplayResume']) {
      swiper.on(eventName, updateLiveRegion);
    }
    for (const eventName of ['slidesUpdated', 'slideChangeTransitionEnd', 'resize', 'breakpoint']) {
      swiper.on(eventName, updateSlideVisibility);
    }

    updateAutoplayButton();
    updateLiveRegion();
    updateSlideVisibility();
  } catch (error) {
    console.error('Не вдалося завантажити відгуки клієнтів.', error);
    status.textContent = 'Не вдалося завантажити відгуки.';
    testimonialsSection.hidden = false;
  }
}

if (testimonialsTrigger && 'IntersectionObserver' in window) {
  const testimonialsObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      testimonialsObserver.disconnect();
      loadTestimonials();
    }
  }, { rootMargin: '300px 0px' });
  testimonialsObserver.observe(testimonialsTrigger);
} else if (testimonialsTrigger) {
  loadTestimonials();
}
