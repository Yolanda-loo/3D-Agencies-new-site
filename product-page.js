(() => {
  'use strict';
  const catalog = window.THREED_CATALOG || [];
  const target = document.getElementById('productDetail');
  if (!target) return;
  const params = new URLSearchParams(window.location.search);
  const sku = params.get('sku');
  const product = catalog.find((item) => item.sku.toLowerCase() === String(sku || '').toLowerCase() || item.id.toLowerCase() === String(sku || '').toLowerCase());
  const money = (price) => price == null ? 'Confirm with sales' : `R${Number(price).toFixed(2)}`;
  if (!product) {
    document.title = 'Product not found | Three-D Agencies';
    const message = document.createElement('section'); message.className = 'not-found';
    const heading = document.createElement('h1'); heading.textContent = 'Product not found';
    const copy = document.createElement('p'); copy.textContent = 'We could not find that catalogue item. Browse the products page to see available listings.';
    const link = document.createElement('a'); link.className = 'button button-primary'; link.href = 'products.html'; link.textContent = 'Browse all products';
    message.append(heading, copy, link); target.append(message); return;
  }
  document.title = `${product.name} | Three-D Agencies`;
  document.getElementById('productBreadcrumb').textContent = product.name;
  const article = document.createElement('article'); article.className = 'product-detail';
  const visual = document.createElement('div'); visual.className = 'product-detail-visual';
  if (product.image) { const image = document.createElement('img'); image.src = product.image; image.alt = product.name; image.onerror = () => { const fallback = document.createElement('div'); fallback.className = 'product-placeholder'; fallback.textContent = 'Product image unavailable'; image.replaceWith(fallback); }; visual.append(image); }
  else { const fallback = document.createElement('div'); fallback.className = 'product-placeholder'; fallback.textContent = 'Product image unavailable'; visual.append(fallback); }
  const body = document.createElement('div'); body.className = 'product-detail-copy';
  const category = document.createElement('p'); category.className = 'eyebrow'; category.textContent = product.category;
  const heading = document.createElement('h1'); heading.textContent = product.name;
  const sku = document.createElement('p'); sku.className = 'sku'; sku.textContent = `SKU: ${product.sku}`;
  const description = document.createElement('p'); description.textContent = product.description;
  const specsTitle = document.createElement('h2'); specsTitle.textContent = 'Listed product details';
  const specs = document.createElement('ul'); product.tags.forEach((tag) => { const item = document.createElement('li'); item.textContent = tag; specs.append(item); });
  const price = document.createElement('p'); price.className = 'product-detail-price'; price.textContent = `Indicative listed price: ${money(product.price)}`;
  const note = document.createElement('p'); note.className = 'small'; note.textContent = 'Prices, availability, specifications and suitability are not guaranteed. Please confirm current information with sales before ordering.';
  const quote = document.createElement('a'); quote.className = 'button button-primary'; quote.href = `mailto:sales@three-d.co.za?subject=${encodeURIComponent(`Quote request: ${product.name}`)}&body=${encodeURIComponent(`Hello, please provide current pricing and availability for ${product.name} (SKU: ${product.sku}).`)}`; quote.textContent = 'Request a quote';
  const back = document.createElement('a'); back.className = 'button button-secondary'; back.href = 'products.html'; back.textContent = 'Back to products';
  const actions = document.createElement('div'); actions.className = 'product-detail-actions'; actions.append(quote, back);
  body.append(category, heading, sku, description, specsTitle, specs, price, note, actions); article.append(visual, body); target.append(article);
})();
