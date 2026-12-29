(() => {
  const input = document.querySelector('[data-module-search]');
  const cards = [...document.querySelectorAll('.study-card')];
  const status = document.querySelector('[data-search-status]');
  const noResults = document.querySelector('[data-no-results]');
  const emptyState = document.querySelector('[data-empty-state]');
  if (!input || !status || !noResults) return;

  const normalize = (value) => value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const update = () => {
    const query = normalize(input.value);
    const terms = query.split(/\s+/).filter(Boolean);
    let visible = 0;

    cards.forEach((card) => {
      const content = normalize(`${card.textContent} ${card.dataset.search || ''}`);
      const matches = terms.every((term) => content.includes(term));
      card.hidden = !matches;
      if (matches) visible += 1;
    });

    if (!query) {
      status.textContent = cards.length
        ? `${cards.length} estudo${cards.length === 1 ? '' : 's'} neste módulo.`
        : '';
      noResults.hidden = true;
      if (emptyState) emptyState.hidden = false;
      return;
    }

    if (emptyState) emptyState.hidden = true;
    status.textContent = visible
      ? `${visible} estudo${visible === 1 ? '' : 's'} encontrado${visible === 1 ? '' : 's'}.`
      : '';
    noResults.hidden = visible !== 0;
    if (!visible) {
      noResults.textContent = `Nenhum estudo encontrado para “${input.value.trim()}” neste módulo.`;
    }
  };

  input.addEventListener('input', update);
  update();
})();
