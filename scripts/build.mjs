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

const addButtonsScript = () => {
  const byId = Object.fromEntries(
    recipes.map((recipe) => [recipe.id, { ingredients: recipe.ingredients }])
  );
  return `
    const RECIPES = ${JSON.stringify(byId)};
    function refreshBadge() {
      const count = FCLogic.uncheckedCount(FCStore.load());
      document.querySelectorAll('.badge').forEach((badge) => {
        badge.textContent = count ? String(count) : '';
      });
    }
    document.querySelectorAll('[data-add]').forEach((button) => {
      button.addEventListener('click', () => {
        const recipe = RECIPES[button.dataset.add];
        FCStore.save(FCLogic.addItems(FCStore.load(), recipe.ingredients));
        button.textContent = 'Added ✓';
        refreshBadge();
      });
    });
    refreshBadge();
  `;
};

const page = ({ title, active, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <nav class="nav">
    <span class="brand">Family Cookbook</span>
    <span class="nav-links">
      <a href="index.html"${active === 'menu' ? ' class="active"' : ''}>Menu</a>
      <a href="list.html"${active === 'list' ? ' class="active"' : ''}>Shopping list <span class="badge"></span></a>
    </span>
  </nav>
  <main>
${body}
  </main>
  <script src="js/logic.js"></script>
  <script src="js/store.js"></script>
  <script>${addButtonsScript()}</script>
</body>
</html>
`;

const card = (recipe) => `      <article class="card">
        <a href="recipe-${esc(recipe.id)}.html" class="card-image">
          <img src="${esc(recipe.image)}" alt="${esc(recipe.name)}" loading="lazy">
        </a>
        <div class="card-body">
          <h3><a href="recipe-${esc(recipe.id)}.html">${esc(recipe.name)}</a></h3>
          <p class="muted">${recipe.servings} servings · ${recipe.timeMinutes} min</p>
          <p>${esc(recipe.description)}</p>
          <button data-add="${esc(recipe.id)}">Add ingredients to list</button>
        </div>
      </article>`;

const categories = [...new Set(recipes.map((recipe) => recipe.category))];

const indexBody = `    <h1>Family menu</h1>
    <p class="muted">Pick a meal to see the full recipe, or add its ingredients straight to the shopping list.</p>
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

const recipePage = (recipe) =>
  page({
    title: `Family Cookbook — ${recipe.name}`,
    active: 'menu',
    body: `    <p><a href="index.html">← Back to the menu</a></p>
    <img class="hero" src="${esc(recipe.image)}" alt="${esc(recipe.name)}">
    <p class="category-label">${esc(recipe.category)}</p>
    <h1>${esc(recipe.name)}</h1>
    <p class="muted">${recipe.servings} servings · ${recipe.timeMinutes} min</p>
    <p>${esc(recipe.description)}</p>
    <button class="primary" data-add="${esc(recipe.id)}">Add all ingredients to shopping list</button>
    <h2>Ingredients</h2>
    <ul class="ingredients">
${recipe.ingredients
  .map((ingredient) => {
    const amount = [ingredient.quantity ?? '', ingredient.unit].filter(Boolean).join(' ');
    return `      <li>${esc(ingredient.name)}${amount ? ' — ' + esc(amount) : ''}</li>`;
  })
  .join('\n')}
    </ul>
    <h2>Steps</h2>
    <ol class="steps">
${recipe.steps.map((step) => `      <li>${esc(step)}</li>`).join('\n')}
    </ol>`,
  });

writeFileSync(
  path.join(docsDir, 'index.html'),
  page({ title: 'Family Cookbook — Menu', active: 'menu', body: indexBody })
);

for (const recipe of recipes) {
  writeFileSync(path.join(docsDir, `recipe-${recipe.id}.html`), recipePage(recipe));
}

console.log(`Generated index.html and ${recipes.length} recipe pages in docs/`);
