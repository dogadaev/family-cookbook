import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.join(scriptsDir, '..', 'docs');
const { recipes } = require('../docs/js/data.js');

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/* ---------- SVG icons ----------
   Every icon carries inline size/fill/stroke attributes so it can never
   render as an unsized black shape, even if the stylesheet is stale or
   fails to load. CSS may still override these attributes. */

const icon = (body, cls = '') =>
  `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const icons = {
  menu: icon('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  list: icon('<path d="M9 5h11M9 12h11M9 19h11"/><path d="M4 5h.01M4 12h.01M4 19h.01"/>'),
  sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>', 'icon-sun'),
  moon: icon('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>', 'icon-moon'),
  clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  servings: icon('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  check: icon('<path d="M20 6L9 17l-5-5"/>'),
  back: icon('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
  trash: icon('<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>'),
  cart: icon('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>'),
  pot: icon('<path d="M5 11h14v5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5v-5z"/><path d="M3 11h18M9 7c0-1 .5-1.5 1-2M14 7c0-1 .5-1.5 1-2"/>'),
};

const themeToggleButton = `<button class="theme-toggle" data-theme-toggle aria-label="Toggle dark mode">${icons.sun}${icons.moon}</button>`;

/* ---------- Shared page shell ---------- */

const themeInitScript = `<script>
(function(){try{var t=localStorage.getItem('fc-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();
</script>`;

const page = ({ title, active, body, pageClass = '', init = '' }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="styles.css">
  ${themeInitScript}
</head>
<body${pageClass ? ` class="${pageClass}"` : ''}>
  <nav class="nav">
    <a href="index.html" class="brand"><span class="brand-icon">${icons.pot}</span>Family Cookbook</a>
    <span class="nav-links">
      <a href="index.html"${active === 'menu' ? ' class="active"' : ''}>Menu</a>
      <a href="list.html"${active === 'list' ? ' class="active"' : ''}>Shopping list <span class="badge"></span></a>
      ${themeToggleButton}
    </span>
  </nav>
  <main>
${body}
  </main>
  <nav class="bottom-nav">
    <a href="index.html"${active === 'menu' ? ' class="active"' : ''}>${icons.menu}<span>Menu</span></a>
    <a href="list.html"${active === 'list' ? ' class="active"' : ''}>${icons.list}<span>List</span><span class="badge"></span></a>
    <button data-theme-toggle aria-label="Toggle dark mode">${icons.sun}${icons.moon}<span>Theme</span></button>
  </nav>
  <script src="js/logic.js"></script>
  <script src="js/store.js"></script>
  <script src="js/app.js"></script>
  <script>FCApp.initThemeToggle();FCApp.refreshBadge();${init}</script>
</body>
</html>
`;

/* ---------- Add-to-list button behavior ---------- */

const addButtonsScript = () => {
  const byId = Object.fromEntries(
    recipes.map((recipe) => [recipe.id, { ingredients: recipe.ingredients }])
  );
  return `<script>
    const RECIPES = ${JSON.stringify(byId)};
    document.querySelectorAll('[data-add]').forEach((button) => {
      button.addEventListener('click', () => {
        const recipe = RECIPES[button.dataset.add];
        FCStore.save(FCLogic.addItems(FCStore.load(), recipe.ingredients));
        button.classList.add('added');
        button.innerHTML = '${icons.check}<span>Added</span>';
        FCApp.refreshBadge();
      });
    });
  </script>`;
};

/* ---------- Menu page ---------- */

const slug = (category) => category.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const card = (recipe) => `      <article class="card">
        <a href="recipe-${esc(recipe.id)}.html" class="card-image" tabindex="-1" aria-hidden="true">
          <img src="${esc(recipe.image)}" alt="" loading="lazy" decoding="async">
        </a>
        <div class="card-body">
          <h3><a href="recipe-${esc(recipe.id)}.html">${esc(recipe.name)}</a></h3>
          <div class="card-meta">
            <span>${icons.servings}${recipe.servings} servings</span>
            <span>${icons.clock}${recipe.timeMinutes} min</span>
          </div>
          <p class="description">${esc(recipe.description)}</p>
        </div>
        <button class="btn btn-secondary card-add" data-add="${esc(recipe.id)}" aria-label="Add ${esc(recipe.name)} ingredients to list">${icons.plus}<span>Add to list</span></button>
      </article>`;

const categories = [...new Set(recipes.map((recipe) => recipe.category))];

const chips = `    <nav class="chips" data-chips aria-label="Categories">
${categories.map((category) => `      <a href="#cat-${slug(category)}" class="chip">${esc(category)}</a>`).join('\n')}
    </nav>`;

const indexBody = `    <header class="page-header">
      <h1>Family menu</h1>
      <p>Pick a meal to see the full recipe, or add its ingredients straight to the shopping list.</p>
    </header>
${chips}
${categories
  .map((category) => {
    const cards = recipes.filter((recipe) => recipe.category === category).map(card).join('\n');
    return `    <section class="category" id="cat-${slug(category)}">
      <h2>${esc(category)}</h2>
      <div class="cards">
${cards}
      </div>
    </section>`;
  })
  .join('\n')}`;

/* ---------- Recipe detail pages ---------- */

const recipePage = (recipe) =>
  page({
    title: `Family Cookbook — ${recipe.name}`,
    active: 'menu',
    pageClass: 'recipe-page',
    body: `    <div class="recipe-layout">
      <a href="index.html" class="back-link">${icons.back} Back to menu</a>
      <img class="recipe-hero" src="${esc(recipe.image)}" alt="${esc(recipe.name)}" decoding="async">
      <div class="recipe-header">
        <p class="category-label">${esc(recipe.category)}</p>
        <h1>${esc(recipe.name)}</h1>
        <div class="recipe-meta">
          <span>${icons.servings}${recipe.servings} servings</span>
          <span>${icons.clock}${recipe.timeMinutes} min</span>
        </div>
        <p class="recipe-description">${esc(recipe.description)}</p>
      </div>
      <div class="sticky-cta">
        <button class="btn btn-primary btn-block" data-add="${esc(recipe.id)}">${icons.cart}<span>Add all ingredients to list</span></button>
      </div>
      <section class="recipe-section">
        <h2>Ingredients</h2>
        <ul class="ingredients">
${recipe.ingredients
  .map((ingredient) => {
    const amount = [ingredient.quantity ?? '', ingredient.unit].filter(Boolean).join(' ');
    return `          <li><span class="ing-name">${esc(ingredient.name)}</span>${amount ? `<span class="ing-amount">${esc(amount)}</span>` : ''}</li>`;
  })
  .join('\n')}
        </ul>
      </section>
      <section class="recipe-section">
        <h2>Steps</h2>
        <ol class="steps">
${recipe.steps.map((step) => `          <li><span>${esc(step)}</span></li>`).join('\n')}
        </ol>
      </section>
    </div>`,
  });

/* ---------- Shopping list page ---------- */

const listPage = () =>
  page({
    title: 'Family Cookbook — Shopping list',
    active: 'list',
    body: `    <div class="list-layout">
      <header class="page-header">
        <h1>Shopping list</h1>
        <p>Ingredients from the meals you picked, merged by product. Data stays in this browser.</p>
      </header>

      <div class="list-summary" id="list-summary" hidden>
        <div class="list-summary-top">
          <span class="list-summary-count" id="summary-count"></span>
          <span class="list-summary-percent" id="summary-percent"></span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" id="progress-fill" style="width:0%"></div>
        </div>
      </div>

      <div class="list-actions" id="list-actions" hidden>
        <button class="btn btn-outline" id="clear-checked">Clear checked</button>
        <button class="btn btn-outline" id="clear-all">Clear all</button>
      </div>

      <ul id="shopping-list" class="shopping-list"></ul>

      <div id="empty-state" class="empty-state" hidden>
        <div class="empty-icon">${icons.cart}</div>
        <p>The list is empty.<br>Add ingredients from a recipe on the menu.</p>
        <a href="index.html" class="btn btn-primary">Browse menu</a>
      </div>
    </div>`,
    init: `
    const trashIcon = '${icons.trash}';

    function renderSummary(list) {
      const summary = document.getElementById('list-summary');
      const actions = document.getElementById('list-actions');
      if (list.length === 0) {
        summary.hidden = true;
        actions.hidden = true;
        return;
      }
      summary.hidden = false;
      actions.hidden = false;

      const total = list.length;
      const done = list.filter((entry) => entry.checked).length;
      const percent = Math.round((done / total) * 100);

      document.getElementById('summary-count').innerHTML =
        '<span class="done">' + done + '</span> of ' + total + ' items checked';
      document.getElementById('summary-percent').textContent = percent + '%';
      document.getElementById('progress-fill').style.width = percent + '%';
    }

    function renderList() {
      const list = FCStore.load();
      const container = document.getElementById('shopping-list');
      container.innerHTML = '';
      document.getElementById('empty-state').hidden = list.length > 0;
      renderSummary(list);

      for (const entry of list) {
        const item = document.createElement('li');
        item.className = entry.checked ? 'checked' : '';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'checkbox-round';
        checkbox.checked = entry.checked;
        checkbox.setAttribute('aria-label', 'Mark ' + entry.name + ' as checked');
        checkbox.addEventListener('change', () => {
          FCStore.save(FCLogic.toggleItem(FCStore.load(), entry.id));
          renderList();
          FCApp.refreshBadge();
        });
        item.appendChild(checkbox);

        const label = document.createElement('span');
        label.className = 'item-label';
        const qty = entry.quantity !== null
          ? ' <span class="item-qty">' + FCLogic.formatQuantity(entry.quantity, entry.unit) + '</span>'
          : '';
        label.innerHTML = entry.name + qty;
        item.appendChild(label);

        const removeButton = document.createElement('button');
        removeButton.className = 'item-remove';
        removeButton.innerHTML = trashIcon;
        removeButton.setAttribute('aria-label', 'Remove ' + entry.name);
        removeButton.addEventListener('click', () => {
          FCStore.save(FCLogic.removeItem(FCStore.load(), entry.id));
          renderList();
          FCApp.refreshBadge();
        });
        item.appendChild(removeButton);

        container.appendChild(item);
      }
    }

    document.getElementById('clear-checked').addEventListener('click', () => {
      FCStore.save(FCLogic.clearChecked(FCStore.load()));
      renderList();
      FCApp.refreshBadge();
    });

    document.getElementById('clear-all').addEventListener('click', () => {
      FCStore.save([]);
      renderList();
      FCApp.refreshBadge();
    });

    renderList();`,
  });

/* ---------- Redirect page for legacy recipe.html?id= links ---------- */

const redirectPage = () => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Family Cookbook — Recipe</title>
  <link rel="stylesheet" href="styles.css">
  ${themeInitScript}
</head>
<body class="redirect-page">
  <main>
    <p>Redirecting to the recipe…</p>
    <p><a href="index.html">Back to the menu</a></p>
  </main>
  <script>
    const id = new URLSearchParams(location.search).get('id');
    if (id) location.replace('recipe-' + encodeURIComponent(id) + '.html');
  </script>
</body>
</html>
`;

/* ---------- Write files ---------- */

writeFileSync(
  path.join(docsDir, 'index.html'),
  page({
    title: 'Family Cookbook — Menu',
    active: 'menu',
    body: indexBody,
    init: 'FCApp.initScrollSpy();',
  }).replace('</body>', `${addButtonsScript()}\n</body>`)
);

for (const recipe of recipes) {
  writeFileSync(
    path.join(docsDir, `recipe-${recipe.id}.html`),
    recipePage(recipe).replace('</body>', `${addButtonsScript()}\n</body>`)
  );
}

writeFileSync(path.join(docsDir, 'list.html'), listPage());
writeFileSync(path.join(docsDir, 'recipe.html'), redirectPage());

console.log(`Generated index.html, list.html, recipe.html and ${recipes.length} recipe pages in docs/`);
