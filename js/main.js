// =====================================================
// Скрипты интернет-магазина ShopProject
// =====================================================

const CART_KEY = 'shopproject-cart';    // ключ, под которым корзина хранится в localStorage
const FREE_DELIVERY_FROM = 10000;       // бесплатная доставка от этой суммы

// Цена с пробелами между разрядами: 54990 → «54 990 ₽»
function formatPrice(number) {
  return number.toLocaleString('ru-RU') + ' ₽';
}

// ---------- Корзина: чтение и сохранение ----------
// Корзина — массив объектов { id, name, price, image, qty }
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (error) {
    return []; // если хранилище недоступно, считаем корзину пустой
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    // хранилище недоступно — просто не сохраняем
  }
  updateCartCount();
  renderCart();
}

// Число товаров на кнопке «Корзина» в шапке
function updateCartCount() {
  const count = getCart().reduce(function (sum, item) {
    return sum + item.qty;
  }, 0);

  document.querySelectorAll('.header__cart-count').forEach(function (badge) {
    badge.textContent = count;
  });
}

function addToCart(product, qty) {
  const cart = getCart();
  const item = cart.find(function (cartItem) {
    return cartItem.id === product.id;
  });

  if (item) {
    item.qty += qty; // товар уже есть — увеличиваем количество
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: qty });
  }

  saveCart(cart);
  showToast(product.name + ' — в корзине');
}

function changeQty(id, delta) {
  const cart = getCart();
  cart.forEach(function (item) {
    if (item.id === id) {
      item.qty += delta;
    }
  });
  // товары с количеством 0 удаляем из корзины
  saveCart(cart.filter(function (item) {
    return item.qty > 0;
  }));
}

function removeFromCart(id) {
  saveCart(getCart().filter(function (item) {
    return item.id !== id;
  }));
}

// Всплывающее уведомление (компонент toast)
function showToast(text) {
  const toast = document.getElementById('cart-toast');
  toast.querySelector('.toast-body').textContent = text;
  bootstrap.Toast.getOrCreateInstance(toast).show();
}

// ---------- Клики по кнопкам (делегирование событий) ----------
// Один обработчик на весь документ ловит клики по всем кнопкам,
// даже по тем, которые main.js создаёт позже (товары в корзине)
document.addEventListener('click', function (event) {
  // «В корзину»: данные товара лежат в data-атрибутах кнопки
  const addButton = event.target.closest('[data-add-to-cart]');
  if (addButton) {
    const qtyInput = document.getElementById(addButton.dataset.qtyInput || '');
    const qty = qtyInput ? Math.max(1, Number(qtyInput.value) || 1) : 1;
    addToCart({
      id: addButton.dataset.addToCart,
      name: addButton.dataset.name,
      price: Number(addButton.dataset.price),
      image: addButton.dataset.image
    }, qty);
    return;
  }

  // − и + у количества на странице товара
  const stepButton = event.target.closest('[data-step]');
  if (stepButton) {
    const input = document.getElementById(stepButton.dataset.target);
    const value = Number(input.value) + Number(stepButton.dataset.step);
    input.value = Math.min(10, Math.max(1, value));
    return;
  }

  // − и + у товара в корзине
  const changeButton = event.target.closest('[data-change]');
  if (changeButton) {
    changeQty(changeButton.dataset.id, Number(changeButton.dataset.change));
    return;
  }

  // Удаление товара из корзины
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) {
    removeFromCart(removeButton.dataset.remove);
  }
});

// ---------- Страница корзины ----------
const cartList = document.getElementById('cart-list');
const deliverySelect = document.getElementById('delivery');

