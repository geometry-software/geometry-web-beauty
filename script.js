// script.js
const WHATSAPP_NUMBER = '5511987654321';

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('main section[id]');
const revealItems = document.querySelectorAll('.reveal');
const currentYear = document.getElementById('current-year');

const cartButton = document.getElementById('cart-button');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartClose = document.getElementById('cart-close');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const cartCount = document.getElementById('cart-count');
const clearCartButton = document.getElementById('clear-cart');
const whatsappOrderButton = document.getElementById('whatsapp-order');
const addToCartButtons = document.querySelectorAll('.add-to-cart');

const filterButtons = document.querySelectorAll('.filter-button');
const productCards = document.querySelectorAll('.product-card');

const bookingForm = document.getElementById('booking-form');
const formStatus = document.getElementById('form-status');

let cart = [];

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

const handleHeader = () => {
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 14);
};

handleHeader();
window.addEventListener('scroll', handleHeader);

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', (event) => {
    const insideNav = siteNav.contains(event.target);
    const insideToggle = menuToggle.contains(event.target);

    if (!insideNav && !insideToggle) {
      siteNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

const activateNav = () => {
  let currentId = 'hero';

  sections.forEach((section) => {
    const top = window.scrollY;
    const offset = section.offsetTop - 140;
    const height = section.offsetHeight;

    if (top >= offset && top < offset + height) {
      currentId = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
  });
};

activateNav();
window.addEventListener('scroll', activateNav);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 40, 220)}ms`;
  revealObserver.observe(item);
});

const openCart = () => {
  cartDrawer.classList.add('is-open');
  cartOverlay.classList.add('is-open');
  document.body.classList.add('cart-open');
};

const closeCart = () => {
  cartDrawer.classList.remove('is-open');
  cartOverlay.classList.remove('is-open');
  document.body.classList.remove('cart-open');
};

if (cartButton) cartButton.addEventListener('click', openCart);
if (cartClose) cartClose.addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

const formatPrice = (value) => `R$ ${value.toFixed(2).replace('.', ',')}`;

const updateCartUI = () => {
  cartItemsContainer.innerHTML = '';

  if (!cart.length) {
    cartItemsContainer.innerHTML = '<p class="cart-empty">Seu carrinho está vazio.</p>';
    cartTotal.textContent = 'R$ 0';
    cartCount.textContent = '0';
    return;
  }

  let total = 0;
  let totalItems = 0;

  cart.forEach((item, index) => {
    total += item.price * item.quantity;
    totalItems += item.quantity;

    const article = document.createElement('article');
    article.className = 'cart-item';

    article.innerHTML = `
      <img class="cart-item-image" src="${item.image}" alt="${item.name}" />
      <div>
        <h4>${item.name}</h4>
        <p>${formatPrice(item.price)} cada</p>
      </div>
      <div class="cart-item-controls">
        <div class="qty-controls">
          <button class="qty-btn" data-action="decrease" data-index="${index}" type="button">−</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" data-action="increase" data-index="${index}" type="button">+</button>
        </div>
        <button class="remove-item" data-action="remove" data-index="${index}" type="button">Remover</button>
      </div>
    `;

    cartItemsContainer.appendChild(article);
  });

  cartTotal.textContent = formatPrice(total);
  cartCount.textContent = String(totalItems);

  cartItemsContainer.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.index);
      const action = button.dataset.action;

      if (action === 'increase') {
        cart[index].quantity += 1;
      }

      if (action === 'decrease') {
        cart[index].quantity -= 1;
        if (cart[index].quantity <= 0) {
          cart.splice(index, 1);
        }
      }

      if (action === 'remove') {
        cart.splice(index, 1);
      }

      updateCartUI();
    });
  });
};

addToCartButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.product-card');
    const name = card.dataset.name;
    const price = Number(card.dataset.price);
    const image = card.querySelector('img').src;

    const existing = cart.find((item) => item.name === name);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        name,
        price,
        image,
        quantity: 1
      });
    }

    updateCartUI();
    openCart();
  });
});

if (clearCartButton) {
  clearCartButton.addEventListener('click', () => {
    cart = [];
    updateCartUI();
  });
}

if (whatsappOrderButton) {
  whatsappOrderButton.addEventListener('click', () => {
    if (!cart.length) {
      alert('Seu carrinho está vazio.');
      return;
    }

    const lines = cart.map((item) => `• ${item.name} — ${item.quantity}x — ${formatPrice(item.price * item.quantity)}`);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const message = [
      'Olá! Quero fazer este pedido:',
      '',
      ...lines,
      '',
      `Total: ${formatPrice(total)}`
    ].join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  });
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove('is-active'));
    button.classList.add('is-active');

    productCards.forEach((card) => {
      const category = card.dataset.category;
      const visible = filter === 'all' || filter === category;
      card.classList.toggle('is-hidden', !visible);
    });
  });
});

const validators = {
  nome: (value) => value.trim().length >= 3,
  telefone: (value) => /^[\d\s()+-]{10,}$/.test(value.trim()),
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
  servico: (value) => value.trim() !== '',
  data: (value) => value.trim().length >= 4,
  preferencia: (value) => value.trim() !== '',
  mensagem: (value) => value.trim().length === 0 || value.trim().length >= 8
};

const messages = {
  nome: 'Informe um nome válido.',
  telefone: 'Informe um telefone válido.',
  email: 'Informe um e-mail válido.',
  servico: 'Selecione um serviço.',
  data: 'Informe uma data ou período desejado.',
  preferencia: 'Selecione uma preferência.',
  mensagem: 'Use pelo menos 8 caracteres ou deixe em branco.'
};

const setFieldState = (field, valid) => {
  const wrapper = field.closest('.field');
  const error = wrapper?.querySelector('.error-message');

  if (!wrapper || !error) return;

  if (valid) {
    wrapper.classList.remove('error');
    error.textContent = '';
  } else {
    wrapper.classList.add('error');
    error.textContent = messages[field.name];
  }
};

if (bookingForm) {
  const fields = bookingForm.querySelectorAll('input, select, textarea');

  fields.forEach((field) => {
    field.addEventListener('input', () => {
      if (!validators[field.name]) return;
      setFieldState(field, validators[field.name](field.value));
    });
  });

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();

    let validForm = true;

    fields.forEach((field) => {
      if (!validators[field.name]) return;
      const valid = validators[field.name](field.value);
      setFieldState(field, valid);
      if (!valid) validForm = false;
    });

    if (!validForm) {
      formStatus.textContent = 'Revise os campos destacados e tente novamente.';
      formStatus.style.color = '#b15d6c';
      return;
    }

    formStatus.textContent = 'Solicitação enviada com sucesso. Nossa equipe confirmará seu horário em breve.';
    formStatus.style.color = '#587a5f';
    bookingForm.reset();

    fields.forEach((field) => {
      const wrapper = field.closest('.field');
      const error = wrapper?.querySelector('.error-message');
      wrapper?.classList.remove('error');
      if (error) error.textContent = '';
    });
  });
}

updateCartUI();