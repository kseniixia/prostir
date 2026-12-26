const calculatorForm = document.querySelector('[data-cost-calculator]');

async function initCalculator() {
  if (!calculatorForm) return;

  const areaInput = calculatorForm.querySelector('#area-input');
  const typeSelect = calculatorForm.querySelector('#type-select');
  const packageSelect = calculatorForm.querySelector('#package-select');
  const areaError = calculatorForm.querySelector('[data-area-error]');
  const typeError = calculatorForm.querySelector('[data-type-error]');
  const packageError = calculatorForm.querySelector('[data-package-error]');
  const resultHint = document.querySelector('[data-calculation-hint]');
  const resultSum = document.querySelector('[data-calculation-sum]');
  const resultFormula = document.querySelector('[data-calculation-formula]');
  const applicationButton = document.querySelector('[data-application-button]');

  let packages = [];
  let typeTouched = false;
  let packageTouched = false;

  try {
    const response = await fetch('data.json');
    if (!response.ok) throw new Error(`data.json responded with ${response.status}`);

    const data = await response.json();
    if (!Array.isArray(data.packages)) throw new Error('Packages data is not an array');
    packages = data.packages;

    packages.forEach((item) => {
      const option = document.createElement('option');
      option.value = item.name;
      option.textContent = item.name;
      packageSelect.append(option);
    });
  } catch (error) {
    console.error('Не вдалося завантажити пакети для калькулятора.', error);
    packageError.textContent = '⚠ Не вдалося завантажити пакети';
    packageSelect.disabled = true;
  }

  function formatNumber(value) {
    return new Intl.NumberFormat('uk-UA', {
      maximumFractionDigits: 2
    }).format(value);
  }

  function validateArea(showEmpty = true) {
    const raw = areaInput.value.trim();

    if (!raw) {
      areaError.textContent = showEmpty ? '⚠ Введіть площу' : '';
      areaInput.setAttribute('aria-invalid', showEmpty ? 'true' : 'false');
      return null;
    }

    if (/^-\d/.test(raw) || /^0(?:[.,]0*)?$/.test(raw)) {
      areaError.textContent = '⚠ Площа має бути більше 0 і в межах 10–1000 м²';
      areaInput.setAttribute('aria-invalid', 'true');
      return null;
    }

    if (!/^\d+(?:[.,]\d+)?$/.test(raw)) {
      areaError.textContent = '⚠ Введіть число; дробову частину відокремте крапкою або комою';
      areaInput.setAttribute('aria-invalid', 'true');
      return null;
    }

    const area = Number(raw.replace(',', '.'));
    if (!Number.isFinite(area) || area < 10 || area > 1000) {
      areaError.textContent = '⚠ Площа має бути від 10 до 1000 м²';
      areaInput.setAttribute('aria-invalid', 'true');
      return null;
    }

    areaError.textContent = '';
    areaInput.setAttribute('aria-invalid', 'false');
    return area;
  }

  function validateSelections() {
    const typeMissing = !typeSelect.value;
    const packageMissing = !packageSelect.value;

    typeError.textContent = typeTouched && typeMissing ? '⚠ Оберіть тип приміщення' : '';
    packageError.textContent = packageTouched && packageMissing ? '⚠ Оберіть пакет' : '';
    typeSelect.setAttribute('aria-invalid', typeTouched && typeMissing ? 'true' : 'false');
    packageSelect.setAttribute('aria-invalid', packageTouched && packageMissing ? 'true' : 'false');

    return !typeMissing && !packageMissing;
  }

  function calculate() {
    const area = validateArea(false);
    const selectionsValid = validateSelections();
    const touchedArea = areaInput.value.trim() !== '';
    const hasAreaError = areaInput.getAttribute('aria-invalid') === 'true';

    if (!touchedArea) {
      areaError.textContent = '';
      areaInput.setAttribute('aria-invalid', 'false');
    }

    if (!area || !selectionsValid) {
      resultHint.classList.remove('hidden');
      resultHint.textContent = hasAreaError
        ? 'Виправте позначені поля'
        : 'Заповніть площу, тип приміщення та пакет';
      resultSum.classList.add('hidden');
      resultFormula.classList.add('hidden');
      applicationButton.disabled = true;
      applicationButton.removeAttribute('data-calculator-link');
      return;
    }

    const selectedPackage = packages.find((item) => item.name === packageSelect.value);
    if (!selectedPackage) {
      resultHint.textContent = 'Оберіть доступний пакет';
      applicationButton.disabled = true;
      return;
    }

    const rate = selectedPackage.rates[typeSelect.value];
    if (!Number.isFinite(rate)) {
      resultHint.textContent = 'Не вдалося визначити ставку';
      applicationButton.disabled = true;
      return;
    }

    const total = Math.round(area * rate);
    resultHint.classList.add('hidden');
    resultSum.textContent = `${formatNumber(total)} грн`;
    resultFormula.textContent = `${formatNumber(area)} м² × ${formatNumber(rate)} = ${formatNumber(total)} грн`;
    resultSum.classList.remove('hidden');
    resultFormula.classList.remove('hidden');
    applicationButton.disabled = false;
    applicationButton.dataset.calculatorLink = JSON.stringify({
      area: area.toString().replace('.', ','),
      type: typeSelect.value,
      package: packageSelect.value,
      sum: total.toString()
    });
  }

  areaInput.addEventListener('input', calculate);
  areaInput.addEventListener('blur', () => validateArea(true));
  typeSelect.addEventListener('change', () => {
    typeTouched = true;
    calculate();
  });
  packageSelect.addEventListener('change', () => {
    packageTouched = true;
    calculate();
  });

  applicationButton.addEventListener('click', () => {
    if (!applicationButton.dataset.calculatorLink) return;

    const values = JSON.parse(applicationButton.dataset.calculatorLink);
    const params = new URLSearchParams({
      площа: values.area,
      тип: values.type,
      пакет: values.package,
      сума: values.sum
    });
    window.location.href = `contact.html?${params.toString()}`;
  });

  calculate();
}

initCalculator();
