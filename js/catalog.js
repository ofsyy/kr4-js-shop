function calculateDiscount(price, discountPercent) {
  return Math.round(price * discountPercent) / 100;
}
function calculateFinalPrice(price, discountPercent) {
  return price - calculateDiscount(price, discountPercent);
}
function getProductStatus(product) {
  return product.isAvailable ? 'В наличии' : 'Под заказ';
}
function createProductSummary(product) {
  return product.title + ' · ' + formatPrice(product.price) + ' · ' + getProductStatus(product);
}
const cardTemplate = document.querySelector('#card-template');
if (cardTemplate) {
  for (const product of products) {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    Object.assign(card.dataset, { category: product.category, price: product.price, popular: product.popular, name: product.title.toLowerCase() });
    const image = card.querySelector('img');
    image.src = product.image;
    image.alt = product.imageAlt;
    card.querySelector('.product-card__category').textContent = product.group;
    card.querySelector('.card-text').textContent = product.description;
    const url = 'product-' + encodeURIComponent(product.id) + '.html';
    const title = card.querySelector('.card-title a');
    title.textContent = product.title;
    title.href = url;
    card.querySelector('.product-card__image-link').href = url;
    const price = card.querySelector('.product-card__price');
    price.textContent = product.price.toLocaleString('ru-RU') + ' ₽';
    if (product.oldPrice > product.price) {
      const old = document.createElement('del');
      old.className = 'product-card__old-price';
      old.textContent = formatPrice(product.oldPrice);
      price.prepend(old);
    }
    const badge = card.querySelector('.badge');
    badge.textContent = product.badge;
    badge.hidden = !product.badge;
    card.querySelector('[data-add-to-cart]').dataset.addToCart = product.id;
    document.querySelector('#product-list').append(card);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const mouse = products.find(product => product.id === 'mouse');
    const percent = (mouse.oldPrice - mouse.price) / mouse.oldPrice * 100;
    const discount = calculateDiscount(mouse.oldPrice, percent);
    document.querySelector('.js-message').textContent = 'Данные взяты из массива товаров.';
    document.querySelector('.product-output').textContent = createProductSummary(mouse) + '. Экономия ' + formatPrice(discount);
    console.info(mouse, { discount, finalPrice: calculateFinalPrice(mouse.oldPrice, percent), summary: createProductSummary(mouse) });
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
    const show = (!filter.elements['only-favorites'].checked || card.dataset.favorite === 'true') && card.dataset.name.includes(search) &&
      (category === 'all' || card.dataset.category === category) &&
      Number(card.dataset.price) <= maxPrice;
    card.classList.toggle('d-none', !show);
    if (show) found++;
  });

  // Сортируем: appendChild переносит карточку в конец списка
  cards.sort(function (a, b) {
    if (sort === 'name') return a.dataset.name.localeCompare(b.dataset.name, 'ru');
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
  const categoryFromLink = Array.from(filter.elements.category).find(input => input.value === location.hash.slice(1));
  if (categoryFromLink) {
    categoryFromLink.checked = true;
  }

  filter.elements.search.addEventListener('input', applyFilter);
  filter.elements.price.addEventListener('input', applyFilter);
  filter.elements.sort.addEventListener('change', applyFilter);
  filter.querySelector('.category-choices').addEventListener('change', applyFilter);
  // Событие reset срабатывает до сброса полей, поэтому ждём следующий шаг
  filter.addEventListener('reset', function () {
    setTimeout(applyFilter);
  });
  applyFilter();
}


// Избранное и история быстрого просмотра хранят только идентификаторы товаров.
function readIds(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key));
    return Array.isArray(ids) ? ids.filter(id => products.some(p => p.id === id)) : [];
  } catch { return []; }
}
function writeIds(key, ids) {
  try { localStorage.setItem(key, JSON.stringify(ids)); } catch {}
}
if (cardTemplate) {
  let favorites = readIds('shopproject-favorites');
  const onlyFavorites = document.querySelector('#only-favorites');
  const recent = document.querySelector('#recent-list');
  function showRecent() {
    recent.replaceChildren();
    for (const id of readIds('shopproject-recent')) {
      const product = products.find(p => p.id === id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn--outline rounded-pill mb-2 me-2';
      button.textContent = product.title;
      button.addEventListener('click', () => {
        const card = productList.querySelector('[data-add-to-cart="' + id + '"]').closest('.product-card');
        bootstrap.Modal.getOrCreateInstance(productModal).show(card.querySelector('[data-bs-toggle="modal"]'));
      });
      recent.append(button);
    }
    recent.parentElement.hidden = !recent.children.length;
  }
  for (const card of productList.children) {
    const id = card.querySelector('[data-add-to-cart]').dataset.addToCart;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'favorite-button';
    button.setAttribute('aria-label', 'В избранное — ' + card.dataset.name);
    function update() {
      const active = favorites.includes(id);
      button.textContent = active ? '♥' : '♡';
      button.setAttribute('aria-pressed', String(active));
      card.dataset.favorite = String(active);
    }
    button.addEventListener('click', () => {
      favorites = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites,id];
      writeIds('shopproject-favorites',favorites);
      update();
      applyFilter();
    });
    card.querySelector('.product-card__image-wrap').append(button);
    update();
  }
  onlyFavorites.addEventListener('change',applyFilter);
  productModal.addEventListener('show.bs.modal', event => {
    const id = event.relatedTarget?.closest('.product-card')?.querySelector('[data-add-to-cart]')?.dataset.addToCart;
    if (!id) return;
    writeIds('shopproject-recent',[id,...readIds('shopproject-recent').filter(item => item !== id)].slice(0,3));
    showRecent();
  });
  showRecent();
}
