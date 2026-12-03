// ---------- Кнопка «Наверх» ----------
const toTopButton = document.querySelector('.to-top');

window.addEventListener('scroll', function () {
  toTopButton.classList.toggle('to-top--visible', window.scrollY > 400);
});

toTopButton.addEventListener('click', function () {
  window.scrollTo(0, 0);
});

// ---------- Плавное появление блоков ----------
// Системная настройка уменьшения движения отключает и CSS-, и JS-анимации.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const animatedBlocks = document.querySelectorAll('.section__title, .feature, .category-card, .product-card, .cta');
const counters = document.querySelectorAll('[data-count]');

// Без IntersectionObserver контент остаётся видимым, цифры — конечными.
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal--visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  animatedBlocks.forEach(function (block) {
    block.classList.add('reveal');
    revealObserver.observe(block);
  });

  const counterObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  });

  counters.forEach(function (counter) {
    counter.textContent = '0' + (counter.dataset.suffix || '');
    counterObserver.observe(counter);
  });

  // Если настройку поменяли уже на открытой странице, показываем всё сразу.
  reducedMotion.addEventListener('change', function (event) {
    if (event.matches) {
      revealObserver.disconnect();
      counterObserver.disconnect();
      animatedBlocks.forEach(function (block) { block.classList.add('reveal--visible'); });
      counters.forEach(function (counter) {
        counter.textContent = counter.dataset.count + (counter.dataset.suffix || '');
      });
    }
  });
}

// ---------- Счётчики цифр ----------
// requestAnimationFrame обновляет число перед следующим кадром браузера.
function animateCounter(counter) {
  const target = Number(counter.dataset.count);
  const suffix = counter.dataset.suffix || '';
  const duration = 1500;
  const start = performance.now();

  function step(now) {
    if (reducedMotion.matches) {
      counter.textContent = target + suffix;
      return;
    }
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // к концу счёт замедляется
    counter.textContent = Math.round(target * eased) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
