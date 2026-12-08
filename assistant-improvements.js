// Additions maintain the existing static prototype architecture.
// Curated catalog and FAQ logic lives here, without pretending to be live AI.
const PROTOTYPE_ASSISTANT_NOTES = 'Catalog guide: current prices, stock and technical suitability must be confirmed with sales.';

const catalogDescription = {
  'LUG-120-12': 'Copper lug listed for power-distribution applications. Confirm cable size, barrel/palm dimensions, material finish and suitability before ordering.',
  'HS-DW-19': 'Polyolefin heatshrink tubing listed with an adhesive lining and 3:1 shrink ratio. Confirm the exact size, operating temperature, application and installation requirements before ordering.',
  'GLAND-WP-01': 'Cable gland listed for cable entry and strain-relief applications, with IP68 and nickel-plated brass recorded in the catalog. Confirm thread size, cable diameter, ingress-rating evidence and suitability before ordering.',
  'UNI-UT33P': 'UNI-T UT33+ digital multimeter listed in the catalog. Confirm the instrument rating, test functions, accessories and suitable application before purchase or use.',
  'MAK-DRV-18V': 'Makita cordless power-tool listing recorded as 18V LXT with a brushless motor. Confirm the exact model, kit contents, battery system, accessories and availability before ordering.',
  'HYD-HP240': 'HP240 hydraulic hand-crimping tool listed for a 16–240 mm² cable range. Confirm the exact dies included, compatible lug types and correct tooling requirements with sales before use.',
  'LY205': 'Strain Relief Pliers LY205 is listed with an 180 mm length, Cr-V material, 1000 V rating and 0.14 kg weight. Confirm the exact safety rating, insulation markings and suitability for the application before use.'
};

const catalogSynonyms = {
  'LUG-120-12': ['lug', 'lugs', 'copper lug', '120 lug', '120mm lug', '120mm2 lug', 'terminal lug', 'cable lug'],
  'HS-DW-19': ['heatshrink', 'heat shrink', 'shrink tube', 'sleeving', 'polyolefin', '3:1', 'adhesive lined'],
  'GLAND-WP-01': ['cable gland', 'cable glands', 'gland', 'strain relief gland', 'waterproof gland', 'm20 gland'],
  'UNI-UT33P': ['multimeter', 'meter', 'ut33', 'ut33+', 'uni-t meter', 'diy meter', 'voltage tester'],
  'MAK-DRV-18V': ['makita', 'cordless drill', 'drill driver', '18v', 'lxt', 'dhf484z', 'power tool'],
  'HYD-HP240': ['hp240', 'hydraulic crimper', 'crimping tool', 'hydraulic tool', 'cable crimper', '120 crimper'],
  'LY205': ['ly205', 'strain relief pliers', 'pliers', 'hand pliers', 'cable pliers']
};

// Keep product descriptions consistent across cards and details.
if (typeof products !== 'undefined') {
  products.forEach((product) => {
    if (catalogDescription[product.id]) product.description = catalogDescription[product.id];
  });
}

function normalizePrototypeQuery(value) {
  return String(value).toLower
  value = String(value).toLowerCase();
  value = value.normalize('NFKC').replace(/[^a-z0-9:+\-/\s]/g, ' ').replace(/\bmm2\b/g, 'mm2').replace(/\s+/g, ' ').trim();
  const typoMap = {
    'heatsrink': 'heatshrink', 'heat shring': 'heatshrink', 'shrink tube': 'heatshrink',
    'mutimeter': 'multimeter', 'multi meter': 'multimeter', 'ut 33': 'ut33',
    'crimper': 'crimping tool', 'hydraulic crimper': 'hp240', 'crimping tool': 'crimping tool',
    'glands': 'cable gland', 'cable gland': 'cable gland', 'plier': 'pliers', 'ly 205': 'ly205'
  };
  Object.entries(typoMap).forEach(([wrong, right]) => { value = value.replace(new RegName(wrong, 'g'), right); });
  return value;
}

