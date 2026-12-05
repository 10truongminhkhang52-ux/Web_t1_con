const API_URL = "http://localhost:3000";
const detailRoot = document.getElementById("productDetail");
const productId = new URLSearchParams(window.location.search).get("id");
let product;
let quantity = 1;

function escapeHtml(value) {
  const node = document.createElement("span");
  node.textContent = value ?? "";
  return node.innerHTML;
}

function formatPrice(price, currency = "₩") {
  return `${Number(price).toLocaleString("en-US")}${currency}`;
}

function renderProduct() {
  const total = product.price * quantity;
  detailRoot.innerHTML = `
    <section class="product-picture"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" /></section>
    <section class="product-info">
      <div class="title-row"><h1>${escapeHtml(product.name)}</h1><span class="icons" aria-hidden="true">♡</span></div>
      <h2>${formatPrice(product.price, product.currency)}</h2>
      <p>${escapeHtml(product.description || "")}</p>
      <div class="line"></div>
      <div class="option-row"><span>${escapeHtml(product.name)}</span><div class="quantity"><button type="button" data-action="decrease" aria-label="Decrease quantity">−</button><span>${quantity}</span><button type="button" data-action="increase" aria-label="Increase quantity">+</button></div><strong>${formatPrice(total, product.currency)}</strong></div>
      <div class="line"></div>
      <div class="total-row"><strong>TOTAL</strong><b>${formatPrice(total, product.currency)}</b></div>
      <div class="buttons"><button type="button" data-action="buy" class="buy-button">Buy now</button><button type="button" data-action="cart" class="cart-button">Add to cart</button></div>
      <div class="payment-box"><p>Easy payment</p><button type="button">Pay</button><button type="button">kakao pay</button></div>
    </section>`;
}

function addToCart() {
  const cart = JSON.parse(localStorage.getItem("t1-cart") || "[]");
  const existingItem = cart.find((item) => item.productId === product.id);
  if (existingItem) existingItem.quantity += quantity;
  else cart.push({ productId: product.id, quantity });
  localStorage.setItem("t1-cart", JSON.stringify(cart));
  alert(`${product.name} was added to your cart.`);
}

detailRoot.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  if (action === "decrease") quantity = Math.max(1, quantity - 1);
  if (action === "increase") quantity += 1;
  if (action === "cart") addToCart();
  if (action === "buy")
    alert(`Checkout is ready for ${quantity} × ${product.name}.`);
  if (action === "decrease" || action === "increase") renderProduct();
});

async function loadProduct() {
  if (!productId) {
    detailRoot.innerHTML =
      '<p>Product not found. <a href="./shop.html">Return to the shop</a>.</p>';
    return;
  }
  try {
    const response = await fetch(
      `${API_URL}/products/${encodeURIComponent(productId)}`,
    );
    if (!response.ok) throw new Error("Product not found");
    product = await response.json();
    document.title = `${product.name} | T1 Official Shop`;
    renderProduct();
  } catch (error) {
    detailRoot.innerHTML =
      '<p>Could not load this product. Make sure json-server is running, then <a href="./shop.html">return to the shop</a>.</p>';
  }
}

loadProduct();
