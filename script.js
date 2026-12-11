const nav = document.querySelector('#main-nav');
const menu = document.querySelector('.menu-toggle');
const menuIcon = menu.querySelector('use');
const mobile = window.matchMedia('(max-width: 740px)');
const navLinks = [...nav.querySelectorAll('a')];

function setMenu(open) {
  nav.hidden = mobile.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  menuIcon.setAttribute('href', open ? '#icon-close' : '#icon-menu');
}

function syncMenu() {
  const focusInMenu = nav.contains(document.activeElement);
  menu.hidden = !mobile.matches;
  setMenu(false);
  if (mobile.matches && focusInMenu) menu.focus();
}

function selectSection() {
  const selected = navLinks.find((link) => link.hash === location.hash) ?? navLinks[0];
  navLinks.forEach((link) => link.removeAttribute('aria-current'));
  selected.setAttribute('aria-current', 'location');
}

menu.addEventListener('click', () => setMenu(nav.hidden));
nav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !mobile.matches) return;
  setMenu(false);
  const section = document.getElementById(link.hash.slice(1));
  section.focus({ preventScroll: true });
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
mobile.addEventListener('change', syncMenu);
window.addEventListener('hashchange', selectSection);
syncMenu();
selectSection();

const lightbox = document.querySelector('.lightbox');
const enlarged = lightbox.querySelector('img');
const photoTitle = lightbox.querySelector('#photo-title');

if (typeof lightbox.showModal === 'function') {
  document.querySelector('.gallery').addEventListener('click', (event) => {
    const link = event.target.closest('.gallery-image');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const image = link.querySelector('img');
    enlarged.src = link.href;
    enlarged.alt = image.alt;
    photoTitle.textContent = link.parentElement.querySelector('figcaption strong').textContent;
    lightbox.showModal();
  });
  lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}

const { phone, email, telegram, vk } = window.repairContacts;
const contactLinks = document.querySelector('#contact-links');

for (const [type, value, prefix] of [['phone', phone, 'tel:'], ['email', email, 'mailto:']]) {
  if (!value) continue;
  document.querySelectorAll(`[data-${type}]`).forEach((link) => {
    link.href = prefix + value;
    link.querySelector('span').textContent = value;
    link.hidden = false;
  });
  contactLinks.hidden = false;
}

const sharePage = new URL(location.href);
sharePage.search = '';
sharePage.hash = '';
for (const [key, profile, label, share] of [
  ['telegram', telegram, 'Telegram', 'https://t.me/share/url?url='],
  ['vk', vk, 'ВКонтакте', 'https://vk.com/share.php?url='],
]) {
  const link = document.querySelector(`[data-social="${key}"]`);
  if (profile) {
    link.href = profile;
    link.title = label;
    link.setAttribute('aria-label', label);
  } else {
    link.href = share + encodeURIComponent(sharePage.href);
  }
}

const form = document.querySelector('.contact-form');
const submit = form.querySelector('button');
const status = document.querySelector('.form-status');
const emailInput = form.elements.email;
const formHint = document.querySelector('#form-hint');

submit.disabled = false;
if (email) {
  submit.firstChild.textContent = 'Подготовить письмо ';
  formHint.textContent = 'Откроется черновик письма в почтовом приложении.';
}

form.addEventListener('input', () => {
  status.textContent = '';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = new FormData(form);
  const name = values.get('name').trim();
  const replyTo = emailInput.value.trim();
  const message = values.get('message').trim();
  if (!name || !message) {
    status.textContent = 'Заполните имя и сообщение.';
    form.elements[name ? 'message' : 'name'].focus();
    return;
  }

  if (!email) {
    status.textContent = 'Поля заполнены. Сейчас отправка заявки недоступна.';
    return;
  }

  const subject = encodeURIComponent('Заявка на ремонт электроники');
  const body = encodeURIComponent(`Имя: ${name}\r\nEmail: ${replyTo}\r\n\r\n${message}`);
  status.textContent = 'Черновик подготовлен. Отправьте его из почтового приложения.';
  location.href = `mailto:${email}?subject=${subject}&body=${body}`;
});

