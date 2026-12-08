(() => {
  'use strict';

  const products = [
    { id: 'LUG-120-12', sku: '120-12-LUG', name: 'High Conductivity Lugs & Ferrules', category: 'Lugs', price: 48.5, tags: ['120mm²', 'Heavy Duty', 'Copper'], description: 'Copper lug for power distribution and cable termination.', image: 'assets/images/copper-lugs.jpeg' },
    { id: 'HS-DW-19', sku: 'DW-19/6-3:1', name: 'Insulating Heatshrink Tubing (Polyolefin)', category: 'Heatshrink', price: 85, tags: ['3:1 shrink ratio', 'Polyolefin', 'Adhesive lined'], description: 'Heatshrink tubing for electrical insulation and cable protection.' },
    { id: 'GLAND-WP-01', sku: 'M20-CBL-GLD', name: 'Weatherproof Cable Glands', category: 'Cable Management', price: 32, tags: ['IP68 listed', 'Nickel-plated brass', 'Cable entry'], description: 'Cable gland for protected cable entry. Confirm sizing and application with sales.' },
    { id: 'UNI-UT33P', sku: 'UT33+', name: 'UNI-T UT33+ DIY Digital Multimeter', category: 'Instruments', price: 495, tags: ['CAT II 600V listed', 'Digital multimeter'], description: 'UNI-T digital multimeter. Verify the manufacturer specifications and safe use requirements before use.', image: 'assets/images/measuring-tools.png' },
    { id: 'MAK-DRV-18V', sku: 'DHF484Z', name: 'Makita Cordless Power Tools Range', category: 'Tools', price: 2890, tags: ['18V LXT listed', 'Brushless listed'], description: 'Makita cordless power tool listing. Confirm model, included accessories and stock with sales.', image: 'assets/images/crimpers.jpeg' },
    { id: 'HYD-HP240', sku: 'HP240', name: 'HP240 Hydraulic Crimping Tool', category: 'Tools', price: 3450, tags: ['16–240mm² listed', 'Hydraulic', 'Die set listed'], description: 'Hydraulic hand crimping tool listing. Confirm die set and cable range with sales.', image: 'assets/images/hydraulic-crimper.jpeg' },
    { id: 'LY205', sku: 'LY205', name: 'Strain Relief Pliers LY205', category: 'Tools', price: null, tags: ['180 mm listed', 'Cr-V listed', '1000 V listed'], description: 'Product details shown in the existing catalogue: 180 mm, Cr-V material. Confirm price and specifications with sales.', image: 'assets/images/pliers.jpeg' }
  ];
  const $ = (id) => document.getElementById(id);
  let category = 'All';
  let search = '';
  let cart = [];
  let bomMatches = [];

  function openDialog(id) {
    const dialog = $(id);
    if (dialog && !dialog.open) dialog.showModal();
  }
  function formatMoney(value) {
    return value == null ? 'Confirm with sales' : `R${Number(value).toFixed(2)}`;
  }
  function imageFor(product, className = 'product-image') {
    if (!product.image) {
      const placeholder = document.createElement('div');
      placeholder.className = 'product-placeholder';
      placeholder.textContent = 'Product image unavailable';
      return placeholder;
    }
    const image = document.createElement('img');
    image.className = className;
    image.src = product.image;
    image.alt = product.name;
    image.loading = 'lazy';
    image.addEventListener('error', () => {
      const fallback = document.createElement('div');
      fallback.className = 'product-placeholder';
      fallback.textContent = 'Product image unavailable';
      image.replaceWith(fallback);
    }, { once: true });
    return image;
  }
  function matches(product, text) {
    const haystack = [product.name, product.sku, product.category, product.description, ...product.tags].join(' ').toLowerCase();
    return haystack.includes(text);
  }
  function visibleProducts() {
    const term = search.trim().toLowerCase();
    return products.filter((product) => (category === 'All' || product.category === category) && (!term || matches(product, term)));
  }
  function renderCategories() {
    const container = $('categoryFilters');
    container.replaceChildren();
    ['All', ...new Set(products.map((product) => product.category))].forEach((name) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `filter-button${category === name ? ' is-active' : ''}`;
      button.setAttribute('aria-pressed', String(category === name));
      button.textContent = name;
      button.addEventListener('click', () => { category = name; renderCategories(); renderProducts(); });
      container.append(button);
    });
  }
  function renderProducts() {
    const grid = $('productGrid');
    const shown = visibleProducts();
    $('productCount').textContent = `${shown.length} ${shown.length === 1 ? 'product' : 'products'}`;
    grid.replaceChildren();
    if (!shown.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const heading = document.createElement('h3');
      heading.textContent = 'No products found';
      const message = document.createElement('p');
      message.textContent = 'Try a different search or select another category.';
      empty.append(heading, message);
      grid.append(empty);
      return;
    }
    shown.forEach((product) => {
      const card = document.createElement('article');
      card.className = 'product-card';
      const visual = document.createElement('div');
      visual.className = 'product-visual';
      visual.append(imageFor(product));
      const body = document.createElement('div');
      body.className = 'product-body';
      const label = document.createElement('p');
      label.className = 'product-category';
      label.textContent = product.category;
      const title = document.createElement('h3');
      title.textContent = product.name;
      const sku = document.createElement('p');
      sku.className = 'sku';
      sku.textContent = `SKU: ${product.sku}`;
      const spec = document.createElement('p');
      spec.className = 'product-specs';
      spec.textContent = product.tags.join(' · ');
      const price = document.createElement('p');
      price.className = 'product-price';
      price.textContent = formatMoney(product.price);
      const actions = document.createElement('div');
      actions.className = 'card-actions';
      const details = document.createElement('button');
      details.type = 'button';
      details.className = 'button button-secondary';
      details.dataset.details = product.sku;
      details.textContent = 'Details';
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'button button-primary';
      add.dataset.add = product.sku;
      add.textContent = 'Add to quote';
      actions.append(details, add);
      body.append(label, title, sku, spec, price, actions);
      card.append(visual, body);
      grid.append(card);
    });
  }
  function showDetails(product) {
    if (!product) return;
    $('detailTitle').textContent = product.name;
    const content = $('detailContent');
    content.replaceChildren();
    const visual = document.createElement('div');
    visual.className = 'detail-image';
    visual.append(imageFor(product, 'detail-product-image'));
    const copy = document.createElement('div');
    copy.className = 'detail-copy';
    const sku = document.createElement('p');
    sku.textContent = `SKU: ${product.sku}`;
    const description = document.createElement('p');
    description.textContent = product.description;
    const specs = document.createElement('ul');
    specs.className = 'spec-list';
    product.tags.forEach((tag) => { const item = document.createElement('li'); item.textContent = tag; specs.append(item); });
    const price = document.createElement('p');
    price.className = 'product-price';
    price.textContent = `Listed price: ${formatMoney(product.price)}`;
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'button button-primary';
    add.textContent = 'Add to quote';
    add.addEventListener('click', () => addToCart(product.id));
    copy.append(sku, description, specs, price, add);
    content.append(visual, copy);
    openDialog('productDialog');
  }
  function addToCart(id, quantity = 1) {
    const product = products.find((entry) => entry.id === id);
    if (!product || quantity < 1) return;
    const existing = cart.find((entry) => entry.id === id);
    if (existing) existing.quantity += quantity;
    else cart.push({ id, quantity });
    renderCart();
  }
  function changeQuantity(id, amount) {
    const entry = cart.find((item) => item.id === id);
    if (!entry) return;
    entry.quantity += amount;
    if (entry.quantity < 1) cart = cart.filter((item) => item.id !== id);
    renderCart();
  }
  function renderCart() {
    $('cartBadge').textContent = String(cart.reduce((sum, item) => sum + item.quantity, 0));
    const container = $('cartItems');
    container.replaceChildren();
    if (!cart.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'Your quote list is empty. Add products from the catalogue to get started.';
      container.append(empty);
    }
    let total = 0;
    cart.forEach((entry) => {
      const product = products.find((item) => item.id === entry.id);
      if (!product) return;
      if (product.price != null) total += product.price * entry.quantity;
      const row = document.createElement('article');
      row.className = 'cart-row';
      const title = document.createElement('strong');
      title.textContent = product.name;
      const sku = document.createElement('span');
      sku.className = 'small';
      sku.textContent = `SKU: ${product.sku}`;
      const lineTotal = document.createElement('span');
      lineTotal.className = 'cart-line-total';
      lineTotal.textContent = product.price == null ? 'Confirm price with sales' : formatMoney(product.price * entry.quantity);
      const controls = document.createElement('div');
      controls.className = 'quantity-controls';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.setAttribute('aria-label', `Remove one ${product.name}`);
      minus.textContent = '−';
      minus.addEventListener('click', () => changeQuantity(product.id, -1));
      const quantity = document.createElement('span');
      quantity.textContent = String(entry.quantity);
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.setAttribute('aria-label', `Add one ${product.name}`);
      plus.textContent = '+';
      plus.addEventListener('click', () => changeQuantity(product.id, 1));
      controls.append(minus, quantity, plus);
      row.append(title, sku, lineTotal, controls);
      container.append(row);
    });
    $('cartTotal').textContent = formatMoney(total);
    $('sendQuote').href = cart.length ? `mailto:sales@three-d.co.za?subject=${encodeURIComponent('Product quote enquiry')}&body=${encodeURIComponent(cart.map((entry) => {
      const product = products.find((item) => item.id === entry.id);
      return `${entry.quantity} x ${product.name} (SKU: ${product.sku})`;
    }).join('\n') + '\n\nPlease confirm current pricing and availability.')}` : 'mailto:sales@three-d.co.za';
  }
  function parseBom() {
    const lines = $('bomInput').value.split(/[\n,;]+/).map((line) => line.trim()).filter(Boolean);
    bomMatches = lines.map((line) => {
      const quantityMatch = line.match(/^(\d+)\s*(?:x|×)\s*(.+)$/i);
      const quantity = quantityMatch ? Math.max(1, Number(quantityMatch[1])) : 1;
      const text = (quantityMatch ? quantityMatch[2] : line).trim().toLowerCase();
      return { line, quantity, product: products.find((product) => product.sku.toLowerCase() === text || product.id.toLowerCase() === text || matches(product, text)) || null };
    });
    const results = $('bomResults');
    results.replaceChildren();
    if (!bomMatches.length) {
      results.textContent = 'Enter one or more product lines to match.';
      $('addBomItems').hidden = true;
      return;
    }
    bomMatches.forEach((match) => {
      const row = document.createElement('p');
      row.className = match.product ? 'bom-match' : 'bom-unmatched';
      row.textContent = match.product ? `${match.quantity} × ${match.product.name} (SKU: ${match.product.sku})` : `No catalogue match for: ${match.line}`;
      results.append(row);
    });
    $('addBomItems').hidden = !bomMatches.some((match) => match.product);
  }
  function searchGuide(event) {
    event.preventDefault();
    const text = $('assistantInput').value.trim().toLowerCase();
    const answer = $('assistantAnswer');
    answer.replaceChildren();
    if (!text) return;
    const found = products.filter((product) => matches(product, text));
    const intro = document.createElement('p');
    intro.textContent = found.length ? `I found ${found.length} catalogue ${found.length === 1 ? 'match' : 'matches'}:` : 'I could not find a matching catalogue item. Try a product name, category or SKU.';
    answer.append(intro);
    found.slice(0, 5).forEach((product) => {
      const item = document.createElement('div');
      item.className = 'assistant-product';
      const name = document.createElement('strong');
      name.textContent = product.name;
      const info = document.createElement('p');
      info.textContent = `SKU: ${product.sku} · ${product.category} · ${formatMoney(product.price)}`;
      const details = document.createElement('button');
      details.type = 'button';
      details.className = 'text-button';
      details.textContent = 'View details';
      details.addEventListener('click', () => showDetails(product));
      item.append(name, info, details);
      answer.append(item);
    });
    const note = document.createElement('p');
    note.className = 'small';
    note.textContent = 'This guide searches the local catalogue only. Confirm product suitability, specifications, prices and availability with sales.';
    answer.append(note);
  }

  $('searchInput').addEventListener('input', (event) => {
    search = event.target.value;
    $('clearSearchBtn').hidden = !search;
    renderProducts();
  });
  $('clearSearchBtn').addEventListener('click', () => {
    $('searchInput').value = '';
    search = '';
    $('clearSearchBtn').hidden = true;
    renderProducts();
    $('searchInput').focus();
  });
  $('quoteOpen').addEventListener('click', () => openDialog('quoteDialog'));
  $('bomOpen').addEventListener('click', () => openDialog('bomDialog'));
  $('assistantOpen').addEventListener('click', () => openDialog('assistantDialog'));
  $('assistantOpenInline').addEventListener('click', () => openDialog('assistantDialog'));
  $('parseBom').addEventListener('click', parseBom);
  $('addBomItems').addEventListener('click', () => {
    bomMatches.filter((match) => match.product).forEach((match) => addToCart(match.product.id, match.quantity));
    $('bomDialog').close();
    openDialog('quoteDialog');
  });
  $('assistantForm').addEventListener('submit', searchGuide);
  $('productGrid').addEventListener('click', (event) => {
    const details = event.target.closest('[data-details]');
    const add = event.target.closest('[data-add]');
    if (details) showDetails(products.find((product) => product.sku === details.dataset.details));
    if (add) addToCart(products.find((product) => product.sku === add.dataset.add)?.id);
  });
  document.querySelectorAll('[data-details]').forEach((button) => {
    if (button.closest('#productGrid')) return;
    button.addEventListener('click', () => showDetails(products.find((product) => product.sku === button.dataset.details)));
  });
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => $(button.dataset.close).close()));
  document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  }));
  const menuToggle = $('menuToggle');
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    $('mobileNav').hidden = expanded;
  });
  $('mobileNav').addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      $('mobileNav').hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  renderCategories();
  renderProducts();
  renderCart();
})();
