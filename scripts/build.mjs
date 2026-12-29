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

/* ---------- SVG icons ---------- */

const icons = {
  menu: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M9 5h11M9 12h11M9 19h11"/><path d="M4 5h.01M4 12h.01M4 19h.01"/></svg>',
  sun: '<svg class="icon-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
  moon: '<svg class="icon-moon" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  servings: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>',
  cart: '<svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
};

const themeToggleButton = `<button class="theme-toggle" data-theme-toggle aria-label="Toggle dark mode">${icons.sun}${icons.moon}</button>`;

/* ---------- Shared page shell ---------- */

const themeInitScript = `<script>
(function(){try{var t=localStorage.getItem('fc-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();
</script>`;

const page = ({ title, active, body, pageClass = '' }) => `<!DOCTYPE html>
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
    <a href="index.html" class="brand"><span class="brand-icon">🍲</span>Family Cookbook</a>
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
  <script>FCApp.initThemeToggle();FCApp.refreshBadge();</script>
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
        button.innerHTML = '${icons.check} Added';
        FCApp.refreshBadge();
      });
    });
  </script>`;
};

/* ---------- Menu page ---------- */

const card = (recipe) => `      <article class="card">
        <a href="recipe-${esc(recipe.id)}.html" class="card-image">
          <img src="${esc(recipe.image)}" alt="${esc(recipe.name)}" loading="lazy">
        </a>
        <div class="card-body">
          <h3><a href="recipe-${esc(recipe.id)}.html">${esc(recipe.name)}</a></h3>
          <div class="card-meta">
            <span>${icons.servings}${recipe.servings} servings</span>
            <span>${icons.clock}${recipe.timeMinutes} min</span>
          </div>
          <p class="description">${esc(recipe.description)}</p>
          <div class="card-actions">
            <button class="btn btn-secondary btn-block" data-add="${esc(recipe.id)}">${icons.plus} Add to list</button>
          </div>
        </div>
      </article>`;

const categories = [...new Set(recipes.map((recipe) => recipe.category))];

const indexBody = `    <header class="page-header">
      <h1>Family menu</h1>
      <p>Pick a meal to see the full recipe, or add its ingredients straight to the shopping list.</p>
    </header>
${categories
  .map((category) => {
    const cards = recipes.filter((recipe) => recipe.category === category).map(card).join('\n');
    return `    <section class="category">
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
      <img class="recipe-hero" src="${esc(recipe.image)}" alt="${esc(recipe.name)}">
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
        <button class="btn btn-primary btn-block" data-add="${esc(recipe.id)}">${icons.cart} Add all ingredients to list</button>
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

/* ---------- Write files ---------- */

writeFileSync(
  path.join(docsDir, 'index.html'),
  page({ title: 'Family Cookbook — Menu', active: 'menu', body: indexBody }).replace(
    '</body>',
    `${addButtonsScript()}\n</body>`
  )
);

for (const recipe of recipes) {
  writeFileSync(
    path.join(docsDir, `recipe-${recipe.id}.html`),
    recipePage(recipe).replace('</body>', `${addButtonsScript()}\n</body>`)
  );
}

console.log(`Generated index.html and ${recipes.length} recipe pages in docs/`);
