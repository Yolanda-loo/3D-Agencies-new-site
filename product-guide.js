(() => {
  'use strict';

  // The main catalogue app publishes this exact catalogue for the product guide.
  const catalog = window.THREED_CATALOG;
  const form = document.getElementById('assistantForm');
  const input = document.getElementById('assistantInput');
  const promptButtons = document.querySelectorAll('[data-guide-query]');

  if (!catalog || !form || !input) {
    console.error('Product guide could not start: the catalogue or guide form is missing.');
    return;
  }

  promptButtons.forEach((button) => {
    button.addEventListener('click', () => {
      input.value = button.dataset.guideQuery || button.textContent.trim();
      if (typeof form.requestSubmit === 'function') form.requestSubmit();
      else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
  });
})();
