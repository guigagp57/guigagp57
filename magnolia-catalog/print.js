const data = window.MAGNOLIA;
const money = (value) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const categoryLabel = (id) => data.categories.find((item) => item.id === id)?.label || id;

function footer(page, total) {
  return `<div class="footer-line"><span>Magnólia Semijoias</span><span>@${data.instagram}</span><span>${page} / ${total}</span></div>`;
}

function cover() {
  return `<section class="sheet cover">
    <div class="cover-photos">
      <img src="images/capa-modelo.jpg" alt="Modelo usando peças Magnólia" />
      <div class="cover-side">
        <img src="images/capa-estojo.jpg" alt="Brincos no estojo" />
        <img src="images/capa-orelha.jpg" alt="Brincos na orelha" />
      </div>
    </div>
    <div class="cover-copy">
      <p class="kicker">Catálogo</p>
      <h1>Magnólia<br /><em>Semijoias</em></h1>
      <p>${data.tagline}. Brincos, colares, conjuntos e braceletes, com preço, fotos e o que cada peça inclui.</p>
    </div>
  </section>`;
}

function indexPage(page, total) {
  const rows = data.products
    .map((product) => {
      const note = product.priceNote ? ` ${product.priceNote}` : "";
      return `<article><span class="code">${product.code}</span><span class="name">${product.name}</span><span class="price">${money(product.price)}${note}</span></article>`;
    })
    .join("");
  return `<section class="sheet">
    <div class="pad">
      <p class="kicker">Sumário</p>
      <h2>As peças desta coleção</h2>
      <div class="index">${rows}</div>
    </div>
    ${footer(page, total)}
  </section>`;
}

function productPage(product, page, total) {
  const [hero, ...rest] = product.images;
  const extras = rest
    .slice(0, 3)
    .map((image) => `<img src="${image.src}" alt="${image.alt}" />`)
    .join("");
  const note = product.priceNote ? `<span>${product.priceNote}</span>` : "";
  return `<section class="sheet">
    <div class="product">
      <div class="product-top"><span>${product.code}</span><span>${categoryLabel(product.category)}</span></div>
      <div class="product-main">
        <img class="hero-photo" src="${hero.src}" alt="${hero.alt}" />
        <div>
          ${product.badge ? `<span class="badge">${product.badge}</span>` : ""}
          <h2>${product.name}</h2>
          <div class="price">${money(product.price)}${note}</div>
          <p>${product.summary}</p>
          <p><strong>Inclui:</strong> ${product.includes}</p>
          <ul>${product.details.map((line) => `<li>${line}</li>`).join("")}</ul>
          ${extras ? `<div class="side-photos">${extras}</div>` : ""}
        </div>
      </div>
      <div class="product-foot"><span>Magnólia Semijoias</span><span>${page} / ${total}</span></div>
    </div>
  </section>`;
}

function infoPage(page, total) {
  return `<section class="sheet">
    <div class="pad">
      <p class="kicker">Pedido</p>
      <h2>Como comprar</h2>
      <div class="info-card"><h3>1. Escolha a peça</h3><p>Anote o código, o nome e a versão, quando houver prata, dourado ou cor.</p></div>
      <div class="info-card"><h3>2. Envie no Instagram</h3><p>Mande o pedido para @${data.instagram} e confirme a disponibilidade.</p></div>
      <div class="info-card"><h3>Retirada em Águas Claras</h3><p>Também há envio por Uber. O frete fica por conta do cliente.</p></div>
      <div class="info-card"><h3>Pagamento</h3><p>Pix, débito ou crédito. Cartões de crédito e débito somente via link de pagamento.</p></div>
    </div>
    ${footer(page, total)}
  </section>`;
}

function closePage(page, total) {
  return `<section class="sheet">
    <div class="close">
      <p class="kicker">Magnólia Semijoias</p>
      <h2>Me siga para acompanhar tudo em tempo real</h2>
      <div class="handle">@${data.instagram}</div>
      <p>${data.tagline}</p>
    </div>
    ${footer(page, total)}
  </section>`;
}

const total = data.products.length + 4;
const pages = [cover(), indexPage(2, total)];
data.products.forEach((product, index) => {
  pages.push(productPage(product, index + 3, total));
});
pages.push(infoPage(total - 1, total));
pages.push(closePage(total, total));
document.getElementById("catalog").innerHTML = pages.join("");
