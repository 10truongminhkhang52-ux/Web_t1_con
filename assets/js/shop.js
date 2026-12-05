const API_URL = "http://localhost:3000";
const filters = document.getElementById("categoryFilters");
const shopContent = document.getElementById("shopContent");

let categories = [];
let products = [];
let selectedCategory = "all";

function escapeHtml(value) {
  const node = document.createElement("span");
  node.textContent = value ?? "";
  return node.innerHTML;
}

function formatPrice(price, currency = "₩") {
  return `${Number(price).toLocaleString("en-US")}${currency}`;
}

function productCard(product) {
  const oldPrice = product.originalPrice ? `<del>${formatPrice(product.originalPrice, product.currency)}</del>` : "";
  return `<article class="product-card"><a class="product-link" href="./detail.html?id=${encodeURIComponent(product.id)}" aria-label="View ${escapeHtml(product.name)}"><div class="product-image"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" /></div><div class="product-info"><h2>${escapeHtml(product.name)}</h2><p>${formatPrice(product.price, product.currency)} ${oldPrice}</p></div></a></article>`;
}

function renderProducts() {
  const visibleCategories = selectedCategory === "all" ? categories : categories.filter((category) => category.id === selectedCategory);
  const markup = visibleCategories.map((category) => {
    const items = products.filter((product) => product.categoryId === category.id);
    if (!items.length) return "";
    return `<section class="collection" aria-labelledby="category-${category.id}"><div class="collection-heading"><h1 id="category-${category.id}">${escapeHtml(category.name)}</h1></div><div class="product-track" aria-label="${escapeHtml(category.name)} products">${items.map(productCard).join("")}</div><div class="progress-line"><span></span></div></section>`;
  }).join("");
  shopContent.innerHTML = markup || '<p class="shop-status">No products found in this category.</p>';
}

function renderFilters() {
  filters.innerHTML = ['<button class="feat-card active" type="button" data-category="all">All</button>', ...categories.map((category) => `<button class="feat-card" type="button" data-category="${escapeHtml(category.id)}">${escapeHtml(category.name)}</button>`)].join("");
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  filters.querySelectorAll(".feat-card").forEach((item) => item.classList.toggle("active", item === button));
  renderProducts();
});

async function loadShop() {
  try {
    const [categoryResponse, productResponse] = await Promise.all([fetch(`${API_URL}/categories`), fetch(`${API_URL}/products`)]);
    if (!categoryResponse.ok || !productResponse.ok) throw new Error("API request failed");
    [categories, products] = await Promise.all([categoryResponse.json(), productResponse.json()]);
    renderFilters();
    renderProducts();
  } catch (error) {
    shopContent.innerHTML = '<p class="shop-status">Could not load products. Start json-server in <code>assets/js</code> with <code>npm run dev:server</code>.</p>';
  }
}

loadShop();