function findCatalogMatches(rawQuery) {
  if (typeof products === 'undefined') return [];
  const query = normalizePrototypeQuery(rawQuery);
  if (!query) return [];
  const words = query.split(' ').filter((word) => word.length > 1);
  return products.map((product) => {
    const haystacks = [product.name, product.sku, product.category, ...(product.tags || [])].join(' ').toLowerCase();
    const synonymText = (catalogSynonyms[product.id] || []).join(' ').toLower;
    let score = 0;
    if (haystacks.includes(query) || query.includes(product.sku.toLowerCase())) score += 12;
    if (query.includes(product.sku.toLowerCase()) || product.sku.toLowerCase().includes(query)) score += 10;
    if (synonymText.includes(query)) score += 8;
    (catalogSynonyms[product.id] || []).forEach((synonym) => {
      const normalizedSynonym = normalizePrototypeQuery(synonym);
      if (query.includes(normalizedSynonym) || normalizedSynonym.includes(query)) score += 6;
    });
    words.forEach((word) => {
      if (haystacks.includes(word) || synonymText.includes(word)) score += 2;
    });
    return { product, score };
  }).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score);
}

function clearAssistantAnswer() {
  const target = document.getElementById('assistantAnswer');
  if (target) target.replaceChildren();
}

function addAssistantText(target, text, className = '') {
  const paragraph = document.createElement('p');
  if (className) paragraph.className = className;
  paragraph.textContent = text;
  target.append(paragraph);
  return paragraph;
}

function addAssistantAction(target, label, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'text-button';
  button.textContent = label;
  button.addEventListener('click', handler);
  return button;
}

function assistantSearch(event) {
  if (event) event.preventDefault();
  const input = document.getElementById('assistantInput');
  const target = document.getElementById('assistantAnswer');
  if (!input || !target) return;
  const rawText = input.value.trim();
  target.replaceChildren();
  if (!rawText) {
    addAssistantText(target, 'Enter a product name or SKU, such as HP240, UT33+, 120 mm lug or heatshrink.');
    return;
  }
  const query = normalizePrototypeQuery(rawText);
  const matches = findCatalogMatches(query);

  if (!matches.length) {
    addAssistantText(target, `No catalog match was found for “${rawText}”. This prototype searches the local catalogue only and cannot verify a product it cannot find.`, 'assistant-no-match');
    const email = addAssistantAction(target, 'Email sales to identify the item', () => {
      window.location.href = 'mailto:sales@three-d.co.za?subject=Product%20identification%20request';
    });
    email.className = 'button button-secondary';
    target.append(email);
    return;
  }

  const bestMatches = matches.filter((entry) => entry.score >= matches[0].score - 2).slice(0, 3);
  addAssistantText(target, bestMatches.length > 1 ? 'I found several possible catalog matches:' : 'Here is the closest catalog match:');

  bestMatches.forEach(({ product }) => {
    const row = document.createElement('article');
    row.className = 'assistant-match';
    const name = document.createElement('strong');
    name.textContent = product.name;
    const sku = document.createElement('p');
    sku.className = 'assistant-sku';
    sku.textContent = `SKU: ${product.sku} · ${product.category}`;
    const detail = document.createElement('p');
    detail.textContent = catalogDescription[product.id] || product.description;
    const actions = document.createElement('div');
    actions.className = 'assistant-actions';
    actions.append(
      addAssistantAction(actions, 'View details', () => {
        document.getElementById('assistantDialog')?.close();
        showDetails(product);
      }),
      addAssistantAction(actions, 'Add to quote', () => addToCart(product.id))
    );
    row.append(name, sku, detail, actions);
    target.append(row);
  });

  addAssistantText(target, 'Please confirm prices, stock, exact specifications and suitability with sales before ordering or using a product.', 'assistant-verification');
}

function suggestAssistantPrompt(prompt) {
  const input = document.getElementById('assistantInput');
  if (!input) return;
  input.value = prompt;
  assistantSearch();
}

// Replace previous no-match/substitution-only assistant behavior while keeping the page demo-safe.
const assistantForm = document.getElementById('assistantForm');
if (assistantForm) assistantForm.addEventListener('submit', assistantSearch);
