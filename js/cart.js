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
    const saved = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    return saved.flatMap(item => {
      const product = products.find(p => p.id === item.id);
      return product && Number.isSafeInteger(item.qty) && item.qty > 0 ? [{ ...product, qty: item.qty }] : [];
    });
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

  document.querySelector('.shipping-progress').value = Math.min(itemsSum, FREE_DELIVERY_FROM);
  document.querySelector('#shipping-hint').textContent = itemsSum >= FREE_DELIVERY_FROM
    ? 'Бесплатная доставка доступна' : 'До бесплатной доставки ' + formatPrice(FREE_DELIVERY_FROM - itemsSum);
  let delivery = Number(deliverySelect.selectedOptions[0].dataset.price);
  if (itemsSum === 0 || itemsSum >= FREE_DELIVERY_FROM) {
    delivery = 0;
  }

  document.getElementById('summary-items').textContent = formatPrice(itemsSum);
  document.getElementById('summary-delivery').textContent = delivery === 0 ? 'бесплатно' : formatPrice(delivery);
  document.getElementById('summary-total').textContent = formatPrice(itemsSum + delivery);
}

if (deliverySelect) {
  try {
    const saved = sessionStorage.getItem('shop-delivery');
    if (Array.from(deliverySelect.options).some(option => option.value === saved)) deliverySelect.value = saved;
  } catch {}
  deliverySelect.addEventListener('change', () => {
    try { sessionStorage.setItem('shop-delivery', deliverySelect.value); } catch {}
    updateSummary();
  });
}

updateCartCount();
renderCart();

