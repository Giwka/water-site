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
