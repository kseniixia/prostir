// Ім’я: 2–50 літер української/латинської абетки з пробілом, апострофом або дефісом.
const NAME_PATTERN = /^[A-Za-zА-Яа-яІіЇїЄєҐґ][A-Za-zА-Яа-яІіЇїЄєҐґ '’ʼ-]{0,48}[A-Za-zА-Яа-яІіЇїЄєҐґ]$/u;
// Нормалізований телефон має містити код України та дев’ять цифр.
const PHONE_PATTERN = /^\+380\d{9}$/;
// Email має локальну частину, домен і крапку з доменною частиною.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Роздільники маски телефону, які прибираються перед перевіркою.
const PHONE_FORMATTING_PATTERN = /[\s()-]/g;
// Межі довжини імені та коментаря.
const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 50;
const COMMENT_MAX_LENGTH = 500;
// Український телефон складається з дев’яти цифр після +380.
const PHONE_LOCAL_DIGITS = 9;

const contactForm = document.querySelector('[data-contact-form]');

if (contactForm) {
  const fields = {
    name: contactForm.elements.namedItem('name'),
    phone: contactForm.elements.namedItem('phone'),
    email: contactForm.elements.namedItem('email'),
    comment: contactForm.elements.namedItem('comment'),
    consent: contactForm.elements.namedItem('consent')
  };
  const successMessage = contactForm.querySelector('[data-form-success]');
  const commentCount = contactForm.querySelector('[data-comment-count]');
  const errorElements = new Map(
    [...contactForm.querySelectorAll('[data-error-for]')].map((element) => [
      element.dataset.errorFor,
      element
    ])
  );
  let submitted = false;

  function setError(name, message) {
    const field = fields[name];
    const errorElement = errorElements.get(name);
    errorElement.textContent = message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function normalizePhone(value) {
    return value.replace(PHONE_FORMATTING_PATTERN, '');
  }

  function validateField(name) {
    const value = fields[name].value.trim();

    if (name === 'name') {
      if (!value) {
        setError(name, '⚠ Введіть ім’я.');
        return false;
      }
      if (value.length < NAME_MIN_LENGTH || value.length > NAME_MAX_LENGTH || !NAME_PATTERN.test(value)) {
        setError(name, '⚠ Введіть 2–50 літер; дозволені пробіл, апостроф і дефіс.');
        return false;
      }
    }

    if (name === 'phone') {
      if (!value) {
        setError(name, '⚠ Введіть номер телефону.');
        return false;
      }
      if (!PHONE_PATTERN.test(normalizePhone(value))) {
        setError(name, '⚠ Введіть номер у форматі +380 (XX) XXX-XX-XX.');
        return false;
      }
    }

    if (name === 'email' && value && !EMAIL_PATTERN.test(value)) {
      setError(name, '⚠ Перевірте email: приклад формату name@domain.tld.');
      return false;
    }

    if (name === 'comment' && fields.comment.value.length > COMMENT_MAX_LENGTH) {
      setError(name, `⚠ Скоротіть коментар до ${COMMENT_MAX_LENGTH} символів.`);
      return false;
    }

    if (name === 'consent' && !fields.consent.checked) {
      setError(name, '⚠ Потрібна згода на обробку даних.');
      return false;
    }

    setError(name, '');
    return true;
  }

  function formatPhone(value) {
    let digits = value.replace(/\D/g, '');

    if (digits.startsWith('380')) {
      digits = digits.slice(3);
    } else if (digits.startsWith('0')) {
      digits = digits.slice(1);
    }

    digits = digits.slice(0, PHONE_LOCAL_DIGITS);
    if (!digits) return '';

    const areaCode = digits.slice(0, 2);
    let formatted = `+380 (${areaCode}`;
    if (digits.length >= 2) formatted += ')';
    if (digits.length > 2) formatted += ` ${digits.slice(2, 5)}`;
    if (digits.length > 5) formatted += `-${digits.slice(5, 7)}`;
    if (digits.length > 7) formatted += `-${digits.slice(7, 9)}`;
    return formatted;
  }

  fields.phone.addEventListener('input', () => {
    const formatted = formatPhone(fields.phone.value);
    fields.phone.value = formatted;
    fields.phone.setSelectionRange(formatted.length, formatted.length);
    if (submitted || fields.phone.getAttribute('aria-invalid') === 'true') validateField('phone');
  });

  fields.comment.addEventListener('input', () => {
    commentCount.textContent = String(fields.comment.value.length);
    if (submitted || fields.comment.getAttribute('aria-invalid') === 'true') validateField('comment');
  });

  for (const name of ['name', 'email']) {
    fields[name].addEventListener('input', () => {
      if (submitted || fields[name].getAttribute('aria-invalid') === 'true') validateField(name);
    });
  }

  fields.consent.addEventListener('change', () => {
    if (submitted || fields.consent.getAttribute('aria-invalid') === 'true') validateField('consent');
  });

  for (const name of Object.keys(fields)) {
    fields[name].addEventListener('blur', () => validateField(name));
  }

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    submitted = true;
    successMessage.textContent = '';

    const invalidFields = Object.keys(fields).filter((name) => !validateField(name));
    if (invalidFields.length > 0) {
      fields[invalidFields[0]].focus();
      return;
    }

    successMessage.textContent =
      'Дякуємо! Заявку прийнято, ми зв’яжемося з вами найближчим часом.';
    contactForm.reset();
    commentCount.textContent = '0';
    submitted = false;
    Object.keys(fields).forEach((name) => setError(name, ''));
  });

  const searchParams = new URLSearchParams(window.location.search);
  const estimateValues = ['площа', 'тип', 'пакет', 'сума'].map((key) => searchParams.get(key));
  const estimateDetails = document.querySelector('[data-estimate-details]');
  const estimateLink = document.querySelector('[data-estimate-link]');

  if (estimateValues.every((value) => value?.trim())) {
    const [area, type, packageName, sum] = estimateValues;
    const list = document.createElement('dl');
    list.className = 'grid gap-2 text-sm';

    for (const [label, value] of [
      ['Площа', `${area} м²`],
      ['Тип приміщення', type],
      ['Пакет', packageName],
      ['Орієнтовна вартість', `${new Intl.NumberFormat('uk-UA').format(Number(sum))} грн`]
    ]) {
      const row = document.createElement('div');
      row.className = 'flex flex-wrap justify-between gap-x-4 gap-y-1';
      const term = document.createElement('dt');
      term.className = 'text-ink/65 dark:text-dark-ink/65';
      term.textContent = label;
      const detail = document.createElement('dd');
      detail.className = 'text-right font-medium';
      detail.textContent = value;
      row.append(term, detail);
      list.append(row);
    }

    estimateDetails.replaceChildren(list);
    estimateLink.textContent = 'Змінити';
  }
}
