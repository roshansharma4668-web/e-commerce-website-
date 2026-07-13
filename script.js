/* ============================================================
   CafeBite — script.js
   All interactive functionality: cart, filters, navbar, etc.
   ============================================================ */

'use strict';

/* =========================================
   1. LOADING SCREEN
   ========================================= */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  // Wait for the loading bar animation (2s) + small buffer
  setTimeout(() => {
    loader.classList.add('hidden');
    // Trigger initial scroll animations once loaded
    observeElements();
  }, 2400);
});


/* =========================================
   2. STICKY NAVBAR — scroll behaviour
   ========================================= */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  // Add scrolled class for glassmorphism
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active link highlighting
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });

  // Scroll-to-top button
  const scrollTop = document.getElementById('scrollTop');
  if (window.scrollY > 400) {
    scrollTop.classList.add('visible');
  } else {
    scrollTop.classList.remove('visible');
  }
});


/* =========================================
   3. SCROLL TO TOP BUTTON
   ========================================= */
document.getElementById('scrollTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* =========================================
   4. HAMBURGER MENU (Mobile)
   ========================================= */
const hamburger = document.getElementById('hamburger');
const navLinksContainer = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinksContainer.classList.toggle('open');
});

// Close mobile nav when a link is clicked
navLinksContainer.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinksContainer.classList.remove('open');
  });
});


/* =========================================
   5. SEARCH FUNCTIONALITY
   ========================================= */
const searchInput = document.getElementById('searchInput');
const searchBtn   = document.getElementById('searchBtn');

function performSearch() {
  const query = searchInput.value.trim().toLowerCase();
  const cards  = document.querySelectorAll('.food-card');

  cards.forEach(card => {
    const name = card.getAttribute('data-name').toLowerCase();
    const desc = card.querySelector('.food-desc').textContent.toLowerCase();
    if (name.includes(query) || desc.includes(query) || query === '') {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });

  // Reset filter buttons to "All" if there's a search query
  if (query !== '') {
    filterBtns.forEach(b => b.classList.remove('active'));
    document.querySelector('[data-filter="all"]').classList.add('active');
  }

  // Scroll to menu
  if (query !== '') {
    document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
  }
}

searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') performSearch();
});
searchInput.addEventListener('input', () => {
  if (searchInput.value === '') {
    // Show all cards again
    document.querySelectorAll('.food-card').forEach(c => c.classList.remove('hidden'));
    filterBtns.forEach(b => b.classList.remove('active'));
    document.querySelector('[data-filter="all"]').classList.add('active');
  }
});


/* =========================================
   6. MENU FILTER BUTTONS
   ========================================= */
const filterBtns = document.querySelectorAll('.filter-btn');

const menuAddons = {
  'Classic Smash Burger': [
    { label: 'Extra Cheese', price: 40 },
    { label: 'Gluten-Free Bun', price: 45 },
    { label: 'Spicy Mayo', price: 25 }
  ],
  'Margherita Supreme': [
    { label: 'Extra Cheese', price: 35 },
    { label: 'Gluten-Free Crust', price: 60 },
    { label: 'Fresh Basil', price: 0 }
  ],
  'Loaded Masala Fries': [
    { label: 'Cheese Drizzle', price: 20 },
    { label: 'Herb Garlic Dip', price: 30 }
  ],
  'Signature Cold Coffee': [
    { label: 'Add Espresso Shot', price: 50 },
    { label: 'Oat Milk', price: 30 }
  ],
  'Ranchi Sattu Latte': [
    { label: 'Extra Sattu Shot', price: 35 },
    { label: 'Frothed Almond Milk', price: 30 }
  ],
  'Arrabbiata Pasta': [
    { label: 'Gluten-Free Pasta', price: 55 },
    { label: 'Parmigiano Finish', price: 40 }
  ],
  'Spicy Chicken Kathi Roll': [
    { label: 'Extra Chicken', price: 60 },
    { label: 'Mint Chutney', price: 20 }
  ]
};

function getItemAddonTotal(item) {
  return item.selectedAddons.reduce((sum, label) => {
    const addon = item.addons.find(a => a.label === label);
    return addon ? sum + addon.price : sum;
  }, 0);
}

function calculateItemTotal(item) {
  return (item.price + getItemAddonTotal(item)) * item.qty;
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active button
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.getAttribute('data-filter');
    const cards  = document.querySelectorAll('.food-card');

    cards.forEach(card => {
      const category = card.getAttribute('data-category');
      if (filter === 'all' || category === filter) {
        card.classList.remove('hidden');
        card.style.animation = 'none';
        card.offsetHeight; // force reflow
        card.style.animation = '';
      } else {
        card.classList.add('hidden');
      }
    });

    // Clear search input
    searchInput.value = '';
  });
});


/* =========================================
   7. CART SYSTEM
   ========================================= */

