// ---------- Проверка форм ----------
// Работает для всех форм с классом needs-validation
document.querySelectorAll('.needs-validation').forEach(function (form) {
  form.addEventListener('submit', function (event) {
    event.preventDefault(); // не даём странице перезагрузиться

    const successAlert = form.querySelector('.form__success');
    const errorAlert = form.querySelector('.form__error');
    // Заказ нельзя оформить с пустой корзиной
    if (form.id === 'order-form' && !cartReady) return;
    const cartIsEmpty = form.id === 'order-form' && getCart().length === 0;

    if (form.checkValidity() && !cartIsEmpty) {
      successAlert.classList.remove('d-none');
      errorAlert.classList.add('d-none');
      form.reset();
      form.classList.remove('was-validated');
      if (form.id === 'order-form') {
        setPromo('');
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

