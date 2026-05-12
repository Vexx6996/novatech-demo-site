/* ══════════════════════════════════════════
   NovaTech Gaming Store — script.js
   Cart logic, product rendering, UI helpers
   ══════════════════════════════════════════ */
// ===============================
// 🚨 FAKE SECRETS FOR DEMO
// ===============================

const API_KEY = "sk_live_ABC123SECRETKEY";
const TOKEN = "ghp_1234567890FAKEGITHUBTOKEN";
const password = "superSecretPassword123";


"use strict";

/* ─────────────────────────────────────────
   PRODUCT CATALOGUE
   ───────────────────────────────────────── */
const PRODUCTS = [
  {
    id: 1,
    name: "NovaTech Phantom Pro",
    category: "peripheral",
    categoryLabel: "Gaming Mouse",
    price: 89.99,
    originalPrice: 119.99,
    badge: "sale",
    badgeLabel: "SALE",
    rating: 4.8,
    reviews: 2340,
    desc: "Optical sensor 25,600 DPI, 6 programmable buttons, ultralight 58g honeycomb shell with RGB.",
    image: "https://placehold.co/480x360/0e1220/00e5ff?text=Phantom+Pro+Mouse&font=raleway",
  },
  {
    id: 2,
    name: "NovaTech MechStrike TKL",
    category: "peripheral",
    categoryLabel: "Mechanical Keyboard",
    price: 149.99,
    originalPrice: null,
    badge: "new",
    badgeLabel: "NEW",
    rating: 4.9,
    reviews: 1870,
    desc: "Tenkeyless layout, hot-swappable switches, per-key RGB, PBT doubleshot keycaps, USB-C detachable.",
    image: "https://placehold.co/480x360/0e1220/00e5ff?text=MechStrike+TKL&font=raleway",
  },
  {
    id: 3,
    name: 'NovaTech Vision 27"',
    category: "display",
    categoryLabel: "Gaming Monitor",
    price: 399.00,
    originalPrice: 499.00,
    badge: "hot",
    badgeLabel: "HOT",
    rating: 4.7,
    reviews: 980,
    desc: "27-inch QHD IPS, 165Hz refresh, 1ms response, HDR400, G-Sync compatible. Ideal for competitive play.",
    image: "https://placehold.co/480x360/0e1220/00e5ff?text=Vision+27+Monitor&font=raleway",
  },
  {
    id: 4,
    name: "NovaTech SonicEdge X",
    category: "audio",
    categoryLabel: "Gaming Headset",
    price: 119.99,
    originalPrice: 149.99,
    badge: "sale",
    badgeLabel: "SALE",
    rating: 4.6,
    reviews: 3120,
    desc: "7.1 surround sound, noise-cancelling flip mic, 50mm drivers, memory foam ear cushions, 32hr battery.",
    image: "https://placehold.co/480x360/0e1220/00e5ff?text=SonicEdge+X+Headset&font=raleway",
  },
  {
    id: 5,
    name: "NovaTech RTX 5080 Ti",
    category: "hardware",
    categoryLabel: "Graphics Card",
    price: 1099.00,
    originalPrice: 1299.00,
    badge: "hot",
    badgeLabel: "HOT",
    rating: 4.9,
    reviews: 654,
    desc: "16GB GDDR7 VRAM, ray tracing, DLSS 4, triple-fan cooling, PCIe 5.0, capable of 4K 240fps gaming.",
    image: "https://placehold.co/480x360/0e1220/00e5ff?text=RTX+5080+Ti+GPU&font=raleway",
  },
  {
    id: 6,
    name: "NovaTech Apex 16 Pro",
    category: "laptop",
    categoryLabel: "Gaming Laptop",
    price: 1799.00,
    originalPrice: 1999.00,
    badge: "new",
    badgeLabel: "NEW",
    rating: 4.8,
    reviews: 427,
    desc: "16-inch 240Hz QHD OLED, Intel Core i9-14900HX, 32GB DDR5, 1TB NVMe SSD, RTX 4080 laptop GPU.",
    image: "https://placehold.co/480x360/0e1220/00e5ff?text=Apex+16+Pro+Laptop&font=raleway",
  },
];