// Cart state
let cart = []; // [ { id, name, price, img, qty } ]

const cartBtn      = document.getElementById('cartBtn');
const cartClose    = document.getElementById('cartClose');
const cartOverlay  = document.getElementById('cartOverlay');
const cartSidebar  = document.getElementById('cartSidebar');
const cartCountEl  = document.getElementById('cartCount');
const cartItemsEl  = document.getElementById('cartItems');
const cartEmptyEl  = document.getElementById('cartEmpty');
const cartFooterEl = document.getElementById('cartFooter');
const cartSubEl    = document.getElementById('cartSubtotal');
const cartDelEl    = document.getElementById('cartDelivery');
const cartTotEl    = document.getElementById('cartTotal');
const freeDelivery = document.getElementById('freeDeliveryNote');

/* ---- Open / Close Cart ---- */
function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

/* ---- Add To Cart ---- */
document.querySelectorAll('.add-cart-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const name  = btn.getAttribute('data-name');
    const price = parseInt(btn.getAttribute('data-price'), 10);
    const img   = btn.getAttribute('data-img');
    const id    = name.replace(/\s+/g, '-').toLowerCase();

    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({
        id,
        name,
        price,
        img,
        qty: 1,
        addons: menuAddons[name] || [],
        selectedAddons: []
      });
    }

    btn.classList.add('added');
    btn.innerHTML = '<i class="fas fa-check"></i> Added!';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = '<i class="fas fa-plus"></i> Add';
    }, 1200);

    renderCart();
    openCart();
    pulseCartIcon();
  });
});

/* ---- Render Cart ---- */
function renderCart() {
  const items = cartItemsEl.querySelectorAll('.cart-item');
  items.forEach(i => i.remove());

  if (cart.length === 0) {
    cartEmptyEl.style.display = 'flex';
    cartFooterEl.style.display = 'none';
    cartCountEl.classList.remove('show');
    return;
  }

  cartEmptyEl.style.display = 'none';
  cartFooterEl.style.display = 'block';

  cart.forEach(item => {
    const addonMarkup = item.addons.length ? `
      <div class="cart-item-addons">
        <p class="addon-title">Customize your order</p>
        <div class="addon-options">
          ${item.addons.map((addon, index) => `
            <label class="addon-option">
              <input type="checkbox" class="addon-checkbox" data-id="${item.id}" data-addon-index="${index}" ${item.selectedAddons.includes(addon.label) ? 'checked' : ''} />
              <span>${addon.label}</span>
              <small>+₹${addon.price}</small>
            </label>
          `).join('')}
        </div>
      </div>
    ` : '';

    const baseLabel = item.addons.length ? `<div class="cart-item-meta"><span>₹${item.price} each</span><span>${item.selectedAddons.length} add-ons</span></div>` : '';

    const el = document.createElement('div');
    el.className = 'cart-item';
    el.setAttribute('data-id', item.id);
    el.innerHTML = `
      <img src="${item.img}" alt="${item.name}" class="cart-item-img" />
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        ${baseLabel}
        <div class="cart-item-qty">
          <button class="qty-btn qty-minus" data-id="${item.id}"><i class="fas fa-minus"></i></button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn qty-plus" data-id="${item.id}"><i class="fas fa-plus"></i></button>
        </div>
        ${addonMarkup}
      </div>
      <div class="cart-item-right">
        <span class="cart-item-price">₹${calculateItemTotal(item)}</span>
        <button class="remove-btn" data-id="${item.id}"><i class="fas fa-trash-alt"></i> Remove</button>
      </div>
    `;
    cartItemsEl.appendChild(el);
  });

  cartItemsEl.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => changeQty(btn.getAttribute('data-id'), -1));
  });
  cartItemsEl.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => changeQty(btn.getAttribute('data-id'), 1));
  });
  cartItemsEl.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => removeItem(btn.getAttribute('data-id')));
  });
  cartItemsEl.querySelectorAll('.addon-checkbox').forEach(input => {
    input.addEventListener('change', () => toggleAddon(input.getAttribute('data-id'), parseInt(input.getAttribute('data-addon-index'), 10)));
  });

  updateTotals();

  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  cartCountEl.textContent = totalQty;
  cartCountEl.classList.add('show');
}

/* ---- Change Quantity ---- */
function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeItem(id);
    return;
  }
  renderCart();
}

/* ---- Remove Item ---- */
function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  renderCart();
  if (cart.length === 0) cartCountEl.classList.remove('show');
}

/* ---- Pulse Cart Icon ---- */
function pulseCartIcon() {
  cartBtn.style.transform = 'scale(1.3)';
  setTimeout(() => cartBtn.style.transform = '', 300);
}

/* ---- Checkout Button ---- */
document.querySelector('.checkout-btn').addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('Add something to your cart first.');
    return;
  }
  openCheckout();
});

