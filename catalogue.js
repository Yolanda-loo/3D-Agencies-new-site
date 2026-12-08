(() => {
  'use strict';
  const catalog = window.THREED_CATALOG || [];
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const filters = document.getElementById('categoryFilters');
  const search = document.getElementById('catalogSearch');
  const count = document.getElementById('productCount');
  let selected = 'All';
  const normalize = (value) => String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const money = (price) => price == null ? 'Confirm with sales' : `R${Number(price).toFixed(2)}`;
  function render() {
    const term = normalize(search.value.trim());
    const visible = catalog.filter((p) => (selected === 'All' || selected === p.category) && (!term || normalize([p.name, p.sku, p.category, p.description, ...p.tags, ...p.aliases].join(' ')).includes(term)));
    count.textContent = `${visible.length} ${visible.length === 1 ? 'product' : 'products'}`;
    grid.replaceChildren();
    if (!visible.length) { const empty = document.createElement('p'); empty.className = 'empty-state'; empty.textContent = 'No products found. Try another name, SKU or category.'; grid.append(empty); return; }
    visible.forEach((product) => {
      const card = document.createElement('article'); card.className = 'product-card';
      const visual = document.createElement('div'); visual.className = 'product-visual';
      if (product.image) { const img = document.createElement('img'); img.src = product.image; img.alt = product.name; img.loading = 'lazy'; img.className = 'product-image'; img.onerror = () => { const placeholder = document.createElement('div'); placeholder.className = 'product-placeholder'; placeholder.textContent = 'Product image unavailable'; img.replaceWith(placeholder); }; visual.append(img); }
      else { const placeholder = document.createElement('div'); placeholder.className = 'product-placeholder'; placeholder.textContent = 'Product image unavailable'; visual.append(placeholder); }
      const body = document.createElement('div'); body.className = 'product-body';
      const category = document.createElement('p'); category.className = 'product-category'; category.textContent = product.category;
      const title = document.createElement('h2'); title.className = 'product-card-title'; title.textContent = product.name;
      const sku = document.createElement('p'); sku.className = 'sku'; sku.textContent = `SKU: ${product.sku}`;
      const specs = document.createElement('p'); specs.className = 'product-specs'; specs.textContent = product.tags.join(' · ');
      const price = document.createElement('p'); price.className = 'product-price'; price.textContent = money(product.price);
      const actions = document.createElement('div'); actions.className = 'card-actions';
      const details = document.createElement('a'); details.className = 'button button-primary'; details.href = `product.html?sku=${encodeURIComponent(product.sku)}`; details.textContent = 'View product';
      const quote = document.createElement('a'); quote.className = 'button button-secondary'; quote.href = `mailto:sales@three-d.co.za?subject=${encodeURIComponent(`Quote request: ${product.name}`)}&body=${encodeURIComponent(`Hello, please provide a current quote for ${product.name} (SKU: ${product.sku}).`)}`; quote.textContent = 'Request quote';
      actions.append(details, quote); body.append(category, title, sku, specs, price, actions); card.append(visual, body); grid.append(card);
    });
  }
  if (filters) {
    ['All', ...new Set(catalog.map((p) => p.category))].forEach((name) => { const button = document.createElement('button'); button.type = 'button'; button.className = `filter-button${name === selected ? ' is-active' : ''}`; button.setAttribute('aria-pressed', String(name === selected)); button.textContent = name; button.addEventListener('click', () => { selected = name; filters.querySelectorAll('button').forEach((b) => { const active = b.textContent === selected; b.classList.toggle('is-active', active); b.setAttribute('aria-pressed', String(active)); }); render(); }); filters.append(button); });
  }
  search.addEventListener('input', render);
  render();
})();
