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
  clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  servings: icon('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  check: icon('<path d="M20 6L9 17l-5-5"/>'),
  back: icon('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
  trash: icon('<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>'),
  cart: icon('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>'),
  pot: icon('<path d="M5 11h14v5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5v-5z"/><path d="M3 11h18M9 7c0-1 .5-1.5 1-2M14 7c0-1 .5-1.5 1-2"/>'),
};

/* ---------- Shared page shell ---------- */

const page = ({ title, active, body, pageClass = '', init = '' }) => `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body${pageClass ? ` class="${pageClass}"` : ''}>
  <nav class="nav">
    <a href="index.html" class="brand"><span class="brand-icon">${icons.pot}</span>Семейная кулинарная книга</a>
    <span class="nav-links">
      <a href="index.html"${active === 'menu' ? ' class="active"' : ''}>Меню</a>
      <a href="list.html"${active === 'list' ? ' class="active"' : ''}>Список покупок <span class="badge"></span></a>
    </span>
  </nav>
  <main>
${body}
  </main>
  <nav class="bottom-nav">
    <a href="index.html"${active === 'menu' ? ' class="active"' : ''}>${icons.menu}<span>Меню</span></a>
    <a href="list.html"${active === 'list' ? ' class="active"' : ''}>${icons.list}<span>Список</span><span class="badge"></span></a>
  </nav>
  <script src="js/logic.js"></script>
  <script src="js/store.js"></script>
  <script src="js/app.js"></script>
  <script>FCApp.refreshBadge();${init}</script>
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
        button.innerHTML = '${icons.check}<span>Добавлено</span>';
        FCApp.refreshBadge();
      });
    });
  </script>`;
};

/* ---------- Menu page ---------- */

const CATEGORY_SLUGS = {
  'Супы': 'soups',
  'Основные блюда': 'main',
  'Салаты': 'salads',
  'Завтраки': 'breakfast',
};

const slug = (category) => CATEGORY_SLUGS[category] || 'cat';

const card = (recipe) => `      <article class="card">
        <div class="card-body">
          <h3><a href="recipe-${esc(recipe.id)}.html">${esc(recipe.name)}</a></h3>
          <div class="card-meta">
            <span>${icons.servings}${recipe.servings} порц.</span>
            <span>${icons.clock}${recipe.timeMinutes} мин</span>
          </div>
          <p class="description">${esc(recipe.description)}</p>
        </div>
        <button class="btn btn-secondary card-add" data-add="${esc(recipe.id)}" aria-label="Добавить ингредиенты: ${esc(recipe.name)}">${icons.plus}<span>В список</span></button>
      </article>`;

const categories = [...new Set(recipes.map((recipe) => recipe.category))];

const chips = `    <nav class="chips" data-chips aria-label="Категории">
${categories.map((category) => `      <a href="#cat-${slug(category)}" class="chip">${esc(category)}</a>`).join('\n')}
    </nav>`;

const indexBody = `    <header class="page-header">
      <h1>Семейное меню</h1>
      <p>Выберите блюдо, чтобы увидеть рецепт, или сразу добавьте ингредиенты в список покупок.</p>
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
    title: `Семейная кулинарная книга — ${recipe.name}`,
    active: 'menu',
    pageClass: 'recipe-page',
    body: `    <div class="recipe-layout">
      <a href="index.html" class="back-link">${icons.back} Назад к меню</a>
      <img class="recipe-hero" src="${esc(recipe.image)}" alt="${esc(recipe.name)}" decoding="async">
      <div class="recipe-header">
        <p class="category-label">${esc(recipe.category)}</p>
        <h1>${esc(recipe.name)}</h1>
        <div class="recipe-meta">
          <span>${icons.servings}${recipe.servings} порц.</span>
          <span>${icons.clock}${recipe.timeMinutes} мин</span>
        </div>
        <p class="recipe-description">${esc(recipe.description)}</p>
      </div>
      <div class="sticky-cta">
        <button class="btn btn-primary btn-block" data-add="${esc(recipe.id)}">${icons.cart}<span>Добавить все ингредиенты в список</span></button>
      </div>
      <section class="recipe-section">
        <h2>Ингредиенты</h2>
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
        <h2>Приготовление</h2>
        <ol class="steps">
${recipe.steps.map((step) => `          <li><span>${esc(step)}</span></li>`).join('\n')}
        </ol>
      </section>
    </div>`,
  });

/* ---------- Shopping list page ---------- */

const listPage = () =>
  page({
    title: 'Семейная кулинарная книга — Список покупок',
    active: 'list',
    body: `    <div class="list-layout">
      <header class="page-header">
        <h1>Список покупок</h1>
        <p>Ингредиенты из выбранных блюд, объединённые по продуктам. Данные хранятся в этом браузере.</p>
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
        <button class="btn btn-outline" id="clear-checked">Убрать отмеченные</button>
        <button class="btn btn-outline" id="clear-all">Очистить всё</button>
      </div>

      <ul id="shopping-list" class="shopping-list"></ul>

      <div id="empty-state" class="empty-state" hidden>
        <div class="empty-icon">${icons.cart}</div>
        <p>Список пуст.<br>Добавьте ингредиенты из рецепта в меню.</p>
        <a href="index.html" class="btn btn-primary">Открыть меню</a>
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
        '<span class="done">' + done + '</span> из ' + total + ' куплено';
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
        checkbox.setAttribute('aria-label', 'Отметить: ' + entry.name);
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
        removeButton.setAttribute('aria-label', 'Удалить: ' + entry.name);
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
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Семейная кулинарная книга — Рецепт</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body class="redirect-page">
  <main>
    <p>Перенаправление на рецепт…</p>
    <p><a href="index.html">Назад к меню</a></p>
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
    title: 'Семейная кулинарная книга — Меню',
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
