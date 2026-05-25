
/* ============================================
   URBAN VISION - MAIN JAVASCRIPT
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {

  // ===== LOADING SCREEN =====
  const loader = document.querySelector('.loader');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        loader.classList.add('hidden');
      }, 800);
    });
  }

  // ===== HEADER SCROLL EFFECT =====
  const header = document.querySelector('.header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // ===== MOBILE MENU =====
  const menuToggle = document.querySelector('.menu-toggle');
  const navMobile = document.querySelector('.nav-mobile');
  const overlay = document.querySelector('.overlay');

  function toggleMenu() {
    menuToggle.classList.toggle('active');
    navMobile.classList.toggle('open');
    overlay.classList.toggle('active');
    document.body.style.overflow = navMobile.classList.contains('open') ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', toggleMenu);
  }
  if (overlay) {
    overlay.addEventListener('click', toggleMenu);
  }

  // Close mobile menu on link click
  document.querySelectorAll('.nav-mobile a').forEach(link => {
    link.addEventListener('click', () => {
      if (navMobile.classList.contains('open')) toggleMenu();
    });
  });

  // ===== CART SIDEBAR =====
  const cartBtn = document.querySelector('.cart-btn');
  const cartSidebar = document.querySelector('.cart-sidebar');
  const cartClose = document.querySelector('.cart-close');
  const cartItemsContainer = document.querySelector('.cart-items');
  const cartCount = document.querySelector('.cart-count');
  const cartSubtotal = document.getElementById('cart-subtotal');
  const cartEmpty = document.querySelector('.cart-empty');

  let cart = JSON.parse(localStorage.getItem('urbanCart')) || [];

  function toggleCart() {
    cartSidebar.classList.toggle('open');
    overlay.classList.toggle('active');
    document.body.style.overflow = cartSidebar.classList.contains('open') ? 'hidden' : '';
  }

  if (cartBtn) cartBtn.addEventListener('click', toggleCart);
  if (cartClose) cartClose.addEventListener('click', toggleCart);
  if (overlay) overlay.addEventListener('click', () => {
    if (cartSidebar.classList.contains('open')) toggleCart();
  });

  function saveCart() {
    localStorage.setItem('urbanCart', JSON.stringify(cart));
  }

  function updateCartUI() {
    cartCount.textContent = cart.length;
    cartCount.style.display = cart.length > 0 ? 'flex' : 'none';

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <span style="font-size: 3rem; display: block; margin-bottom: 15px;">🛍️</span>
          <p>Seu carrinho está vazio</p>
          <p style="font-size: 0.85rem; margin-top: 10px;">Adicione produtos para começar</p>
        </div>
      `;
      if (cartSubtotal) cartSubtotal.textContent = 'R$ 0,00';
      return;
    }

    cartItemsContainer.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p class="price">R$ ${item.price.toFixed(2).replace('.', ',')}</p>
          <p style="font-size: 0.8rem; color: #888; margin-top: 5px;">Qtd: 1</p>
        </div>
        <button class="cart-item-remove" data-index="${index}" aria-label="Remover item">
          <span style="font-size: 1.2rem;">×</span>
        </button>
      </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    if (cartSubtotal) cartSubtotal.textContent = 'R$ ' + total.toFixed(2).replace('.', ',');

    // Bind remove events
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', function() {
        const idx = parseInt(this.dataset.index);
        cart.splice(idx, 1);
        saveCart();
        updateCartUI();
      });
    });
  }

  // Add to cart buttons
  document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const card = this.closest('.product-card');
      const name = card.querySelector('.product-name').textContent;
      const priceText = card.querySelector('.price-current').textContent;
      const price = parseFloat(priceText.replace('R$', '').replace('.', '').replace(',', '.'));
      const image = card.querySelector('.product-image img').src;

      cart.push({ name, price, image });
      saveCart();
      updateCartUI();

      // Open cart
      if (!cartSidebar.classList.contains('open')) toggleCart();

      // Feedback animation
      this.innerHTML = '<span>✓</span> Adicionado!';
      this.style.background = '#27ae60';
      setTimeout(() => {
        this.innerHTML = '<span>+</span> Adicionar ao Carrinho';
        this.style.background = '';
      }, 1500);
    });
  });

  updateCartUI();

  // ===== SCROLL REVEAL =====
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));

  // ===== BACK TO TOP =====
  const backToTop = document.querySelector('.back-to-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ===== SEARCH FUNCTIONALITY =====
  const searchInput = document.querySelector('.search-box input');
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      const term = this.value.toLowerCase();
      document.querySelectorAll('.product-card').forEach(card => {
        const name = card.querySelector('.product-name').textContent.toLowerCase();
        if (name.includes(term)) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // ===== NEWSLETTER =====
  const newsletterForm = document.querySelector('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const input = this.querySelector('input');
      if (input.value) {
        alert('Obrigado por se inscrever na Urban Vision! 🎉');
        input.value = '';
      }
    });
  }

  // ===== CONTACT FORM =====
  const contactForm = document.querySelector('.contact-form form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      alert('Mensagem enviada com sucesso! Entraremos em contato em breve. 📩');
      this.reset();
    });
  }

  // ===== CHECKOUT BUTTON =====
  const checkoutBtn = document.querySelector('.btn-checkout');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function() {
      if (cart.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
      }
      alert('Redirecionando para o checkout... (Demo)');
    });
  }

  // ===== SMOOTH SCROLL FOR ANCHORS =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href !== '#') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const offset = 80;
          const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        }
      }
    });
  });

  // ===== PARALLAX HERO =====
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      heroBg.style.transform = `translateY(${scrolled * 0.4}px)`;
    });
  }

});
