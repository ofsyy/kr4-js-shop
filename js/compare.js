const compareKey = 'shopproject-compare';
const compareLimit = 3;
let comparedIds = readIds(compareKey).slice(0, compareLimit);

const compareOpen = document.getElementById('compare-open');
const compareClear = document.getElementById('compare-clear');
const compareStatus = document.getElementById('compare-status');
const compareChoices = document.querySelectorAll('.compare-choice');

function updateComparison() {
  const count = comparedIds.length;
  compareOpen.textContent = 'Сравнить (' + count + ')';
  compareOpen.disabled = count < 2;
  compareClear.classList.toggle('d-none', count === 0);
  compareStatus.textContent = count === compareLimit ? 'Выбрано 3 из 3' : 'Выберите от 2 до 3 товаров';
  for (const choice of compareChoices) {
    choice.checked = comparedIds.includes(choice.value);
    choice.disabled = !choice.checked && count === compareLimit;
  }
}

for (const choice of compareChoices) {
  const card = choice.closest('.product-card');
  choice.value = card.querySelector('[data-add-to-cart]').dataset.addToCart;
  choice.setAttribute('aria-label', 'Сравнить ' + card.querySelector('.card-title').textContent);
  choice.addEventListener('change', () => {
    if (choice.checked) comparedIds.push(choice.value);
    else comparedIds = comparedIds.filter(id => id !== choice.value);
    writeIds(compareKey, comparedIds);
    updateComparison();
  });
}

compareClear.addEventListener('click', () => {
  comparedIds = [];
  writeIds(compareKey, comparedIds);
  updateComparison();
});

document.getElementById('compare-modal').addEventListener('show.bs.modal', () => {
  const productsToCompare = comparedIds.map(id => products.find(product => product.id === id));
  const table = document.getElementById('compare-table');
  table.replaceChildren();

  const headings = table.createTHead().insertRow();
  headings.insertCell().textContent = 'Параметр';
  for (const product of productsToCompare) {
    const heading = document.createElement('th');
    heading.scope = 'col';
    const link = document.createElement('a');
    link.href = 'product-' + encodeURIComponent(product.id) + '.html';
    link.textContent = product.title;
    heading.append(link);
    headings.append(heading);
  }

  const body = table.createTBody();
  const fields = [
    ['Категория', product => product.group],
    ['Цена', product => formatPrice(product.price)],
    ['Наличие', getProductStatus],
    ['Описание', product => product.description]
  ];
  for (const [label, value] of fields) {
    const row = body.insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    row.append(heading);
    for (const product of productsToCompare) row.insertCell().textContent = value(product);
  }
});

updateComparison();
