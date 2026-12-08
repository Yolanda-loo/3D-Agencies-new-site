(() => {
  'use strict';

  // This is the catalogue used by the cards, quote list, BOM matcher, and product guide.
  const products = [
    { id: 'LUG-120-12', sku: '120-12-LUG', name: 'High Conductivity Lugs & Ferrules', category: 'Lugs', price: 48.5, tags: ['120mm²', 'Heavy Duty', 'Copper'], description: 'Copper lug for power distribution and cable termination.', image: 'assets/images/copper-lugs.jpeg', aliases: ['copper lug', 'cable lug', 'ferrule', 'termination'] },
    { id: 'HS-DW-19', sku: 'DW-19/6-3:1', name: 'Insulating Heatshrink Tubing (Polyolefin)', category: 'Heatshrink', price: 85, tags: ['3:1 shrink ratio', 'Polyolefin', 'Adhesive lined'], description: 'Heatshrink tubing for electrical insulation and cable protection.', aliases: ['heat shrink', 'heatshrink', 'insulation tube', 'sleeving'] },
    { id: 'GLAND-WP-01', sku: 'M20-CBL-GLD', name: 'Weatherproof Cable Glands', category: 'Cable Management', price: 32, tags: ['IP68 listed', 'Nickel-plated brass', 'Cable entry'], description: 'Cable gland for protected cable entry. Confirm sizing and application with sales.', image: 'assets/images/miscellaneous.png', aliases: ['gland', 'cable entry', 'weatherproof', 'ip68'] },
    { id: 'UNI-UT33P', sku: 'UT33+', name: 'UNI-T UT33+ DIY Digital Multimeter', category: 'Instruments', price: 495, tags: ['CAT II 600V listed', 'Digital multimeter'], description: 'UNI-T digital multimeter. Verify manufacturer specifications and safe-use requirements before use.', image: 'assets/images/measuring-tools.png', aliases: ['multimeter', 'meter', 'voltage tester', 'test instrument'] },
    { id: 'MAK-DRV-18V', sku: 'DHF484Z', name: 'Makita Cordless Power Tools Range', category: 'Tools', price: 2890, tags: ['18V LXT listed', 'Brushless listed'], description: 'Makita cordless tool listing. Confirm model, included accessories and stock with sales.', image: 'assets/images/crimpers.jpeg', aliases: ['makita', 'drill', 'power tool', 'cordless'] },
    { id: 'HYD-HP240', sku: 'HP240', name: 'HP240 Hydraulic Crimping Tool', category: 'Tools', price: 3450, tags: ['16–240mm² listed', 'Hydraulic', 'Die set listed'], description: 'Hydraulic hand crimping tool listing. Confirm die set and cable range with sales.', image: 'assets/images/hydraulic-crimper.jpeg', aliases: ['crimper', 'crimping tool', 'hydraulic crimper', 'press tool'] },
    { id: 'LY205', sku: 'LY205', name: 'Strain Relief Pliers LY205', category: 'Tools', price: null, tags: ['180 mm listed', 'Cr-V listed', '1000 V listed'], description: 'Product details shown in the existing catalogue: 180 mm, Cr-V material. Confirm price and specifications with sales.', image: 'assets/images/pliers.jpeg', aliases: ['pliers', 'strain relief', 'ly205'] }
  ];
  // Expose a read-only copy so the visible guide can use the exact same product facts as the catalogue.
  window.THREED_CATALOG = Object.freeze(products.map((product) => Object.freeze({ ...product, tags: Object.freeze([...product.tags]), aliases: Object.freeze([...(product.aliases || [])]) })));

  const $ = (id) => document.getElementById(id);
  let category = 'All';
  let search = '';
  let cart = [];
  let bomMatches = [];
  const normalize = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+²]+/g, ' ').trim();
  const money = (value) => value == null ? 'Confirm with sales' : `R${Number(value).toFixed(2)}`;
  const haystack = (product) => normalize([product.name, product.sku, product.id, product.category, product.description, ...product.tags, ...(product.aliases || [])].join(' '));

  function openDialog(id) { const dialog = $(id); if (dialog && !dialog.open) dialog.showModal(); }
  function imageFor(product, className = 'product-image') {
    if (!product.image) { const placeholder = document.createElement('div'); placeholder.className = 'product-placeholder'; placeholder.textContent = 'Product image unavailable'; return placeholder; }
    const image = document.createElement('img'); image.className = className; image.src = product.image; image.alt = product.name; image.loading = 'lazy';
    image.addEventListener('error', () => { const fallback = document.createElement('div'); fallback.className = 'product-placeholder'; fallback.textContent = 'Product image unavailable'; image.replaceWith(fallback); }, { once: true });
    return image;
  }
  function renderCategories() {
    const container = $('categoryFilters'); container.replaceChildren();
    ['All', ...new Set(products.map((product) => product.category))].forEach((name) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = `filter-button${category === name ? ' is-active' : ''}`; button.setAttribute('aria-pressed', String(category === name)); button.textContent = name;
      button.addEventListener('click', () => { category = name; renderCategories(); renderProducts(); }); container.append(button);
    });
  }
  function visibleProducts() { const term = normalize(search); return products.filter((product) => (category === 'All' || product.category === category) && (!term || haystack(product).includes(term))); }
  function renderProducts() {
    const grid = $('productGrid'); const shown = visibleProducts(); $('productCount').textContent = `${shown.length} ${shown.length === 1 ? 'product' : 'products'}`; grid.replaceChildren();
    if (!shown.length) { const empty = document.createElement('div'); empty.className = 'empty-state'; empty.innerHTML = '<h3>No products found</h3><p>Try a different search or select another category.</p>'; grid.append(empty); return; }
    shown.forEach((product) => {
      const card = document.createElement('article'); card.className = 'product-card'; const visual = document.createElement('div'); visual.className = 'product-visual'; visual.append(imageFor(product));
      const body = document.createElement('div'); body.className = 'product-body';
      const categoryLabel = document.createElement('p'); categoryLabel.className = 'product-category'; categoryLabel.textContent = product.category;
      const title = document.createElement('h3'); title.textContent = product.name;
      const sku = document.createElement('p'); sku.className = 'sku'; sku.textContent = `SKU: ${product.sku}`;
      const spec = document.createElement('p'); spec.className = 'product-specs'; spec.textContent = product.tags.join(' · ');
      const price = document.createElement('p'); price.className = 'product-price'; price.textContent = money(product.price);
      const actions = document.createElement('div'); actions.className = 'card-actions';
      const details = document.createElement('button'); details.type = 'button'; details.className = 'button button-secondary'; details.dataset.details = product.sku; details.textContent = 'Details';
      const add = document.createElement('button'); add.type = 'button'; add.className = 'button button-primary'; add.dataset.add = product.sku; add.textContent = 'Add to quote';
      actions.append(details, add); body.append(categoryLabel, title, sku, spec, price, actions); card.append(visual, body); grid.append(card);
    });
  }
  function showDetails(product) {
    if (!product) return; $('detailTitle').textContent = product.name; const content = $('detailContent'); content.replaceChildren();
    const visual = document.createElement('div'); visual.className = 'detail-image'; visual.append(imageFor(product, 'detail-product-image'));
    const copy = document.createElement('div'); copy.className = 'detail-copy';
    const sku = document.createElement('p'); sku.textContent = `SKU: ${product.sku}`;
    const description = document.createElement('p'); description.textContent = product.description;
    const specs = document.createElement('ul'); specs.className = 'spec-list'; product.tags.forEach((tag) => { const item = document.createElement('li'); item.textContent = tag; specs.append(item); });
    const price = document.createElement('p'); price.className = 'product-price'; price.textContent = `Listed price: ${money(product.price)}`;
    const add = document.createElement('button'); add.type = 'button'; add.className = 'button button-primary'; add.textContent = 'Add to quote'; add.addEventListener('click', () => addToCart(product.id));
    copy.append(sku, description, specs, price, add); content.append(visual, copy); openDialog('productDialog');
  }
  function addToCart(id, quantity = 1) {
    const product = products.find((entry) => entry.id === id); if (!product || quantity < 1) return;
    const existing = cart.find((entry) => entry.id === id); if (existing) existing.quantity += quantity; else cart.push({ id, quantity }); renderCart();
  }
  function changeQuantity(id, amount) { const entry = cart.find((item) => item.id === id); if (!entry) return; entry.quantity += amount; if (entry.quantity < 1) cart = cart.filter((item) => item.id !== id); renderCart(); }
  function renderCart() {
    $('cartBadge').textContent = String(cart.reduce((sum, item) => sum + item.quantity, 0)); const container = $('cartItems'); container.replaceChildren();
    if (!cart.length) { const empty = document.createElement('p'); empty.className = 'empty-state'; empty.textContent = 'Your quote list is empty. Add products from the catalogue to get started.'; container.append(empty); }
    let total = 0;
    cart.forEach((entry) => {
      const product = products.find((item) => item.id === entry.id); if (!product) return; if (product.price != null) total += product.price * entry.quantity;
      const row = document.createElement('article'); row.className = 'cart-row'; const title = document.createElement('strong'); title.textContent = product.name;
      const sku = document.createElement('span'); sku.className = 'small'; sku.textContent = `SKU: ${product.sku}`;
      const lineTotal = document.createElement('span'); lineTotal.className = 'cart-line-total'; lineTotal.textContent = product.price == null ? 'Confirm price with sales' : money(product.price * entry.quantity);
      const controls = document.createElement('div'); controls.className = 'quantity-controls';
      const minus = document.createElement('button'); minus.type = 'button'; minus.setAttribute('aria-label', `Remove one ${product.name}`); minus.textContent = '−'; minus.addEventListener('click', () => changeQuantity(product.id, -1));
      const quantity = document.createElement('span'); quantity.textContent = String(entry.quantity);
      const plus = document.createElement('button'); plus.type = 'button'; plus.setAttribute('aria-label', `Add one ${product.name}`); plus.textContent = '+'; plus.addEventListener('click', () => changeQuantity(product.id, 1));
      controls.append(minus, quantity, plus); row.append(title, sku, lineTotal, controls); container.append(row);
    });
    $('cartTotal').textContent = money(total);
    $('sendQuote').href = cart.length ? `mailto:sales@three-d.co.za?subject=${encodeURIComponent('Product quote enquiry')}&body=${encodeURIComponent(cart.map((entry) => { const product = products.find((item) => item.id === entry.id); return `${entry.quantity} x ${product.name} (SKU: ${product.sku})`; }).join('\n') + '\n\nPlease confirm current pricing and availability.')}` : 'mailto:sales@three-d.co.za';
  }
  function parseBom() {
    const lines = $('bomInput').value.split(/[\n,;]+/).map((line) => line.trim()).filter(Boolean);
    bomMatches = lines.map((line) => { const quantityMatch = line.match(/^(\d+)\s*(?:x|×)\s*(.+)$/i); const quantity = quantityMatch ? Math.max(1, Number(quantityMatch[1])) : 1; const text = normalize(quantityMatch ? quantityMatch[2] : line); return { line, quantity, product: products.find((product) => normalize(product.sku) === text || normalize(product.id) === text || haystack(product).includes(text)) || null }; });
    const results = $('bomResults'); results.replaceChildren();
    if (!bomMatches.length) { results.textContent = 'Enter one or more product lines to match.'; $('addBomItems').hidden = true; return; }
    bomMatches.forEach((match) => { const row = document.createElement('p'); row.className = match.product ? 'bom-match' : 'bom-unmatched'; row.textContent = match.product ? `${match.quantity} × ${match.product.name} (SKU: ${match.product.sku})` : `No catalogue match for: ${match.line}`; results.append(row); });
    $('addBomItems').hidden = !bomMatches.some((match) => match.product);
  }
  function scoreProduct(product, query) {
    const normalizedQuery = normalize(query); const terms = normalizedQuery.split(/\s+/).filter((term) => term.length > 1); const text = haystack(product);
    let score = text.includes(normalizedQuery) ? 10 : 0;
    terms.forEach((term) => { if (text.split(' ').some((word) => word === term)) score += 3; else if (text.includes(term)) score += 1; });
    return { product, score, matched: terms.filter((term) => text.includes(term)).length, total: terms.length };
  }
  function guideSearch(event) {
    event.preventDefault(); const query = $('assistantInput').value.trim(); const output = $('assistantAnswer'); output.replaceChildren();
    const ranked = products.map((product) => scoreProduct(product, query)).filter((item) => item.score > 0 && (item.matched / Math.max(item.total, 1)) >= 0.4).sort((a, b) => b.score - a.score).slice(0, 5);
    const intro = document.createElement('p'); intro.textContent = ranked.length ? `I checked the Three-D Agencies catalogue and found ${ranked.length} relevant ${ranked.length === 1 ? 'product' : 'products'}:` : 'I could not find a close catalogue match. Try a product name, category, SKU, or specification (for example “multimeter”, “cable gland”, “LY205”, or “heatshrink”).'; output.append(intro);
    ranked.forEach(({ product }) => {
      const item = document.createElement('article'); item.className = 'assistant-product';
      const name = document.createElement('h3'); name.textContent = product.name;
      const meta = document.createElement('p'); meta.textContent = `SKU: ${product.sku} · Category: ${product.category} · Listed price: ${money(product.price)}`;
      const description = document.createElement('p'); description.textContent = product.description;
      const specs = document.createElement('p'); specs.textContent = `Catalogue details: ${product.tags.join(' · ')}`;
      const details = document.createElement('button'); details.type = 'button'; details.className = 'text-button'; details.textContent = 'Open full product details'; details.addEventListener('click', () => showDetails(product));
      item.append(name, meta, description, specs, details); output.append(item);
    });
    const disclaimer = document.createElement('p'); disclaimer.className = 'small'; disclaimer.textContent = 'I use the product names, SKUs, categories, descriptions, listed specifications, and prices in the site catalogue. I do not have live stock or verified technical advice; confirm suitability, prices, and availability with sales.'; output.append(disclaimer);
  }

  $('searchInput').addEventListener('input', (event) => { search = event.target.value; $('clearSearchBtn').hidden = !search; renderProducts(); });
  $('clearSearchBtn').addEventListener('click', () => { $('searchInput').value = ''; search = ''; $('clearSearchBtn').hidden = true; renderProducts(); $('searchInput').focus(); });
  $('quoteOpen').addEventListener('click', () => openDialog('quoteDialog'));
  $('bomOpen').addEventListener('click', () => openDialog('bomDialog'));
  $('assistantOpen').addEventListener('click', () => openDialog('assistantDialog'));
  $('assistantOpenInline').addEventListener('click', () => openDialog('assistantDialog'));
  $('parseBom').addEventListener('click', parseBom);
  $('addBomItems').addEventListener('click', () => { bomMatches.filter((match) => match.product).forEach((match) => addToCart(match.product.id, match.quantity)); $('bomDialog').close(); openDialog('quoteDialog'); });
  $('assistantForm').addEventListener('submit', guideSearch);
  $('productGrid').addEventListener('click', (event) => { const details = event.target.closest('[data-details]'); const add = event.target.closest('[data-add]'); if (details) showDetails(products.find((product) => product.sku === details.dataset.details)); if (add) addToCart(products.find((product) => product.sku === add.dataset.add)?.id); });
  document.querySelectorAll('[data-details]').forEach((button) => { if (!button.closest('#productGrid')) button.addEventListener('click', () => showDetails(products.find((product) => product.sku === button.dataset.details))); });
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => $(button.dataset.close).close()));
  document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); }));
  const menuToggle = $('menuToggle');
  menuToggle.addEventListener('click', () => { const expanded = menuToggle.getAttribute('aria-expanded') === 'true'; menuToggle.setAttribute('aria-expanded', String(!expanded)); $('mobileNav').hidden = expanded; });
  $('mobileNav').addEventListener('click', (event) => { if (event.target.closest('a')) { $('mobileNav').hidden = true; menuToggle.setAttribute('aria-expanded', 'false'); } });
  renderCategories(); renderProducts(); renderCart();
})();
