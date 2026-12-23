const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');
menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('a[href="#how-we-work"]').forEach(link => {
  link.addEventListener('click', () => {
    // The order form is represented by the contact phone and the workflow section.
  });
});
document.querySelectorAll('.button').forEach(button => {
  button.addEventListener('click', event => {
    if (button.textContent.trim() === 'Заказать') {
      event.preventDefault();
      window.location.href = 'tel:+78512345678';
    } else if (button.textContent.trim() === 'Зарегистрироваться') {
      event.preventDefault();
      window.location.href = 'mailto:info@mineral-water.ru?subject=Регистрация%20нового%20клиента';
    }
  });
});
