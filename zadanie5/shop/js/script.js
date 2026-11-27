// Data and application state.
const PRODUCTS = [
  { id: 1, name: "Zvonček na bicykel", price: 8.5, tags: ["bike"] },
  { id: 2, name: "Fľaša na vodu", price: 12, tags: ["sport"] },
  { id: 3, name: "Svetlá na bicykel", price: 24.9, tags: ["bike", "safety"] },
];

const cart = [];
let discountActive = false;

// References to existing page elements.
const list = document.getElementById("products");
const statusText = document.getElementById("status");
const reloadButton = document.getElementById("reload");
const discountButton = document.getElementById("discount");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

// Create one product row and its click handler.
function createProductItem(product) {
  const item = document.createElement("li");

  const name = document.createElement("span");
  name.textContent = product.name;

  const price = document.createElement("span");
  price.textContent = `${product.price.toFixed(2)} €`;

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Do košíka";
  button.addEventListener("click", () => addToCart(product));

  item.append(name, price, button);
  return item;
}

// Replace the previous list with a new set of rows.
function renderProducts(products) {
  const fragment = document.createDocumentFragment();

  for (const product of products) {
    fragment.appendChild(createProductItem(product));
  }

  list.replaceChildren(fragment);
}

function addToCart(product) {
  cart.push(product);
  renderCart();
}

// Return new objects without changing catalog or cart prices.
function applyDiscount(items) {
  return items.map((item) => ({ ...item, price: item.price * 0.9 }));
}

function renderCart() {
  const items = discountActive ? applyDiscount(cart) : cart;
  const total = items.reduce((sum, item) => sum + item.price, 0);

  cartCount.textContent = cart.length;
  cartTotal.textContent = total.toFixed(2);
}

// Simulate a server: 1.5-second delay and a 30% failure probability.
function loadProducts() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.3) {
        reject(new Error("Server neodpovedá"));
      } else {
        resolve(structuredClone(PRODUCTS));
      }
    }, 1500);
  });
}

async function showProducts() {
  statusText.textContent = "Načítavam…";
  reloadButton.disabled = true;

  try {
    const products = await loadProducts();
    renderProducts(products);
    statusText.textContent = `Načítaných produktov: ${products.length}`;
  } catch (error) {
    statusText.textContent = `Chyba: ${error.message}. Skúste to znova.`;
  } finally {
    reloadButton.disabled = false;
  }
}

// Register handlers, then perform the first load.
reloadButton.addEventListener("click", showProducts);

discountButton.addEventListener("click", () => {
  discountActive = !discountActive;
  discountButton.textContent = discountActive ? "Zrušiť zľavu" : "Zľava 10 %";
  renderCart();
});

renderCart();
showProducts();
