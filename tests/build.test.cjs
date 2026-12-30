const test = require('node:test');
const assert = require('node:assert/strict');
const { execSync } = require('node:child_process');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');
const data = require('../docs/js/data.js');

const root = path.join(__dirname, '..');
const docs = path.join(root, 'docs');

execSync('node scripts/build.mjs', { cwd: root });

test('each recipe has a generated page with photo, name and add button', () => {
  for (const recipe of data.recipes) {
    const file = path.join(docs, 'recipe-' + recipe.id + '.html');
    assert.ok(existsSync(file), file + ' was not generated');
    const html = readFileSync(file, 'utf8');
    assert.ok(html.includes('<h1>' + recipe.name + '</h1>'), 'name missing in ' + file);
    assert.ok(html.includes('src="' + recipe.image + '"'), 'photo missing in ' + file);
    assert.ok(html.includes('data-add="' + recipe.id + '"'), 'add button missing in ' + file);
    assert.ok(html.includes('recipe-meta'), 'meta missing in ' + file);
    assert.ok(html.includes('recipe-description'), 'description missing in ' + file);
  }
});

test('menu links every recipe page and cards show image, title, meta and add button', () => {
  const html = readFileSync(path.join(docs, 'index.html'), 'utf8');
  for (const recipe of data.recipes) {
    assert.ok(html.includes('recipe-' + recipe.id + '.html'), 'link missing for ' + recipe.id);
    assert.ok(html.includes('src="' + recipe.image + '"'), 'card photo missing for ' + recipe.id);
  }
  const cards = html.match(/<article class="card">[\s\S]*?<\/article>/g) || [];
  assert.equal(cards.length, data.recipes.length, 'card count should match recipe count');
  for (const cardHtml of cards) {
    assert.ok(cardHtml.includes('<img'), 'card must contain an image');
    assert.ok(cardHtml.includes('<h3>'), 'card must contain a title');
    assert.ok(cardHtml.includes('card-meta'), 'card must contain meta');
    assert.ok(cardHtml.includes('data-add='), 'card must contain an add button');
  }
  assert.ok(html.includes('fonts.googleapis.com'), 'font stylesheet missing');
  assert.ok(html.includes('hero-title'), 'hero missing');
});

test('no theme toggle anywhere in generated pages', () => {
  for (const file of ['index.html', 'list.html', 'recipe.html', ...data.recipes.map((r) => 'recipe-' + r.id + '.html')]) {
    const html = readFileSync(path.join(docs, file), 'utf8');
    assert.ok(!html.includes('data-theme-toggle'), 'theme toggle found in ' + file);
    assert.ok(!html.includes('fc-theme'), 'theme script found in ' + file);
  }
});

test('category chips are filter buttons: All plus one per category, wired to sections', () => {
  const html = readFileSync(path.join(docs, 'index.html'), 'utf8');
  const nav = html.match(/<nav class="chips"[^>]*>[\s\S]*?<\/nav>/);
  assert.ok(nav, 'chips nav missing');
  const chipsHtml = nav[0];
  const filters = [...chipsHtml.matchAll(/data-filter="([^"]+)"/g)].map((m) => m[1]);
  const categories = [...new Set(data.recipes.map((r) => r.category))];
  assert.equal(filters[0], 'all', 'first chip must be All');
  assert.ok(chipsHtml.includes('chip active" data-filter="all"'), 'All chip must start active');
  assert.equal(filters.length, categories.length + 1, 'one filter chip per category plus All');
  for (const category of categories) {
    assert.ok(chipsHtml.includes('>' + category + '</button>'), 'chip label missing for ' + category);
  }
  assert.ok(!chipsHtml.includes('href='), 'chips must be buttons, not anchor links');
  for (const filter of filters.slice(1)) {
    assert.ok(html.includes('id="cat-' + filter + '"'), 'section missing for filter ' + filter);
  }
  assert.ok(html.includes('FCApp.initCategoryFilter()'), 'filter init missing');
  assert.ok(!html.includes('initScrollSpy'), 'scroll-spy still referenced');
});

test('initCategoryFilter shows only the clicked category, All resets', () => {
  const appPath = require.resolve('../docs/js/app.js');
  delete require.cache[appPath];

  const makeChip = (filter, active) => {
    const chip = {
      dataset: { filter },
      active,
      classList: { toggle: (cls, force) => { if (cls === 'active') chip.active = force; } },
      addEventListener: (event, handler) => { chip[event] = handler; },
    };
    return chip;
  };
  const chips = [makeChip('all', true), makeChip('soups', false), makeChip('main', false)];
  const sections = ['cat-soups', 'cat-main', 'cat-salads'].map((id) => ({ id, hidden: false }));

  global.document = {
    querySelectorAll: (selector) => {
      if (selector === '[data-chips] .chip') return chips;
      if (selector === '.category[id]') return sections;
      return [];
    },
  };
  try {
    require(appPath).FCApp.initCategoryFilter();

    chips[1].click();
    assert.deepEqual(sections.map((s) => s.hidden), [false, true, true], 'soups filter hides other sections');
    assert.deepEqual(chips.map((c) => c.active), [false, true, false], 'active chip follows click');

    chips[2].click();
    assert.deepEqual(sections.map((s) => s.hidden), [true, false, true], 'main filter hides other sections');

    chips[0].click();
    assert.deepEqual(sections.map((s) => s.hidden), [false, false, false], 'All shows every section');
    assert.deepEqual(chips.map((c) => c.active), [true, false, false], 'All chip active again');
  } finally {
    delete global.document;
    delete require.cache[appPath];
  }
});
