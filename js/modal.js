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

