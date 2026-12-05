// =====================================================
// Скрипты интернет-магазина ShopProject
// =====================================================

const CART_KEY = 'shopproject-cart';    // ключ, под которым корзина хранится в localStorage

// Цена с пробелами между разрядами: 54990 → «54 990 ₽»
function formatPrice(number) {
  return number.toLocaleString('ru-RU') + ' ₽';
}

// ---------- Корзина: чтение и сохранение ----------
// Сохраняем ID и количество, остальные данные читаем из каталога.
function getCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    if (!Array.isArray(saved)) return [];
    return saved.flatMap(item => {
      const product = products.find(p => p.id === item?.id);
      return product && Number.isSafeInteger(item.qty) && item.qty > 0 ? [{ ...product, qty: item.qty }] : [];
    });
  } catch (error) {
    return []; // если хранилище недоступно, считаем корзину пустой
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart.map(({ id, qty }) => ({ id, qty }))));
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
    cart.push({ id: product.id, qty });
  }

  saveCart(cart);
  showToast(product.title + ' — в корзине');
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
// даже по тем, которые JavaScript создаёт позже (товары в корзине)
document.addEventListener('click', function (event) {
  // Кнопка передаёт только ID. Цену и название берём из каталога.
  const addButton = event.target.closest('[data-add-to-cart]');
  if (addButton) {
    const product = products.find(item => item.id === addButton.dataset.addToCart);
    if (!product?.isAvailable) return;

    const qtyInput = document.getElementById(addButton.dataset.qtyInput || '');
    const qty = qtyInput ? Math.min(10, Math.max(1, Math.floor(Number(qtyInput.value)) || 1)) : 1;
    addToCart(product, qty);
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
let cartCalculator;

function quantityButton(item, delta) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn--outline';
  button.dataset.change = delta;
  button.dataset.id = item.id;
  button.setAttribute('aria-label', delta < 0 ? 'Меньше' : 'Больше');
  button.textContent = delta < 0 ? '−' : '+';
  return button;
}

// Рисуем список товаров из корзины
function renderCart() {
  if (!cartList || !cartCalculator) return;

  const cart = getCart();
  const totals = cartCalculator(cart, Number(deliverySelect.selectedOptions[0].dataset.price));
  cartList.replaceChildren();

  for (const [index, item] of cart.entries()) {
    const row = document.createElement('div');
    row.className = 'cart-item';

    const image = document.createElement('img');
    image.className = 'cart-item__image';
    image.src = item.image;
    image.alt = item.title;

    const info = document.createElement('div');
    info.className = 'cart-item__info';
    const title = document.createElement('div');
    title.className = 'cart-item__name';
    title.textContent = item.title;
    const price = document.createElement('div');
    price.className = 'cart-item__price';
    price.textContent = formatPrice(item.price) + ' за шт.';
    info.append(title, price);

    const controls = document.createElement('div');
    controls.className = 'input-group input-group-sm qty';
    const quantity = document.createElement('span');
    quantity.className = 'form-control';
    quantity.textContent = item.qty;
    controls.append(quantityButton(item, -1), quantity, quantityButton(item, 1));

    const sum = document.createElement('div');
    sum.className = 'cart-item__sum';
    sum.textContent = formatPrice(totals.lineTotals[index]);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn btn--outline btn-sm rounded-circle';
    remove.dataset.remove = item.id;
    remove.setAttribute('aria-label', 'Удалить ' + item.title);
    const icon = document.createElement('i');
    icon.className = 'bi bi-x-lg';
    icon.setAttribute('aria-hidden', 'true');
    remove.append(icon);

    row.append(image, info, controls, sum, remove);
    cartList.append(row);
  }

  document.getElementById('cart-empty').classList.toggle('d-none', cart.length > 0);
  updateSummary(totals);
}

// JavaScript выводит суммы, рассчитанные в Go.
function updateSummary(totals) {
  const progress = document.querySelector('.shipping-progress');
  progress.max = totals.freeDeliveryFrom;
  progress.value = totals.progress;
  document.querySelector('#shipping-hint').textContent = totals.remaining === 0
    ? 'Бесплатная доставка доступна' : 'До бесплатной доставки ' + formatPrice(totals.remaining);

  document.getElementById('summary-items').textContent = formatPrice(totals.subtotal);
  document.getElementById('summary-delivery').textContent = totals.delivery === 0 ? 'бесплатно' : formatPrice(totals.delivery);
  document.getElementById('summary-total').textContent = formatPrice(totals.total);
}

async function loadCartCalculator() {
  const orderButton = document.querySelector('button[form="order-form"]');
  try {
    const runtime = new Go();
    const response = await fetch('wasm/cart.wasm?v=1');
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), runtime.importObject);
    // Go запускает main и регистрирует функцию до перехода в ожидание.
    void runtime.run(instance);
    if (typeof window.shopCalculateCart !== 'function') throw new Error('Функция Go недоступна');

    cartCalculator = window.shopCalculateCart;
    renderCart();
    if (orderButton) orderButton.disabled = false;
  } catch (error) {
    cartCalculator = undefined;
    document.querySelector('#shipping-hint').textContent = 'Не удалось загрузить расчёт корзины. Обновите страницу.';
    console.error('Ошибка модуля корзины', error);
  }
}

if (deliverySelect) {
  try {
    const saved = sessionStorage.getItem('shop-delivery');
    if (Array.from(deliverySelect.options).some(option => option.value === saved)) deliverySelect.value = saved;
  } catch {}
  deliverySelect.addEventListener('change', () => {
    try { sessionStorage.setItem('shop-delivery', deliverySelect.value); } catch {}
    renderCart();
  });
}

updateCartCount();
if (cartList) loadCartCalculator();