// Рисуем список товаров из корзины
function renderCart() {
  if (!cartList) return; // список есть только на странице корзины

  const cart = getCart();
  cartList.innerHTML = '';

  cart.forEach(function (item) {
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <img class="cart-item__image" src="${item.image}" alt="${item.name}">
      <div class="cart-item__info">
        <div class="cart-item__name">${item.name}</div>
        <div class="cart-item__price">${formatPrice(item.price)} за шт.</div>
      </div>
      <div class="input-group input-group-sm qty">
        <button class="btn btn--outline" type="button" data-change="-1" data-id="${item.id}" aria-label="Меньше">−</button>
        <span class="form-control">${item.qty}</span>
        <button class="btn btn--outline" type="button" data-change="1" data-id="${item.id}" aria-label="Больше">+</button>
      </div>
      <div class="cart-item__sum">${formatPrice(item.price * item.qty)}</div>
      <button class="btn btn--outline btn-sm rounded-circle" type="button" data-remove="${item.id}" aria-label="Удалить">
        <i class="bi bi-x-lg"></i>
      </button>`;
    cartList.appendChild(row);
  });

  document.getElementById('cart-empty').classList.toggle('d-none', cart.length > 0);
  updateSummary();
}

// Итог: товары + доставка (доставка бесплатна от FREE_DELIVERY_FROM)
function updateSummary() {
  const itemsSum = getCart().reduce(function (sum, item) {
    return sum + item.price * item.qty;
  }, 0);

  let delivery = Number(deliverySelect.selectedOptions[0].dataset.price);
  if (itemsSum === 0 || itemsSum >= FREE_DELIVERY_FROM) {
    delivery = 0;
  }

  document.getElementById('summary-items').textContent = formatPrice(itemsSum);
  document.getElementById('summary-delivery').textContent = delivery === 0 ? 'бесплатно' : formatPrice(delivery);
  document.getElementById('summary-total').textContent = formatPrice(itemsSum + delivery);
}

if (deliverySelect) {
  deliverySelect.addEventListener('change', updateSummary);
}

updateCartCount();
renderCart();

// ---------- Модальное окно быстрого просмотра ----------
// Перед открытием переносим в окно данные карточки, по кнопке которой кликнули
const productModal = document.getElementById('productModal');

if (productModal) {
  productModal.addEventListener('show.bs.modal', function (event) {
    const card = event.relatedTarget.closest('.product-card');
    const cardButton = card.querySelector('[data-add-to-cart]');
    const modalButton = productModal.querySelector('[data-add-to-cart]');
    const image = productModal.querySelector('[data-modal-image]');

    productModal.querySelector('.modal-title').textContent = card.querySelector('.card-title').textContent;
    productModal.querySelector('[data-modal-category]').textContent = card.querySelector('.product-card__category').textContent;
    productModal.querySelector('[data-modal-text]').textContent = card.querySelector('.card-text').textContent;
    productModal.querySelector('[data-modal-price]').textContent = formatPrice(Number(cardButton.dataset.price));
    image.src = cardButton.dataset.image;
    image.alt = cardButton.dataset.name;

    // Кнопка «В корзину» в окне получает те же data-атрибуты, что и в карточке
    Object.assign(modalButton.dataset, cardButton.dataset);
  });
}

// ---------- Фильтр, поиск и сортировка в каталоге ----------
const filter = document.getElementById('filter');
const productList = document.getElementById('product-list');

function applyFilter() {
  const search = filter.elements.search.value.trim().toLowerCase();
  const category = filter.elements.category.value;
  const maxPrice = Number(filter.elements.price.value);
  const sort = filter.elements.sort.value;
  const cards = Array.from(productList.children);
  let found = 0;

  document.getElementById('price-value').textContent = formatPrice(maxPrice);

  // Показываем только подходящие товары
  cards.forEach(function (card) {
    const show = card.dataset.name.includes(search) &&
      (category === 'all' || card.dataset.category === category) &&
      Number(card.dataset.price) <= maxPrice;
    card.classList.toggle('d-none', !show);
    if (show) found++;
  });

  // Сортируем: appendChild переносит карточку в конец списка
  cards.sort(function (a, b) {
    if (sort === 'cheap') return a.dataset.price - b.dataset.price;
    if (sort === 'expensive') return b.dataset.price - a.dataset.price;
    return b.dataset.popular - a.dataset.popular;
  });
  cards.forEach(function (card) {
    productList.appendChild(card);
  });

  document.getElementById('found').textContent = found;
  document.getElementById('filter-empty').classList.toggle('d-none', found > 0);
}

if (filter) {
  // Ссылка вида catalog.html#audio сразу выбирает категорию
  const categoryFromLink = filter.querySelector('input[name="category"][value="' + location.hash.slice(1) + '"]');
  if (categoryFromLink) {
    categoryFromLink.checked = true;
  }

  filter.addEventListener('input', applyFilter);
  // Событие reset срабатывает до сброса полей, поэтому ждём следующий шаг
  filter.addEventListener('reset', function () {
    setTimeout(applyFilter);
  });
  applyFilter();
}

// ---------- Проверка форм ----------
// Работает для всех форм с классом needs-validation
document.querySelectorAll('.needs-validation').forEach(function (form) {
  form.addEventListener('submit', function (event) {
    event.preventDefault(); // не даём странице перезагрузиться

    const successAlert = form.querySelector('.form__success');
    const errorAlert = form.querySelector('.form__error');
    // Заказ нельзя оформить с пустой корзиной
    const cartIsEmpty = form.id === 'order-form' && getCart().length === 0;

    if (form.checkValidity() && !cartIsEmpty) {
      successAlert.classList.remove('d-none');
      errorAlert.classList.add('d-none');
      form.reset();
      form.classList.remove('was-validated');
      if (form.id === 'order-form') {
        saveCart([]); // заказ оформлен — очищаем корзину
      }
    } else {
      // Bootstrap подсветит неправильные поля красным
      errorAlert.classList.remove('d-none');
      successAlert.classList.add('d-none');
      form.classList.add('was-validated');
    }
  });
});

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
