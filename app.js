(() => {
  'use strict';

  const PRICE_MATRIX = [
    { radius: 'R12-15', label: 'R12–15', wheelsSedan: 6000, wheelsSuv: 6000, tiresSedan: 7000, tiresSuv: 8000 },
    { radius: 'R16',    label: 'R16',    wheelsSedan: 6300, wheelsSuv: 6200, tiresSedan: 7500, tiresSuv: 8500 },
    { radius: 'R17',    label: 'R17',    wheelsSedan: 6600, wheelsSuv: 6400, tiresSedan: 8000, tiresSuv: 9000 },
    { radius: 'R18',    label: 'R18',    wheelsSedan: 6800, wheelsSuv: 6700, tiresSedan: 8500, tiresSuv: 9500 },
    { radius: 'R19',    label: 'R19',    wheelsSedan: 7000, wheelsSuv: 7000, tiresSedan: 9500, tiresSuv: 10000 },
    { radius: 'R20',    label: 'R20',    wheelsSedan: 7400, wheelsSuv: 7500, tiresSedan: 10000, tiresSuv: 11000 },
    { radius: 'R21',    label: 'R21',    wheelsSedan: 7800, wheelsSuv: 8000, tiresSedan: 11000, tiresSuv: 12000 },
    { radius: 'R22',    label: 'R22',    wheelsSedan: 8000, wheelsSuv: 8500, tiresSedan: 12000, tiresSuv: 13500 }
  ];

  const SURCHARGES = {
    lowProfile: 2000,
    runFlat: 2500,
    urgentMin: 5000
  };

  const REVIEWS = [
    {
      author: 'Рамин Зейналов',
      date: '15 декабря',
      text: 'Прекрасный шиномонтаж, очень вежливый и отзывчивый работник, сделал все как полагается, еще дал рекомендации по эксплуатации.'
    },
    {
      author: 'Азиз Охунов',
      date: '10 декабря',
      text: 'Все четко, вежливый персонал.'
    },
    {
      author: 'Сергей С.',
      date: '8 декабря',
      text: 'Работают. Все делают.'
    },
    {
      author: 'Александр Левковский',
      date: '2 декабря',
      text: 'Все понравилось, рекомендую!'
    },
    {
      author: 'Дмитрий Сергеев',
      date: '27 ноября',
      text: 'Замечательная шиномонтажка, делают отлично и недорого, мне все понравилось, спасибо огромное хорошим людям.'
    },
    {
      author: 'Дмитрий Т.',
      date: '23 ноября',
      text: 'Отличная шиномонтажка. Очень оперативно все сделали, дали пару советов по поводу шин на будущее. Рекомендую.'
    },
    {
      author: 'Olga M',
      date: '20 ноября',
      text: 'Ребята красавчики, быстро, качественно переобули машинку, спасибо Вам!'
    },
    {
      author: 'Денис Лютков',
      date: '20 ноября',
      text: 'Супер место. Очень удобно находится, очень доброжелательный персонал.'
    },
    {
      author: 'Иван Абрамов',
      date: '16 ноября',
      text: 'Приветливый персонал, свою работу знает! Приехал после переобувки от дилера, был дисбаланс колес, все поправили, машинка едет идеально! Советую всем данный шиномонтаж!'
    },
    {
      author: 'Сергей Володин',
      date: '15 ноября',
      text: 'Отличные ребята, огромное им спасибо, хороший шиномонтаж.'
    }
  ];

  const state = {
    carType: 'sedan',   // 'sedan' | 'suv'
    workType: 'wheels', // 'wheels' | 'tires' | 'urgent'
    radius: 'R16',
    lowProfile: false,
    runFlat: false,
    showAllReviews: false,
    lastSummaryText: ''
  };

  function formatRub(val) {
    return `${val.toLocaleString('ru-RU')} ₽`;
  }

  function getCarLabel(type) {
    return type === 'sedan'
      ? 'Легковой (седан, хэтчбэк, универсал)'
      : 'Кроссовер / Внедорожник / Микроавтобус';
  }

  function getWorkLabel(type) {
    if (type === 'wheels') return 'Замена колёс в сборе';
    if (type === 'tires') return 'Замена шин (перебортировка)';
    return 'Срочный выезд и ремонт';
  }

  function calculateEstimate() {
    const row = PRICE_MATRIX.find((r) => r.radius === state.radius) || PRICE_MATRIX[1];
    const extraLow = state.lowProfile ? SURCHARGES.lowProfile : 0;
    const extraRunFlat = state.runFlat ? SURCHARGES.runFlat : 0;
    const lines = [];

    if (state.workType === 'urgent') {
      const total = SURCHARGES.urgentMin + extraLow + extraRunFlat;
      lines.push({ label: 'Выезд мастера (включён в минимум)', value: '2 500 ₽' });
      lines.push({ label: 'Минимальный объём работ на месте', value: 'от 2 500 ₽' });
      if (extraLow) lines.push({ label: 'Доплата: профиль ниже 45', value: `+${formatRub(extraLow)}` });
      if (extraRunFlat) lines.push({ label: 'Доплата: шины RunFlat', value: `+${formatRub(extraRunFlat)}` });

      return {
        isFrom: true,
        total,
        displayTotal: `от ${formatRub(total)}`,
        meta: `${getCarLabel(state.carType)} • ${getWorkLabel(state.workType)}`,
        lines,
        radiusLabel: row.label
      };
    }

    const key = state.workType === 'wheels'
      ? (state.carType === 'sedan' ? 'wheelsSedan' : 'wheelsSuv')
      : (state.carType === 'sedan' ? 'tiresSedan' : 'tiresSuv');

    const basePrice = row[key];
    const total = basePrice + extraLow + extraRunFlat;

    lines.push({
      label: `${getWorkLabel(state.workType)} (${row.label}, выезд включён)`,
      value: formatRub(basePrice)
    });
    if (extraLow) lines.push({ label: 'Доплата: профиль ниже 45', value: `+${formatRub(extraLow)}` });
    if (extraRunFlat) lines.push({ label: 'Доплата: шины RunFlat', value: `+${formatRub(extraRunFlat)}` });

    return {
      isFrom: false,
      total,
      displayTotal: formatRub(total),
      meta: `${state.carType === 'sedan' ? 'Легковой' : 'Кроссовер / Внедорожник'} • ${getWorkLabel(state.workType)} • ${row.label}`,
      lines,
      radiusLabel: row.label
    };
  }

  function buildCalcTelegramText(est) {
    const extras = [];
    if (state.lowProfile) extras.push('профиль ниже 45 (+2 000 ₽)');
    if (state.runFlat) extras.push('RunFlat (+2 500 ₽)');

    const parts = [
      'Здравствуйте! Хочу заказать выездной шиномонтаж.',
      `Автомобиль: ${getCarLabel(state.carType)}`,
      `Услуга: ${getWorkLabel(state.workType)}`
    ];

    if (state.workType !== 'urgent') {
      parts.push(`Радиус колёс: ${est.radiusLabel}`);
    }
    if (extras.length) {
      parts.push(`Дополнительно: ${extras.join(', ')}`);
    }
    parts.push(`Расчёт по сайту: ${est.displayTotal} (выезд включён)`);
    return parts.join('\n');
  }

  function renderCalculator() {
    const est = calculateEstimate();

    document.querySelectorAll('[data-car]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.car === state.carType);
    });

    document.querySelectorAll('[data-work]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.work === state.workType);
    });

    document.querySelectorAll('[data-radius]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.radius === state.radius);
    });

    const radiusGroup = document.getElementById('calc-radius-group');
    const radiusHint = document.getElementById('calc-radius-hint');
    const isUrgent = state.workType === 'urgent';
    radiusGroup.classList.toggle('is-disabled', isUrgent);
    radiusHint.textContent = isUrgent
      ? 'Для срочного выезда радиус не обязателен'
      : 'Выберите радиус R12–R22';
    document.querySelectorAll('[data-radius]').forEach((btn) => {
      btn.disabled = isUrgent;
    });

    document.getElementById('calc-total').textContent = est.displayTotal;
    document.getElementById('calc-meta').textContent = est.meta;

    const breakdownEl = document.getElementById('calc-breakdown');
    breakdownEl.innerHTML = est.lines
      .map((item) => `<li><span>${item.label}</span><strong>${item.value}</strong></li>`)
      .join('');

    const tgText = buildCalcTelegramText(est);
    state.lastSummaryText = tgText;
    const tgBtn = document.getElementById('calc-tg-btn');
    tgBtn.href = `https://t.me/TireTeam?text=${encodeURIComponent(tgText)}`;

    syncMatrixHighlight();
  }

  function renderPriceMatrix() {
    const tbody = document.getElementById('price-matrix-body');
    tbody.innerHTML = PRICE_MATRIX.map((row) => `
      <tr data-matrix-radius="${row.radius}">
        <td>${row.label}</td>
        <td>${formatRub(row.wheelsSedan)}</td>
        <td>${formatRub(row.wheelsSuv)}</td>
        <td>${formatRub(row.tiresSedan)}</td>
        <td>${formatRub(row.tiresSuv)}</td>
        <td class="col-action">
          <button type="button" class="btn btn--outline btn--sm" data-pick-radius="${row.radius}">В калькулятор</button>
        </td>
      </tr>
    `).join('');

    tbody.addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-matrix-radius]');
      if (!tr) return;
      state.radius = tr.dataset.matrixRadius;
      if (state.workType === 'urgent') {
        state.workType = 'wheels';
      }
      renderCalculator();

      if (e.target.closest('[data-pick-radius]')) {
        document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
      }
    });

    syncMatrixHighlight();
  }

  function syncMatrixHighlight() {
    document.querySelectorAll('#price-matrix-body tr').forEach((tr) => {
      tr.classList.toggle('is-selected', tr.dataset.matrixRadius === state.radius);
    });
  }

  function renderReviews() {
    const grid = document.getElementById('reviews-grid');
    const toggleBtn = document.getElementById('toggle-reviews-btn');
    const list = state.showAllReviews ? REVIEWS : REVIEWS.slice(0, 6);

    grid.innerHTML = list.map((rev) => `
      <article class="review-card">
        <div class="review-card__top">
          <strong class="review-card__author">${rev.author}</strong>
          <span class="review-card__date">${rev.date}</span>
        </div>
        <div class="review-card__stars" aria-label="5 из 5 звёзд">★★★★★</div>
        <p class="review-card__text">${rev.text}</p>
      </article>
    `).join('');

    if (REVIEWS.length <= 6) {
      toggleBtn.hidden = true;
    } else {
      toggleBtn.hidden = false;
      toggleBtn.textContent = state.showAllReviews
        ? 'Скрыть часть отзывов'
        : `Показать ещё отзывы (${REVIEWS.length - 6})`;
    }
  }

  function initTabsAndFilters() {
    const serviceFilters = document.getElementById('service-filters');
    serviceFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      const filter = btn.dataset.filter;

      serviceFilters.querySelectorAll('.filter-tab').forEach((t) => {
        const active = t === btn;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      document.querySelectorAll('#services-grid .service-card').forEach((card) => {
        card.hidden = filter !== 'all' && card.dataset.category !== filter;
      });
    });

    function switchPriceTab(panelName) {
      document.querySelectorAll('.price-tab').forEach((tab) => {
        const active = tab.dataset.pricePanel === panelName;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      document.getElementById('price-panel-mobile').hidden = panelName !== 'mobile';
      document.getElementById('price-panel-box').hidden = panelName !== 'box';
    }

    document.querySelectorAll('.price-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchPriceTab(tab.dataset.pricePanel));
    });

    document.querySelectorAll('[data-price-tab]').forEach((link) => {
      link.addEventListener('click', () => switchPriceTab(link.dataset.priceTab));
    });
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  function initModal() {
    const backdrop = document.getElementById('booking-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const form = document.getElementById('booking-form');
    const resultBox = document.getElementById('booking-result');
    const calcNote = document.getElementById('modal-calc-note');
    const modeSelect = document.getElementById('book-mode');
    const serviceSelect = document.getElementById('book-service');
    const carInput = document.getElementById('book-car');
    const placeInput = document.getElementById('book-place');
    const nameInput = document.getElementById('book-name');
    const contactInput = document.getElementById('book-contact');
    const summaryPre = document.getElementById('booking-summary-text');
    const tgSendBtn = document.getElementById('booking-tg-send');
    const copyBtn = document.getElementById('booking-copy-btn');
    const editBtn = document.getElementById('booking-edit-btn');

    let activeCalcEstimate = null;

    function openModal({ service = 'Выездной шиномонтаж', mode = 'Выездной', fromCalculator = false } = {}) {
      form.hidden = false;
      resultBox.hidden = true;
      modeSelect.value = mode;
      serviceSelect.value = service;

      if (fromCalculator) {
        const est = calculateEstimate();
        activeCalcEstimate = est;
        const extras = [];
        if (state.lowProfile) extras.push('профиль <45');
        if (state.runFlat) extras.push('RunFlat');

        carInput.value = `${state.carType === 'sedan' ? 'Легковой' : 'Кроссовер/Внедорожник'}, ${est.radiusLabel}${extras.length ? ` (${extras.join(', ')})` : ''}`;
        calcNote.hidden = false;
        calcNote.textContent = `Расчёт из калькулятора: ${getWorkLabel(state.workType)} — ${est.displayTotal} (выезд включён).`;
      } else {
        activeCalcEstimate = null;
        calcNote.hidden = true;
      }

      if (mode === 'В боксе') {
        placeInput.placeholder = 'Желаемое время визита (круглосуточно)';
      } else {
        placeInput.placeholder = 'Адрес выезда в Москве (улица, дом)';
      }

      backdrop.hidden = false;
      document.body.style.overflow = 'hidden';
      setTimeout(() => (carInput.value ? placeInput.focus() : carInput.focus()), 40);
    }

    function closeModal() {
      backdrop.hidden = true;
      document.body.style.overflow = '';
    }

    modeSelect.addEventListener('change', () => {
      placeInput.placeholder = modeSelect.value === 'В боксе'
        ? 'Желаемое время визита (круглосуточно)'
        : 'Адрес выезда в Москве (улица, дом)';
    });

    document.getElementById('calc-modal-btn').addEventListener('click', () => {
      openModal({ service: 'Выездной шиномонтаж', mode: 'Выездной', fromCalculator: true });
    });

    document.querySelectorAll('[data-book-service]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openModal({
          service: btn.dataset.bookService,
          mode: btn.dataset.bookMode || 'Выездной',
          fromCalculator: false
        });
      });
    });

    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !backdrop.hidden) closeModal();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const lines = [
        'Заявка в ШИНОМОНТАЖ 24',
        `Формат: ${modeSelect.value}`,
        `Услуга: ${serviceSelect.value}`,
        `Авто и колёса: ${carInput.value.trim()}`,
        `${modeSelect.value === 'В боксе' ? 'Время визита' : 'Адрес выезда'}: ${placeInput.value.trim()}`,
        `Имя: ${nameInput.value.trim()}`,
        `Контакт для связи: ${contactInput.value.trim()}`
      ];
      if (activeCalcEstimate) {
        lines.push(`Предварительный расчёт: ${activeCalcEstimate.displayTotal}`);
      }

      const text = lines.join('\n');
      summaryPre.textContent = text;
      tgSendBtn.href = `https://t.me/TireTeam?text=${encodeURIComponent(text)}`;
      form.hidden = true;
      resultBox.hidden = false;
    });

    editBtn.addEventListener('click', () => {
      resultBox.hidden = true;
      form.hidden = false;
    });

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(summaryPre.textContent);
        showToast('Текст заявки скопирован');
      } catch {
        showToast('Скопируйте текст заявки вручную');
      }
    });
  }

  function initMobileNav() {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav');

    btn.addEventListener('click', () => {
      const willOpen = drawer.hidden;
      drawer.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initCalculatorEvents() {
    document.querySelectorAll('[data-car]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.carType = btn.dataset.car;
        renderCalculator();
      });
    });

    document.querySelectorAll('[data-work]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.workType = btn.dataset.work;
        renderCalculator();
      });
    });

    document.querySelectorAll('[data-radius]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.radius = btn.dataset.radius;
        renderCalculator();
      });
    });

    document.getElementById('calc-low-profile').addEventListener('change', (e) => {
      state.lowProfile = e.target.checked;
      renderCalculator();
    });

    document.getElementById('calc-runflat').addEventListener('change', (e) => {
      state.runFlat = e.target.checked;
      renderCalculator();
    });

    document.getElementById('toggle-reviews-btn').addEventListener('click', () => {
      state.showAllReviews = !state.showAllReviews;
      renderReviews();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderPriceMatrix();
    renderCalculator();
    renderReviews();
    initCalculatorEvents();
    initTabsAndFilters();
    initModal();
    initMobileNav();
  });
})();
