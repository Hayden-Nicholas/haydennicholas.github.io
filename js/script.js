document.addEventListener("DOMContentLoaded", () => {
  let cart = JSON.parse(localStorage.getItem("vintageThriftCart")) || [];
  const cartUI = document.createElement("div");
  cartUI.innerHTML = `
    <div class="cart-overlay" id="cartOverlay"></div>
    <aside class="cart-drawer" id="cartDrawer" aria-label="Shopping Cart">
      <div class="cart-drawer-header">
        <h2>Your Thrift Bag</h2>
        <button class="close-cart-btn" id="closeCartBtn" aria-label="Close Cart">&times;</button>
      </div>
      <div class="cart-items-list" id="cartItemsList"></div>
      <div class="cart-drawer-footer">
        <div class="cart-total-row">
          <span>Total:</span>
          <span id="cartTotalAmount">GHC 0.00</span>
        </div>
        <button class="checkout-btn" id="checkoutBtn">Order via WhatsApp</button>
      </div>
    </aside>
  `;
  document.body.appendChild(cartUI);

  
  const cartBtn = document.querySelector("[data-cart-open], .cart-btn");
  const badge = document.querySelector("[data-cart-count], .badge");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartDrawer = document.getElementById("cartDrawer");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartTotalAmount = document.getElementById("cartTotalAmount");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");

  // Mobile Menu Toggle
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      nav.classList.toggle("active");
    });
  }

  
  function openCart() {
    cartOverlay.classList.add("open");
    cartDrawer.classList.add("open");
  }

  function closeCart() {
    cartOverlay.classList.remove("open");
    cartDrawer.classList.remove("open");
  }

  if (cartBtn) cartBtn.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);

  
  function saveCart() {
    localStorage.setItem("vintageThriftCart", JSON.stringify(cart));
    renderCart();
  }

  function renderCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    if (badge) badge.textContent = totalCount;

    if (cart.length === 0) {
      cartItemsList.innerHTML = `<p class="cart-empty-msg">Your cart is currently empty.<br>Grab a 1-of-1 piece before it vanishes!</p>`;
      cartTotalAmount.textContent = "GHC 0.00";
      return;
    }

    let totalPrice = 0;
    cartItemsList.innerHTML = cart
      .map((item) => {
        const itemTotal = item.price * item.qty;
        totalPrice += itemTotal;
        return `
          <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.title}">
            <div class="cart-item-details">
              <small style="color:#b91c1c; font-weight:700; font-size:10px; text-transform:uppercase;">${item.category || ""}</small>
              <h4 class="cart-item-title">${item.title}</h4>
              <div class="cart-item-price">GHC ${itemTotal.toFixed(2)}</div>
              <div class="cart-qty-controls">
                <button class="qty-btn" data-action="decrease" data-id="${item.id}">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
                <button class="remove-item-btn" data-action="remove" data-id="${item.id}">Remove</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    cartTotalAmount.textContent = `GHC ${totalPrice.toFixed(2)}`;
  }

  
  cartItemsList.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const productId = btn.dataset.id;
    const action = btn.dataset.action;
    const itemIndex = cart.findIndex((item) => item.id === productId);

    if (itemIndex === -1) return;

    if (action === "increase") {
      cart[itemIndex].qty += 1;
    } else if (action === "decrease") {
      if (cart[itemIndex].qty > 1) {
        cart[itemIndex].qty -= 1;
      } else {
        cart.splice(itemIndex, 1);
      }
    } else if (action === "remove") {
      cart.splice(itemIndex, 1);
    }

    saveCart();
  });

  
  document.addEventListener("click", (e) => {
    const button = e.target.closest(".add-cart-btn");
    if (!button) return;

    const card = button.closest(".product-card");
    if (!card) return;

    const id = button.dataset.id || card.dataset.productId || card.querySelector(".product-title").textContent.trim();
    const category = card.querySelector(".product-category")
      ? card.querySelector(".product-category").textContent.trim()
      : "ITEM";
    const title = card.querySelector(".product-title").textContent.trim();
    const priceText = card.querySelector(".current-price").textContent.trim();
    const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;
    const image = card.querySelector("img") ? card.querySelector("img").getAttribute("src") : "";

    const existingItem = cart.find((item) => item.id === id);

    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({ id, category, title, price, image, qty: 1 });
    }

    saveCart();
    openCart(); 

    const originalText = button.textContent;
    button.textContent = "Added!";
    button.style.backgroundColor = "#7f1d1d";
    setTimeout(() => {
      button.textContent = originalText;
      button.style.backgroundColor = "";
    }, 800);
  });

  
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const lines = cart.map(
      (item) => `• [${item.category || "ITEM"}] ${item.title} (x${item.qty}) - GHC ${(item.price * item.qty).toFixed(2)}`
    );
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const message = `Hello Vintage Thrift! I'd like to order:\n\n${lines.join("\n")}\n\nTotal: GHC ${total.toFixed(2)}`;

    const waLink = document.querySelector(".btn-whatsapp");
    if (waLink && waLink.href && waLink.href.includes("wa.me")) {
      const baseUrl = waLink.href.split("?")[0];
      window.open(`${baseUrl}?text=${encodeURIComponent(message)}`, "_blank");
    } else {
      alert("Order Ready!\n\n" + message);
    }
  });

  
  renderCart();
});
