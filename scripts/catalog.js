(() => {
  'use strict';
  const CART_KEY = 'mineral-water-cart';
  const FEATURED_KEY = 'mineral-water-featured';
  const cards = [...document.querySelectorAll('.product-card')];
   const productById = new Map(cards.map(card => {
    const rawImage = card.dataset.image || '';
    const fixedImage = rawImage.startsWith('assets/') ? `../${rawImage}` : rawImage;
    return [card.dataset.id, {
      id: card.dataset.id,
      name: card.dataset.name,
      price: Number(card.dataset.price),
      image: fixedImage
    }];
  }));
  const cart = new Map();
  const list = document.getElementById('cart-list');
  const totalNode = document.getElementById('cart-total');
  const featuredImage = document.getElementById('featured-image');
  const featuredName = document.getElementById('featured-name');
  const featuredQty = document.getElementById('featured-qty');
  const featuredPrice = document.getElementById('featured-price');
  const note = document.getElementById('checkout-note');
  let featuredId = 'auragor19';

  const money = value => `${value}₽`;
  function readCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
      Object.entries(saved).forEach(([id, qty]) => {
        const product = productById.get(id);
        const count = Math.floor(Number(qty));
        if (product && Number.isFinite(count) && count > 0) cart.set(id, {...product, qty: count});
      });
    } catch (error) {
      console.warn('Не удалось восстановить корзину:', error);
    }
    try { featuredId = localStorage.getItem(FEATURED_KEY) || ''; } catch {}
    if (!cart.has(featuredId) && cart.size) featuredId = [...cart.keys()].slice(-1)[0];
    if (!featuredId || (!cart.size && !productById.has(featuredId))) featuredId = 'auragor19';
  }
  function persist() {
    const saved = {};
    cart.forEach(item => { saved[item.id] = item.qty; });
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(saved));
      if (featuredId) localStorage.setItem(FEATURED_KEY, featuredId);
      else localStorage.removeItem(FEATURED_KEY);
    } catch (error) {
      console.warn('Не удалось сохранить корзину:', error);
    }
  }
  function updateFeatured() {
    const item = cart.get(featuredId) || productById.get(featuredId);
    if (!item) {
      featuredImage.src = '../assets/hero-water.jpg';
      featuredImage.alt = 'Выберите товар в каталоге';
      featuredName.textContent = 'Выберите товар';
      featuredQty.textContent = '0 шт.';
      featuredPrice.textContent = '—';
      return;
    }
    featuredImage.src = item.image;
    featuredImage.alt = item.name;
    featuredName.textContent = item.name;
    featuredQty.textContent = `${cart.get(featuredId)?.qty || 0} шт.`;
    featuredPrice.textContent = money(item.price);
  }
function syncCardButtons() {
  cards.forEach(card => {
    const selected = card.dataset.id === featuredId;
    const button = card.querySelector('.choose-button');
    button.classList.toggle('selected', selected);
    button.textContent = selected ? 'Выбрано' : 'Выбрать';
  });
}

  function renderCart() {
    list.replaceChildren();
    if (!cart.size) {
      const empty = document.createElement('p');
      empty.className = 'empty-cart';
      empty.textContent = 'Выберите товары в каталоге';
      list.append(empty);
    }
    let total = 0;
    cart.forEach(product => {
      const lineTotal = product.price * product.qty;
      total += lineTotal;
      const row = document.createElement('div');
      row.className = 'cart-row';
      const title = document.createElement('div');
      title.className = 'cart-row-title';
      const name = document.createElement('strong');
      name.textContent = product.name;
      const detail = document.createElement('small');
      detail.textContent = `${money(product.price)} за шт. · ${money(lineTotal)}`;
      title.append(name, detail);

      const controls = document.createElement('div');
      controls.className = 'cart-row-controls';
      const minus = document.createElement('button');
      minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', `Уменьшить ${product.name}`);
      minus.addEventListener('click', () => changeQty(product.id, -1));
      const qty = document.createElement('span'); qty.textContent = product.qty;
      const plus = document.createElement('button');
      plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', `Увеличить ${product.name}`);
      plus.addEventListener('click', () => changeQty(product.id, 1));
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'remove'; remove.textContent = '×';
      remove.setAttribute('aria-label', `Удалить ${product.name}`);
      remove.addEventListener('click', () => removeProduct(product.id));
      controls.append(minus, qty, plus, remove);
      row.append(title, controls);
      list.append(row);
    });
    totalNode.textContent = money(total);
    updateFeatured();
    syncCardButtons();
  }
  function addProduct(product) {
    if (!product) return;
    const current = cart.get(product.id);
    cart.set(product.id, {...product, qty: (current?.qty || 0) + 1});
    featuredId = product.id;
    persist();
    renderCart();
    note.textContent = `${product.name} добавлен в корзину.`;
  }
  function changeQty(id, delta) {
    const current = cart.get(id);
    if (!current) return;
    const next = current.qty + delta;
    if (next <= 0) removeProduct(id);
    else {
      current.qty = next;
      persist();
      renderCart();
    }
  }
  function removeProduct(id) {
    cart.delete(id);
    if (featuredId === id) featuredId = [...cart.keys()].at(-1) || '';
    persist();
    renderCart();
  }

  readCart();
  renderCart();
  function selectProduct(product) {
  if (!product) return;
  featuredId = product.id;
  persist();
  updateFeatured();
  syncCardButtons();
}
cards.forEach(card => {
  const product = productById.get(card.dataset.id);
  card.querySelector('.order-button').addEventListener('click', () => addProduct(product));
  card.querySelector('.choose-button').addEventListener('click', () => selectProduct(product));
});

  document.getElementById('feature-add').addEventListener('click', () => {
    const product = cart.get(featuredId) || productById.get(featuredId);
    if (!product) {
      note.textContent = 'Сначала выберите товар в каталоге.';
      return;
    }
    addProduct(product);
  });
  document.getElementById('feature-minus').addEventListener('click', () => changeQty(featuredId, -1));
  document.getElementById('feature-plus').addEventListener('click', () => {
    if (featuredId && cart.has(featuredId)) changeQty(featuredId, 1);
    else if (featuredId && productById.has(featuredId)) addProduct(productById.get(featuredId));
    else note.textContent = 'Сначала выберите товар в каталоге.';
  });
  document.getElementById('checkout').addEventListener('click', () => {
    if (!cart.size) {
      note.textContent = 'Сначала добавьте товары в заказ.';
      return;
    }
    persist();
    window.location.href = 'order.html';
  });
})();

