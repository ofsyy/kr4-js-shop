// ID в адресе определяет товар. Старый адрес без ID открывает наушники.
const productId = new URLSearchParams(location.search).get('id') ?? 'headphones';
const selectedProduct = products.find(product => product.id === productId);

if (!selectedProduct) {
  document.title = 'Товар не найден — GamingShop';
  document.querySelector('[data-product-name]').textContent = 'Товар не найден';
  document.getElementById('product-missing').hidden = false;
} else {
  const detail = document.getElementById('product-detail');
  const image = detail.querySelector('.product__image');
  const add = detail.querySelector('[data-qty-input]');
  const stock = selectedProduct.isAvailable ? 'В наличии' : 'Под заказ';

  document.title = selectedProduct.title + ' — GamingShop';
  document.querySelector('[data-product-name]').textContent = selectedProduct.title;
  detail.querySelector('h1').textContent = selectedProduct.title;
  image.src = selectedProduct.image;
  image.alt = selectedProduct.imageAlt;
  detail.querySelector('[data-product-stock]').textContent = stock;
  const badge = detail.querySelector('[data-product-badge]');
  badge.textContent = selectedProduct.badge;
  badge.hidden = !selectedProduct.badge;
  detail.querySelector('[data-product-price]').textContent = formatPrice(selectedProduct.price);
  const oldPrice = detail.querySelector('[data-product-old-price]');
  if (selectedProduct.oldPrice > selectedProduct.price) {
    oldPrice.textContent = formatPrice(selectedProduct.oldPrice);
    oldPrice.hidden = false;
  }
  add.dataset.addToCart = selectedProduct.id;
  add.disabled = !selectedProduct.isAvailable;

  if (selectedProduct.id !== 'headphones') {
    detail.querySelector('[data-product-description]').textContent = selectedProduct.description;
    detail.querySelector('[data-product-about]').textContent = selectedProduct.description;
    const specs = detail.querySelector('[data-product-specs]');
    specs.replaceChildren();
    for (const [label, value] of [['Товар', selectedProduct.title], ['Категория', selectedProduct.group], ['Наличие', stock]]) {
      const row = document.createElement('tr');
      const name = document.createElement('th');
      name.scope = 'row';
      name.textContent = label;
      const text = document.createElement('td');
      text.textContent = value;
      row.append(name, text);
      specs.append(row);
    }
  }

  for (const card of detail.querySelectorAll('.product-grid > div')) {
    if (card.querySelector('[data-add-to-cart]').dataset.addToCart === selectedProduct.id) card.remove();
  }
  detail.hidden = false;
}