const checkoutOverlay = document.getElementById('checkoutOverlay');
const checkoutModal = document.getElementById('checkoutModal');
const checkoutClose = document.getElementById('checkoutClose');
const checkoutNextBtn = document.getElementById('checkoutNext');
const checkoutBackBtn = document.getElementById('checkoutBack');
const checkoutStepsEls = Array.from(document.querySelectorAll('.checkout-step'));
const progressSteps = Array.from(document.querySelectorAll('.progress-step'));
const checkoutSummary = document.getElementById('checkoutSummary');
const checkoutForm = document.getElementById('checkoutForm');
let checkoutStep = 0;

function openCheckout() {
  checkoutModal.classList.add('open');
  checkoutOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  checkoutStep = 0;
  updateCheckout();
}

function closeCheckout() {
  checkoutModal.classList.remove('open');
  checkoutOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

function updateCheckout() {
  checkoutStepsEls.forEach((step, index) => step.classList.toggle('active', index === checkoutStep));
  progressSteps.forEach((step, index) => step.classList.toggle('active', index === checkoutStep));
  checkoutBackBtn.style.display = checkoutStep === 0 ? 'none' : 'inline-flex';
  checkoutNextBtn.textContent = checkoutStep === checkoutStepsEls.length - 1 ? 'Place Order' : 'Continue';

  if (checkoutStep === checkoutStepsEls.length - 1) {
    const formData = new FormData(checkoutForm);
    const subtotal = cart.reduce((sum, item) => sum + calculateItemTotal(item), 0);
    const delivery = subtotal >= 499 ? 0 : 40;
    const total = subtotal + delivery;
    checkoutSummary.innerHTML = `
      <div class="checkout-summary-card">
        <h3>Order Summary</h3>
        <p><strong>Items:</strong> ${cart.length}</p>
        <p><strong>Subtotal:</strong> ₹${subtotal}</p>
        <p><strong>Delivery:</strong> ${delivery === 0 ? 'FREE' : `₹${delivery}`}</p>
        <p><strong>Total:</strong> ₹${total}</p>
        <p><strong>Name:</strong> ${formData.get('checkoutName') || 'Guest'}</p>
        <p><strong>Email:</strong> ${formData.get('checkoutEmail') || 'Not provided'}</p>
        <p><strong>Phone:</strong> ${formData.get('checkoutPhone') || 'Not provided'}</p>
        <p><strong>Address:</strong> ${formData.get('checkoutAddress') || 'Not provided'}</p>
      </div>
    `;
  }
}

function validateCheckoutStep() {
  const activeStep = checkoutStepsEls[checkoutStep];
  const inputs = Array.from(activeStep.querySelectorAll('input, select, textarea')).filter(i => i.required);
  return inputs.every(input => input.checkValidity());
}

checkoutNextBtn.addEventListener('click', () => {
  if (checkoutStep < checkoutStepsEls.length - 1) {
    if (!validateCheckoutStep()) {
      checkoutForm.reportValidity();
      return;
    }
    checkoutStep += 1;
    updateCheckout();
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + calculateItemTotal(item), 0);
  const delivery = subtotal >= 499 ? 0 : 40;
  const total = subtotal + delivery;
  showToast(`🎉 Order confirmed! Total ₹${total}. Your premium meal is on its way.`);
  cart = [];
  renderCart();
  closeCheckout();
  closeCart();
  checkoutForm.reset();
});

checkoutBackBtn.addEventListener('click', () => {
  if (checkoutStep > 0) {
    checkoutStep -= 1;
    updateCheckout();
  }
});

checkoutClose.addEventListener('click', closeCheckout);
checkoutOverlay.addEventListener('click', closeCheckout);

function toggleAddon(id, addonIndex) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  const addon = item.addons[addonIndex];
  if (!addon) return;
  if (item.selectedAddons.includes(addon.label)) {
    item.selectedAddons = item.selectedAddons.filter(label => label !== addon.label);
  } else {
    item.selectedAddons.push(addon.label);
  }
  renderCart();
}

function updateTotals() {
  const subtotal  = cart.reduce((sum, item) => sum + calculateItemTotal(item), 0);
  const delivery  = subtotal >= 499 ? 0 : 40;
  const total     = subtotal + delivery;

  cartSubEl.textContent = `₹${subtotal}`;
  cartDelEl.textContent = delivery === 0 ? 'FREE 🎉' : `₹${delivery}`;
  cartTotEl.textContent = `₹${total}`;

  if (delivery > 0) {
    freeDelivery.textContent = `Add ₹${499 - subtotal} more for free delivery!`;
  } else {
    freeDelivery.textContent = '🎉 You have free delivery!';
  }
}

