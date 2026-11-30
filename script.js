const products = {
  "special-grill": { name: "Special Grill Sandwich", price: 450 },
  "classic-platter": { name: "Classic Shawarma Platter", price: 500 },
  "shawarma-wrap": { name: "Flame-Grilled Shawarma", price: 350 },
  "loaded-fries": { name: "Loaded Grill Fries", price: 250 },
};

const cart = new Map();
const drawer = document.querySelector("#cart-drawer");
const backdrop = document.querySelector(".drawer-backdrop");
const cartItems = document.querySelector(".cart-items");
const emptyCart = document.querySelector(".cart-empty");
const drawerFooter = document.querySelector(".drawer-footer");
const cartTotal = document.querySelector("#cart-total");
const cartCount = document.querySelector(".cart-count");
const checkoutMessage = document.querySelector(".checkout-message");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

document.querySelector("#year").textContent = new Date().getFullYear();

const carousel = document.querySelector(".hero-carousel");
const slides = [...carousel.querySelectorAll("[data-slide]")];
let activeSlide = 0;
let rotationTimer;

function showSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activeSlide;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });
}

function updateCarouselRotation() {
  window.clearInterval(rotationTimer);
  if (document.hidden) return;
  rotationTimer = window.setInterval(() => showSlide(activeSlide + 1), 2000);
}

document.addEventListener("visibilitychange", updateCarouselRotation);
updateCarouselRotation();

function openCart() {
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  drawer.inert = false;
  backdrop.hidden = false;
  document.body.classList.add("drawer-open");
  drawer.querySelector(".drawer-close").focus();
}

function closeCart() {
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  drawer.inert = true;
  backdrop.hidden = true;
  document.body.classList.remove("drawer-open");
}

function renderCart() {
  const entries = [...cart.entries()];
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);

  cartItems.replaceChildren();
  for (const [id, quantity] of entries) {
    const product = products[id];
    const row = document.createElement("article");
    row.className = "cart-row";
    row.innerHTML = `
      <div>
        <h3>${product.name}</h3>
        <p>Rs. ${product.price.toLocaleString("en")} each</p>
        <div class="quantity-control" aria-label="Quantity for ${product.name}">
          <button type="button" data-quantity="-1" data-product="${id}" aria-label="Remove one ${product.name}">−</button>
          <span>${quantity}</span>
          <button type="button" data-quantity="1" data-product="${id}" aria-label="Add one ${product.name}">+</button>
        </div>
      </div>
      <strong class="cart-row-total">Rs. ${(product.price * quantity).toLocaleString("en")}</strong>`;
    cartItems.append(row);
  }

  cartTotal.textContent = total.toLocaleString("en");
  cartCount.textContent = itemCount;
  cartCount.classList.toggle("has-items", itemCount > 0);
  cartCount.setAttribute("aria-label", `${itemCount} ${itemCount === 1 ? "item" : "items"} in cart`);
  emptyCart.classList.toggle("is-visible", itemCount === 0);
  drawerFooter.hidden = itemCount === 0;
  checkoutMessage.textContent = "";
}

document.querySelectorAll("[data-open-cart]").forEach((button) => {
  button.addEventListener("click", openCart);
});

document.querySelectorAll("[data-close-cart]").forEach((button) => {
  button.addEventListener("click", closeCart);
});

document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.addToCart;
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    openCart();
  });
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const id = button.dataset.product;
  const quantity = (cart.get(id) || 0) + Number(button.dataset.quantity);
  if (quantity > 0) cart.set(id, quantity);
  else cart.delete(id);
  renderCart();
});

document.querySelector(".checkout-button").addEventListener("click", () => {
  checkoutMessage.textContent = "Your order summary is ready. Please contact the restaurant to confirm your order.";
});

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("is-open", !isOpen);
});

mainNav.addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  mainNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && drawer.classList.contains("is-open")) closeCart();
});

renderCart();
