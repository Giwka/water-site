(() => {
  'use strict';
  const CART_KEY = 'mineral-water-cart';
  const products = [
    {id:'mountain19',name:'Горная вершина (19л.)',price:400,image:'../assets/19l-1.jpg'},
    {id:'mineral19',name:'Минеральные воды (19л.)',price:450,image:'../assets/19l-2.jpg'},
    {id:'pearl19',name:'Жемчужина Кавказа (19л.)',price:450,image:'../assets/19l-3.jpg'},
    {id:'dombei19',name:'Аква Домбай (19л.)',price:450,image:'../assets/19l-4.jpg'},
    {id:'auragor19',name:'АураГор (19л.)',price:400,image:'../assets/19l-5.jpg'},
    {id:'crystal19',name:'Горный кристалл (19л.)',price:450,image:'../assets/19l-6.jpg'},
    {id:'mineral5',name:'Минеральные воды (5л.)',price:200,image:'../assets/5l-1.jpg'},
    {id:'mountain5',name:'Горная вершина (5л.)',price:180,image:'../assets/5l-2.jpg'},
    {id:'arkhyz5',name:'Архыз (5л.)',price:200,image:'../assets/5l-3.jpg'},
    {id:'mineral2',name:'Минеральные воды (2л.)',price:60,image:'../assets/2l-1.jpg'},
    {id:'mountain2',name:'Горная вершина (2л.)',price:60,image:'../assets/2l-2.jpg'},
    {id:'cooler',name:'Напольный кулер для 19-литровых бутылок',price:250,image:'../assets/other-1.jpg'},
    {id:'cups',name:'Стаканчики одноразовые (100 шт.)',price:120,image:'../assets/other-2.jpg'},
    {id:'pump',name:'Помпа для воды для 19-литровых бутылок',price:250,image:'../assets/other-3.jpg'}
  ];
  const itemsNode = document.getElementById('order-items');
  const totalNode = document.getElementById('order-total');
  const message = document.getElementById('form-message');
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '{}') || {}; } catch { cart = {}; }
  const money = amount => `${amount}₽`;
  const quantity = id => Math.max(0, Math.floor(Number(cart[id]) || 0));
  const total = () => products.reduce((sum, product) => sum + product.price * quantity(product.id), 0);
  function save() {
    Object.keys(cart).forEach(id => { if (!quantity(id)) delete cart[id]; });
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (error) { console.warn('Не удалось сохранить корзину', error); }
  }
  function render() {
    itemsNode.replaceChildren();
    const chosen = products.filter(product => quantity(product.id) > 0);
    if (!chosen.length) {
      const empty = document.createElement('p');
      empty.className = 'order-empty';
      empty.textContent = 'В заказе пока нет товаров. Вернитесь в каталог и выберите товары.';
      itemsNode.append(empty);
    }
    chosen.forEach(product => {
      const qty = quantity(product.id);
      const tile = document.createElement('article');
      tile.className = 'order-product';
      const img = document.createElement('img');
      img.src = product.image; img.alt = product.name;
      const name = document.createElement('span');
      name.className = 'order-product-name'; name.textContent = product.name;
      const price = document.createElement('span');
      price.className = 'order-product-price';
      price.textContent = `${money(product.price)} / шт. · ${money(product.price * qty)}`;
      const count = document.createElement('span');
      count.className = 'qty-bubble'; count.textContent = qty;
      const tools = document.createElement('div');
      tools.className = 'order-product-tools';
      const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−';
      minus.setAttribute('aria-label', `Уменьшить ${product.name}`);
      minus.addEventListener('click', () => { cart[product.id] = qty - 1; save(); render(); });
      const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+';
      plus.setAttribute('aria-label', `Увеличить ${product.name}`);
      plus.addEventListener('click', () => { cart[product.id] = qty + 1; save(); render(); });
      tools.append(minus, plus);
      tile.append(img, name, price, count, tools);
      itemsNode.append(tile);
    });
    const add = document.createElement('button');
    add.type = 'button'; add.className = 'add-more'; add.textContent = '+';
    add.setAttribute('aria-label', 'Добавить товары из каталога');
    add.addEventListener('click', () => { window.location.href = 'catalog.html'; });
    itemsNode.append(add);
    totalNode.textContent = money(total());
  }
  document.getElementById('order-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!products.some(product => quantity(product.id) > 0)) {
      message.textContent = 'Добавьте товары в заказ через каталог.';
      return;
    }
    const formData = new FormData(event.currentTarget);
    const lines = products.filter(product => quantity(product.id) > 0)
      .map(product => `${product.name}: ${quantity(product.id)} шт. × ${product.price}₽ = ${money(quantity(product.id) * product.price)}`);
    const body = [
      `Имя: ${formData.get('name')}`,
      `Телефон: ${formData.get('phone')}`,
      `Email: ${formData.get('email') || 'не указан'}`,
      `Адрес: ${formData.get('address')}`,
      `Комментарий: ${formData.get('comment') || 'нет'}`,
      '', 'Состав заказа:', ...lines, '', `Итого: ${money(total())}`
    ].join('\n');
    const subject = encodeURIComponent('Заявка на доставку воды');
    window.location.href = `mailto:info@mineral-water.ru?subject=${subject}&body=${encodeURIComponent(body)}`;
    message.textContent = 'Откроется почтовое приложение с заполненной заявкой. Отправьте письмо для подтверждения заказа.';
  });
  render();
})();
