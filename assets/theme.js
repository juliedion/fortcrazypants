/* =============================================
   FORT CRAZYPANTS — Theme JS
   ============================================= */

(function () {
  'use strict';

  /* ---- Cart Drawer ---- */
  const cartDrawer = document.getElementById('cart-drawer');
  const cartDrawerClose = document.getElementById('cart-drawer-close');
  const cartOverlay = document.getElementById('cart-drawer-overlay');
  const cartBody = document.getElementById('cart-drawer-body');
  const cartFooter = document.getElementById('cart-drawer-footer');
  const cartTotalEl = document.getElementById('cart-total-price');
  const cartCountEls = document.querySelectorAll('.header__cart-count');

  function openCartDrawer() {
    if (!cartDrawer) return;
    cartDrawer.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    fetchCart();
  }

  function closeCartDrawer() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  if (cartDrawerClose) cartDrawerClose.addEventListener('click', closeCartDrawer);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);

  document.querySelectorAll('[data-open-cart]').forEach(el => {
    el.addEventListener('click', openCartDrawer);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeCartDrawer();
  });

  function formatMoney(cents) {
    return '$' + (cents / 100).toFixed(2);
  }

  function fetchCart() {
    fetch('/cart.js')
      .then(r => r.json())
      .then(cart => renderCart(cart))
      .catch(err => console.error('Cart fetch error', err));
  }

  function renderCart(cart) {
    updateCartCount(cart.item_count);

    if (!cartBody) return;

    if (cart.item_count === 0) {
      cartBody.innerHTML = `
        <div class="cart-drawer__empty-state">
          <span class="cart-drawer__empty-icon">🏕️</span>
          <p>Your cart is empty — time to explore the fort!</p>
          <a href="/collections/all" class="btn btn--primary">Start Shopping</a>
        </div>`;
      if (cartFooter) cartFooter.style.display = 'none';
      return;
    }

    const items = cart.items.map(item => `
      <div class="cart-item" data-key="${item.key}">
        <img src="${item.image}" alt="${item.title}" width="72" height="72" loading="lazy">
        <div class="cart-item__details">
          <p class="cart-item__title">${item.product_title}</p>
          ${item.variant_title !== 'Default Title' ? `<p class="cart-item__variant">${item.variant_title}</p>` : ''}
          <div class="cart-item__bottom">
            <div class="cart-item__qty">
              <button class="qty-btn" data-key="${item.key}" data-qty="${item.quantity - 1}">−</button>
              <span>${item.quantity}</span>
              <button class="qty-btn" data-key="${item.key}" data-qty="${item.quantity + 1}">+</button>
            </div>
            <span class="cart-item__price">${formatMoney(item.final_line_price)}</span>
          </div>
        </div>
      </div>`).join('');

    cartBody.innerHTML = items;
    if (cartFooter) cartFooter.style.display = 'block';
    if (cartTotalEl) cartTotalEl.textContent = formatMoney(cart.total_price);

    cartBody.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => updateCartItem(btn.dataset.key, parseInt(btn.dataset.qty)));
    });
  }

  function updateCartItem(key, qty) {
    fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: key, quantity: qty })
    })
      .then(r => r.json())
      .then(cart => renderCart(cart))
      .catch(err => console.error('Cart update error', err));
  }

  function updateCartCount(count) {
    cartCountEls.forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  /* ---- Add to Cart ---- */
  document.addEventListener('submit', function (e) {
    const form = e.target.closest('form[action="/cart/add"]');
    if (!form) return;
    e.preventDefault();

    const btn = form.querySelector('[type="submit"]');
    const originalText = btn ? btn.textContent : '';
    if (btn) { btn.textContent = 'Adding...'; btn.disabled = true; }

    fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    })
      .then(r => r.json())
      .then(() => {
        if (btn) btn.textContent = 'Added! ✓';
        openCartDrawer();
        setTimeout(() => {
          if (btn) { btn.textContent = originalText; btn.disabled = false; }
        }, 1800);
      })
      .catch(err => {
        console.error('Add to cart error', err);
        if (btn) { btn.textContent = originalText; btn.disabled = false; }
      });
  });

  /* ---- Mobile Nav ---- */
  const hamburger = document.querySelector('.header__hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  const mobileNavClose = document.querySelector('.mobile-nav__close');

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      mobileNav.classList.add('is-open');
      document.body.classList.add('no-scroll');
    });
  }
  if (mobileNavClose && mobileNav) {
    mobileNavClose.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
    });
  }

  /* ---- Chaos Level Cards ---- */
  document.querySelectorAll('.chaos-card').forEach(card => {
    card.addEventListener('click', function () {
      document.querySelectorAll('.chaos-card').forEach(c => c.classList.remove('is-active'));
      this.classList.add('is-active');
    });
  });

  /* ---- Product Gallery Thumbs ---- */
  document.querySelectorAll('.product-gallery__thumb').forEach(thumb => {
    thumb.addEventListener('click', function () {
      const src = this.querySelector('img')?.src;
      const main = document.querySelector('.product-gallery__main img');
      if (main && src) main.src = src;
      document.querySelectorAll('.product-gallery__thumb').forEach(t => t.classList.remove('is-active'));
      this.classList.add('is-active');
    });
  });

  /* ---- Variant Buttons ---- */
  document.querySelectorAll('.variant-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      const group = this.closest('.variant-btns');
      group?.querySelectorAll('.variant-btn').forEach(b => b.classList.remove('is-active'));
      this.classList.add('is-active');
      const variantInput = document.querySelector('input[name="id"]');
      if (variantInput && this.dataset.variantId) variantInput.value = this.dataset.variantId;
    });
  });

  /* ---- Product Qty Stepper ---- */
  document.querySelectorAll('.product-form__qty').forEach(stepper => {
    stepper.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', function () {
        const input = stepper.querySelector('input');
        let val = parseInt(input.value) || 1;
        val = this.textContent.trim() === '+' ? val + 1 : Math.max(1, val - 1);
        input.value = val;
      });
    });
  });

  /* ---- Scroll-reveal animation ---- */
  if ('IntersectionObserver' in window) {
    const revealEls = document.querySelectorAll('.category-card, .product-card, .chaos-card, .value-item');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    revealEls.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      observer.observe(el);
    });
  }

  /* ---- Newsletter form ---- */
  document.querySelectorAll('.newsletter__form').forEach(form => {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = this.querySelector('.newsletter__input');
      const btn = this.querySelector('.newsletter__submit');
      if (!input?.value) return;
      if (btn) { btn.textContent = "You're in! 🎉"; btn.disabled = true; }
      input.value = '';
      setTimeout(() => {
        if (btn) { btn.textContent = 'Subscribe'; btn.disabled = false; }
      }, 3000);
    });
  });

  /* ---- Initial cart count on page load ---- */
  fetch('/cart.js')
    .then(r => r.json())
    .then(cart => updateCartCount(cart.item_count))
    .catch(() => {});

})();
