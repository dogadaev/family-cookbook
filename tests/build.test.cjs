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
