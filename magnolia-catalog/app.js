const data = window.MAGNOLIA;
const money = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const state = {
  category: "todos",
  query: "",
  productId: null,
  imageIndex: 0,
  variantId: null,
  bag: loadBag(),
};

const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const search = document.getElementById("search");
const count = document.getElementById("count");
const overlay = document.getElementById("overlay");
const productSheet = document.getElementById("product-sheet");
const productBody = document.getElementById("product-body");
const bagSheet = document.getElementById("bag-sheet");
const bagBody = document.getElementById("bag-body");
const bagCount = document.getElementById("bag-count");
const toast = document.getElementById("toast");

function loadBag() {
  try {
    const saved = JSON.parse(localStorage.getItem("magnolia-pedido") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveBag() {
  localStorage.setItem("magnolia-pedido", JSON.stringify(state.bag));
  renderBagCount();
}

function productById(id) {
  return data.products.find((item) => item.id === id);
}

function categoryLabel(id) {
  return data.categories.find((item) => item.id === id)?.label || id;
}

function visibleProducts() {
  const query = state.query.trim().toLowerCase();
  return data.products.filter((product) => {
    const categoryOk = state.category === "todos" || product.category === state.category;
    const haystack = [product.name, product.code, product.summary, product.category, ...(product.variants || []).map((v) => v.label)]
      .join(" ")
      .toLowerCase();
    return categoryOk && (!query || haystack.includes(query));
  });
}

function priceHtml(product) {
  const note = product.priceNote ? `<small>${product.priceNote}</small>` : "<small> </small>";
  return `<div class="price">${money(product.price)}${note}</div>`;
}

function renderFilters() {
  filters.innerHTML = data.categories
    .map(
      (category) =>
        `<button class="chip" type="button" data-category="${category.id}" aria-pressed="${state.category === category.id}">${category.label}</button>`
    )
    .join("");
}

function renderGrid() {
  const products = visibleProducts();
  count.textContent = products.length === 1 ? "1 peça" : `${products.length} peças`;
  if (!products.length) {
    grid.innerHTML = `<p class="empty">Nenhuma peça encontrada. Tente outro nome ou categoria.</p>`;
    return;
  }
  grid.innerHTML = products
    .map((product) => {
      const photo = product.images[0];
      return `<button class="card" type="button" data-open="${product.id}">
        <div class="card-photo"><img src="${photo.src}" alt="${photo.alt}" /></div>
        <div class="card-body">
          ${product.badge ? `<span class="badge">${product.badge}</span>` : ""}
          <div class="meta"><span>${product.code}</span><span>${categoryLabel(product.category)}</span></div>
          <h3>${product.name}</h3>
          <p>${product.summary}</p>
          ${priceHtml(product)}
        </div>
      </button>`;
    })
    .join("");
}

function renderBagCount() {
  const total = state.bag.reduce((sum, item) => sum + item.qty, 0);
  bagCount.textContent = String(total);
}

function variantLabel(product, variantId) {
  return product.variants.find((item) => item.id === variantId)?.label || "";
}

function renderProduct() {
  const product = productById(state.productId);
  if (!product) return;
  const image = product.images[state.imageIndex] || product.images[0];
  const thumbs =
    product.images.length > 1
      ? `<div class="thumbs">${product.images
          .map(
            (item, index) =>
              `<button type="button" data-image="${index}" aria-current="${index === state.imageIndex}" aria-label="Foto ${index + 1}"><img src="${item.src}" alt="" /></button>`
          )
          .join("")}</div>`
      : "";
  const variants = product.variants.length
    ? `<p>Escolha a versão</p><div class="variants">${product.variants
        .map(
          (variant) =>
            `<button class="variant" type="button" data-variant="${variant.id}" aria-pressed="${state.variantId === variant.id}">${variant.label}</button>`
        )
        .join("")}</div>`
    : "";

  document.getElementById("product-code").textContent = `${product.code} · ${categoryLabel(product.category)}`;
  productBody.innerHTML = `
    <div class="product-layout">
      <div class="gallery">
        <img class="main" src="${image.src}" alt="${image.alt}" />
        ${thumbs}
      </div>
      <div>
        ${product.badge ? `<span class="badge">${product.badge}</span>` : ""}
        <h2 id="product-title">${product.name}</h2>
        ${priceHtml(product)}
        <p>${product.summary}</p>
        <p><strong>Inclui:</strong> ${product.includes}</p>
        <ul class="detail-list">${product.details.map((line) => `<li>${line}</li>`).join("")}</ul>
        ${variants}
        <p class="hint" id="variant-hint"></p>
        <div class="sheet-actions">
          <button class="btn btn-gold" type="button" id="add-product">Adicionar ao pedido</button>
        </div>
      </div>
    </div>`;
}

function bagTotal() {
  return state.bag.reduce((sum, item) => {
    const product = productById(item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

function orderMessage() {
  const lines = state.bag.map((item) => {
    const product = productById(item.id);
    const version = item.variantId ? ` · ${variantLabel(product, item.variantId)}` : "";
    return `• ${product.code} ${product.name}${version} — ${item.qty}x ${money(product.price)}`;
  });
  return [
    "Olá! Quero pedir estas peças da Magnólia:",
    ...lines,
    `Total das peças: ${money(bagTotal())}`,
    "Pode confirmar disponibilidade, retirada ou envio?",
  ].join("\n");
}

function renderBag() {
  if (!state.bag.length) {
    bagBody.innerHTML = `<p class="empty">Seu pedido está vazio. Abra uma peça e toque em adicionar.</p>`;
    return;
  }
  bagBody.innerHTML = `
    <ul class="bag-list">
      ${state.bag
        .map((item, index) => {
          const product = productById(item.id);
          const version = item.variantId ? variantLabel(product, item.variantId) : product.includes;
          return `<li class="bag-item">
            <img src="${product.images[0].src}" alt="" />
            <div>
              <strong>${product.name}</strong>
              <span>${product.code} · ${version}</span>
              <span>${money(product.price)}</span>
            </div>
            <div class="qty">
              <button type="button" data-qty="${index}" data-delta="-1" aria-label="Diminuir">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty="${index}" data-delta="1" aria-label="Aumentar">+</button>
            </div>
          </li>`;
        })
        .join("")}
    </ul>
    <div class="bag-total"><span>Total das peças</span><strong>${money(bagTotal())}</strong></div>
    <p class="bag-note">O frete do Uber, quando houver, é combinado à parte. A disponibilidade é confirmada no Instagram.</p>
    <div class="sheet-actions">
      <button class="btn btn-gold" type="button" id="copy-order">Copiar mensagem</button>
    </div>
    <div class="sheet-actions">
      <a class="btn btn-line" href="${data.instagramUrl}" target="_blank" rel="noopener">Abrir Instagram</a>
    </div>`;
}

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function setOverlay(open) {
  overlay.classList.toggle("open", open);
}

function openProduct(id) {
  const product = productById(id);
  if (!product) return;
  state.productId = id;
  state.imageIndex = 0;
  state.variantId = product.variants.length === 1 ? product.variants[0].id : null;
  renderProduct();
  productSheet.classList.add("open");
  productSheet.setAttribute("aria-hidden", "false");
  setOverlay(true);
  history.replaceState(null, "", `#peca/${id}`);
}

function closeProduct() {
  productSheet.classList.remove("open");
  productSheet.setAttribute("aria-hidden", "true");
  state.productId = null;
  if (!bagSheet.classList.contains("open")) setOverlay(false);
  if (location.hash.startsWith("#peca/")) history.replaceState(null, "", "#pecas");
}

function openBag() {
  renderBag();
  bagSheet.classList.add("open");
  bagSheet.setAttribute("aria-hidden", "false");
  setOverlay(true);
}

function closeBag() {
  bagSheet.classList.remove("open");
  bagSheet.setAttribute("aria-hidden", "true");
  if (!productSheet.classList.contains("open")) setOverlay(false);
}

function addCurrentProduct() {
  const product = productById(state.productId);
  if (!product) return;
  if (product.variants.length && !state.variantId) {
    document.getElementById("variant-hint").textContent = "Escolha a versão antes de adicionar.";
    return;
  }
  const existing = state.bag.find((item) => item.id === product.id && item.variantId === state.variantId);
  if (existing) existing.qty += 1;
  else state.bag.push({ id: product.id, variantId: state.variantId, qty: 1 });
  saveBag();
  showToast("Peça adicionada ao pedido");
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  renderFilters();
  renderGrid();
});

search.addEventListener("input", () => {
  state.query = search.value;
  renderGrid();
});

grid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-open]");
  if (card) openProduct(card.dataset.open);
});

productBody.addEventListener("click", (event) => {
  const imageButton = event.target.closest("[data-image]");
  if (imageButton) {
    state.imageIndex = Number(imageButton.dataset.image);
    renderProduct();
    return;
  }
  const variantButton = event.target.closest("[data-variant]");
  if (variantButton) {
    state.variantId = variantButton.dataset.variant;
    renderProduct();
    return;
  }
  if (event.target.id === "add-product") addCurrentProduct();
});

bagBody.addEventListener("click", async (event) => {
  const qtyButton = event.target.closest("[data-qty]");
  if (qtyButton) {
    const index = Number(qtyButton.dataset.qty);
    const delta = Number(qtyButton.dataset.delta);
    state.bag[index].qty += delta;
    if (state.bag[index].qty <= 0) state.bag.splice(index, 1);
    saveBag();
    renderBag();
    return;
  }
  if (event.target.id === "copy-order") {
    const message = orderMessage();
    try {
      await navigator.clipboard.writeText(message);
      showToast("Mensagem copiada");
    } catch {
      showToast("Copie a mensagem manualmente");
      window.prompt("Copie a mensagem do pedido", message);
    }
  }
});

document.getElementById("open-bag").addEventListener("click", openBag);
document.getElementById("close-bag").addEventListener("click", closeBag);
document.getElementById("close-product").addEventListener("click", closeProduct);
overlay.addEventListener("click", () => {
  closeProduct();
  closeBag();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeProduct();
    closeBag();
  }
});

renderFilters();
renderGrid();
renderBagCount();

const hash = location.hash.match(/^#peca\/([a-z0-9-]+)/);
if (hash) openProduct(hash[1]);