/* ─────────────────────────────────────────
   CART STATE
   ───────────────────────────────────────── */
let cart = JSON.parse(localStorage.getItem("nt_cart") || "[]");

function saveCart() {
  localStorage.setItem("nt_cart", JSON.stringify(cart));
}

function getCartItem(productId) {
  return cart.find(item => item.id === productId) || null;
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = getCartItem(productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1,
    });
  }

  saveCart();
  updateCartUI();
  showToast(`✓ ${product.name} added to cart`);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
  renderCartItems();
}

function updateQty(productId, delta) {
  const item = getCartItem(productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  updateCartUI();
  renderCartItems();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
  renderCartItems();
}

function cartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function cartItemCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

/* ─────────────────────────────────────────
   RENDER — PRODUCTS
   ───────────────────────────────────────── */
function renderProducts(filter = "all") {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  const filtered = filter === "all"
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === filter);

  grid.innerHTML = "";

  filtered.forEach((product, index) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.style.animationDelay = `${index * 60}ms`;
    card.dataset.id = product.id;

    const badgeHTML = product.badge
      ? `<span class="product-badge badge-${product.badge}">${product.badgeLabel}</span>`
      : "";

    const originalHTML = product.originalPrice
      ? `<span class="product-original">$${product.originalPrice.toFixed(2)}</span>`
      : "";

    const stars = "★".repeat(Math.round(product.rating)) + "☆".repeat(5 - Math.round(product.rating));

    card.innerHTML = `
      ${badgeHTML}
      <div class="product-image-wrap">
        <img
          class="product-img"
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
        />
      </div>
      <div class="product-info">
        <p class="product-category">${product.categoryLabel}</p>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-desc">${product.desc}</p>
        <div class="product-meta">
          <div class="product-price-group">
            <span class="product-price">$${product.price.toFixed(2)}</span>
            ${originalHTML}
          </div>
          <div class="product-rating">
            <span class="stars">${stars}</span>
            <span class="review-count">${product.reviews.toLocaleString()} reviews</span>
          </div>
        </div>
        <button class="add-to-cart" data-id="${product.id}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 01-8 0"/>
          </svg>
          Add to Cart
        </button>
      </div>
    `;

    grid.appendChild(card);
  });

  /* Attach add-to-cart listeners */
  grid.querySelectorAll(".add-to-cart").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id, 10);
      addToCart(id);

      /* Brief visual feedback on the button */
      btn.classList.add("added");
      btn.textContent = "✓ Added!";
      setTimeout(() => {
        btn.classList.remove("added");
        btn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 01-8 0"/>
          </svg>
          Add to Cart`;
      }, 1400);
    });
  });
}

/* ─────────────────────────────────────────
   RENDER — CART SIDEBAR ITEMS
   ───────────────────────────────────────── */
function renderCartItems() {
  const container = document.getElementById("cartItems");
  const emptyMsg  = document.getElementById("cartEmpty");
  const footer    = document.getElementById("cartFooter");
  if (!container) return;

  /* Remove old item rows (keep empty message element) */
  container.querySelectorAll(".cart-item").forEach(el => el.remove());

  if (cart.length === 0) {
    emptyMsg.style.display = "flex";
    footer.style.display   = "none";
    return;
  }

  emptyMsg.style.display = "none";
  footer.style.display   = "flex";

  cart.forEach(item => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.dataset.id = item.id;

    row.innerHTML = `
      <img class="cart-item-img" src="${item.image}" alt="${item.name}" />
      <div class="cart-item-details">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</p>
        <div class="cart-item-qty">
          <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
        </div>
      </div>
      <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove">✕</button>
    `;

    container.appendChild(row);
  });

  /* Qty controls */
  container.querySelectorAll(".qty-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id    = parseInt(btn.dataset.id, 10);
      const delta = btn.dataset.action === "inc" ? 1 : -1;
      updateQty(id, delta);
    });
  });

  /* Remove buttons */
  container.querySelectorAll(".cart-item-remove").forEach(btn => {
    btn.addEventListener("click", () => {
      removeFromCart(parseInt(btn.dataset.id, 10));
    });
  });
}

/* ─────────────────────────────────────────
   UPDATE CART BADGE & TOTALS
   ───────────────────────────────────────── */
function updateCartUI() {
  const count    = cartItemCount();
  const total    = cartTotal();
  const countEl  = document.getElementById("cartCount");
  const totalEl  = document.getElementById("cartTotal");
  const subEl    = document.getElementById("cartSubtotal");

  if (countEl) {
    countEl.textContent = count;
    countEl.classList.toggle("visible", count > 0);
  }

  if (totalEl)  totalEl.textContent  = `$${total.toFixed(2)}`;
  if (subEl)    subEl.textContent    = `$${total.toFixed(2)}`;
}

/* ─────────────────────────────────────────
   CART SIDEBAR OPEN / CLOSE
   ───────────────────────────────────────── */
function openCart() {
  document.getElementById("cartSidebar")?.classList.add("open");
  document.getElementById("cartOverlay")?.classList.add("active");
  document.body.style.overflow = "hidden";
  renderCartItems();
}

function closeCart() {
  document.getElementById("cartSidebar")?.classList.remove("open");
  document.getElementById("cartOverlay")?.classList.remove("active");
  document.body.style.overflow = "";
}

/* ─────────────────────────────────────────
   TOAST NOTIFICATION
   ───────────────────────────────────────── */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

/* ─────────────────────────────────────────
   CATEGORY FILTER
   ───────────────────────────────────────── */
function initCategoryFilter() {
  const chips = document.querySelectorAll(".cat-chip");
  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      chips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      renderProducts(chip.dataset.filter);
    });
  });
}

/* ─────────────────────────────────────────
   MOBILE NAV TOGGLE
   ───────────────────────────────────────── */
function initMobileNav() {
  const toggle = document.getElementById("menuToggle");
  const nav    = document.querySelector(".main-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("mobile-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  /* Close on link click */
  nav.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      nav.classList.remove("mobile-open");
    });
  });
}

/* ─────────────────────────────────────────
   CHECKOUT (DEMO)
   ───────────────────────────────────────── */
function handleCheckout() {
  if (cart.length === 0) return;

  const total = cartTotal().toFixed(2);
  closeCart();
  setTimeout(() => {
    showToast(`🎉 Order placed! Total: $${total}. Thank you!`);
    clearCart();
  }, 300);
}

/* ─────────────────────────────────────────
   SMOOTH SCROLL FOR ANCHOR LINKS
   ───────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });
}

/* ─────────────────────────────────────────
   INIT
   ───────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  /* Render products */
  renderProducts("all");

  /* Restore cart state */
  updateCartUI();

  /* Category filter */
  initCategoryFilter();

  /* Mobile nav */
  initMobileNav();

  /* Smooth scroll */
  initSmoothScroll();

  /* Cart open/close */
  document.getElementById("cartBtn")?.addEventListener("click", openCart);
  document.getElementById("cartClose")?.addEventListener("click", closeCart);
  document.getElementById("cartOverlay")?.addEventListener("click", closeCart);

  /* Cart shop link in empty state */
  document.getElementById("cartShopLink")?.addEventListener("click", closeCart);

  /* Checkout */
  document.getElementById("checkoutBtn")?.addEventListener("click", handleCheckout);

  /* Clear cart */
  document.getElementById("clearCartBtn")?.addEventListener("click", () => {
    clearCart();
    showToast("Cart cleared.");
  });

  /* Escape key closes cart */
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeCart();
  });
});