const reservationForm = document.getElementById('reservationForm');
const reserveSuccess = document.getElementById('reserveSuccess');
reservationForm.addEventListener('submit', e => {
  e.preventDefault();
  const submitBtn = reservationForm.querySelector('button');
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Booking...';
  submitBtn.disabled = true;

  setTimeout(() => {
    reserveSuccess.classList.add('show');
    reservationForm.reset();
    submitBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Confirm Reservation';
    submitBtn.disabled = false;

    setTimeout(() => reserveSuccess.classList.remove('show'), 5000);
  }, 1400);
});

const dailyCountdownEl = document.getElementById('dailyCountdown');
function startDailyCountdown() {
  if (!dailyCountdownEl) return;
  const updateTimer = () => {
    const now = new Date();
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const diff = end - now;
    if (diff <= 0) {
      dailyCountdownEl.textContent = '00h 00m 00s';
      return;
    }
    const hours = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
    const minutes = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
    const seconds = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
    dailyCountdownEl.textContent = `${hours}h ${minutes}m ${seconds}s`;
  };
  updateTimer();
  setInterval(updateTimer, 1000);
}

const reviewTrack = document.querySelector('.reviews-track');
function initReviewCarousel() {
  if (!reviewTrack) return;
  const cards = Array.from(reviewTrack.querySelectorAll('.review-card'));
  if (!cards.length) return;
  let index = 0;

  const animate = () => {
    const cardWidth = cards[0].getBoundingClientRect().width + 24;
    reviewTrack.style.transform = `translateX(-${cardWidth * index}px)`;
  };

  setInterval(() => {
    index = (index + 1) % cards.length;
    animate();
  }, 5000);

  window.addEventListener('resize', animate);
}

startDailyCountdown();
initReviewCarousel();


/* =========================================
   8. TOAST NOTIFICATION
   ========================================= */
function showToast(message) {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 90px;
    left: 50%;
    transform: translateX(-50%) translateY(20px);
    background: linear-gradient(135deg, #FF6B2B, #E05520);
    color: #fff;
    padding: 14px 28px;
    border-radius: 99px;
    font-size: 0.92rem;
    font-weight: 600;
    box-shadow: 0 8px 30px rgba(255,107,43,0.4);
    z-index: 9999;
    opacity: 0;
    transition: all 0.4s cubic-bezier(0.4,0,0.2,1);
    max-width: 90vw;
    text-align: center;
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}


/* =========================================
   9. CONTACT FORM
   ========================================= */
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

contactForm.addEventListener('submit', e => {
  e.preventDefault();
  const submitBtn = contactForm.querySelector('.form-submit');
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  submitBtn.disabled = true;

  // Simulate network delay
  setTimeout(() => {
    formSuccess.classList.add('show');
    contactForm.reset();
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    submitBtn.disabled = false;

    // Hide success after 5s
    setTimeout(() => formSuccess.classList.remove('show'), 5000);
  }, 1500);
});


/* =========================================
   10. SCROLL REVEAL ANIMATIONS
   ========================================= */
function observeElements() {
  const targets = document.querySelectorAll(
    '.food-card, .offer-card, .review-card, .about-content, .about-img-wrap, .section-header, .contact-form-wrap, .contact-info-wrap'
  );

  targets.forEach(el => el.classList.add('fade-in-up'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  targets.forEach(el => observer.observe(el));
}

// Also observe after DOM is ready (handles elements not in loader delay)
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(observeElements, 100);
});


/* =========================================
   11. SMOOTH NAV LINK CLICK
   ========================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});


/* =========================================
   12. FOOD CARD HOVER RIPPLE EFFECT
   ========================================= */
document.querySelectorAll('.add-cart-btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    const rect   = this.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height);
    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      top: ${e.clientY - rect.top - size/2}px;
      left: ${e.clientX - rect.left - size/2}px;
      border-radius: 50%;
      background: rgba(255,255,255,0.3);
      transform: scale(0);
      animation: ripple 0.5s ease-out;
      pointer-events: none;
    `;

    const style = document.createElement('style');
    style.textContent = '@keyframes ripple { to { transform: scale(2); opacity: 0; } }';
    document.head.appendChild(style);

    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});


/* =========================================
   13. REVIEW CARD STAGGERED ANIMATION
   ========================================= */
document.querySelectorAll('.review-card').forEach((card, i) => {
  card.style.animationDelay = `${i * 0.1}s`;
});


/* =========================================
   14. DYNAMIC YEAR IN FOOTER
   ========================================= */
const yearEl = document.querySelector('.footer-bottom p');
if (yearEl) {
  yearEl.innerHTML = yearEl.innerHTML.replace('2025', new Date().getFullYear());
}


/* =========================================
   15. KEYBOARD ACCESSIBILITY
   ========================================= */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeCart();
    closeCheckout();
    hamburger.classList.remove('open');
    navLinksContainer.classList.remove('open');
  }
});