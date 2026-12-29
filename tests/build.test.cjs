const test = require('node:test');
const assert = require('node:assert/strict');
const { execSync } = require('node:child_process');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');
const data = require('../docs/js/data.js');

const root = path.join(__dirname, '..');
const docs = path.join(root, 'docs');

execSync('node scripts/build.mjs', { cwd: root });

test('every recipe has a category and an existing photo', () => {
  for (const recipe of data.recipes) {
    assert.ok(recipe.category, recipe.id + ' has no category');
    assert.ok(recipe.image, recipe.id + ' has no image');
    assert.ok(existsSync(path.join(docs, recipe.image)), recipe.image + ' missing on disk');
  }
});

test('each recipe has its own generated page with photo, category and content', () => {
  for (const recipe of data.recipes) {
    const file = path.join(docs, 'recipe-' + recipe.id + '.html');
    assert.ok(existsSync(file), file + ' was not generated');
    const html = readFileSync(file, 'utf8');
    assert.ok(html.includes('<h1>' + recipe.name + '</h1>'), 'name missing in ' + file);
    assert.ok(html.includes('src="' + recipe.image + '"'), 'photo missing in ' + file);
    assert.ok(html.includes(recipe.category), 'category missing in ' + file);
    assert.ok(html.includes('data-add="' + recipe.id + '"'), 'add button missing in ' + file);
    assert.ok(html.includes('</li>'), 'unclosed list items in ' + file);
  }
});

test('menu groups recipes under category headings and links every recipe page', () => {
  const html = readFileSync(path.join(docs, 'index.html'), 'utf8');
  const categories = new Set(data.recipes.map((recipe) => recipe.category));
  for (const category of categories) {
    assert.ok(html.includes('<h2>' + category + '</h2>'), 'category heading missing: ' + category);
  }
  for (const recipe of data.recipes) {
    assert.ok(html.includes('recipe-' + recipe.id + '.html'), 'link missing for ' + recipe.id);
    assert.ok(html.includes('src="' + recipe.image + '"'), 'card photo missing for ' + recipe.id);
  }
});

test('old recipe.html?id= links still redirect to the generated pages', () => {
  const html = readFileSync(path.join(docs, 'recipe.html'), 'utf8');
  assert.ok(html.includes("location.replace('recipe-'"), 'redirect missing');
});
