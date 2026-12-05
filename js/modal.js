// При открытии быстрого просмотра заполняем окно данными выбранного товара.
const productModal = document.getElementById('productModal');

if (productModal) {
  productModal.addEventListener('show.bs.modal', function (event) {
    const card = event.relatedTarget?.closest('.product-card');
    const id = card?.querySelector('[data-add-to-cart]')?.dataset.addToCart;
    const product = products.find(item => item.id === id);
    if (!product) {
      event.preventDefault();
      return;
    }

    const modalButton = productModal.querySelector('[data-add-to-cart]');
    const image = productModal.querySelector('[data-modal-image]');

    productModal.querySelector('.modal-title').textContent = product.title;
    productModal.querySelector('[data-modal-category]').textContent = product.group;
    productModal.querySelector('[data-modal-text]').textContent = product.description;
    productModal.querySelector('[data-modal-price]').textContent = formatPrice(product.price);
    image.src = product.image;
    image.alt = product.imageAlt;

    productModal.querySelector('[data-modal-details]').href = 'product-' + encodeURIComponent(product.id) + '.html';
    modalButton.dataset.addToCart = product.id;
    modalButton.disabled = !product.isAvailable;
  });
}
