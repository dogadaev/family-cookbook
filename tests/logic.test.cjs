const test = require('node:test');
const assert = require('node:assert/strict');
const logic = require('../docs/js/logic.js');
const data = require('../docs/js/data.js');

const recipe = (id) => data.recipes.find((entry) => entry.id === id);

test('itemId normalizes case and whitespace', () => {
  assert.equal(logic.itemId(' Лук ', 'ШТ'), logic.itemId('лук', 'шт'));
});

test('addItems merges the same product and unit by summing quantities', () => {
  let list = logic.addItems([], recipe('borscht').ingredients);
  list = logic.addItems(list, recipe('varenyky').ingredients);
  const onion = list.find((item) => item.name === 'Лук');
  assert.equal(onion.quantity, 3);
  assert.equal(onion.unit, 'шт');
});

test('addItems keeps the same product in different units as separate rows', () => {
  let list = logic.addItems([], recipe('borscht').ingredients);
  list = logic.addItems(list, recipe('varenyky').ingredients);
  const potatoes = list.filter((item) => item.name === 'Картофель');
  assert.equal(potatoes.length, 2);
  assert.deepEqual(potatoes.map((item) => item.unit).sort(), ['кг', 'шт']);
});

test('toggleItem, removeItem and clearChecked modify the right rows', () => {
  let list = logic.addItems([], recipe('syrniki').ingredients);
  list = logic.toggleItem(list, list[0].id);
  assert.equal(logic.uncheckedCount(list), list.length - 1);
  const afterClear = logic.clearChecked(list);
  assert.equal(afterClear.length, list.length - 1);
  const afterRemove = logic.removeItem(afterClear, afterClear[0].id);
  assert.equal(afterRemove.length, afterClear.length - 1);
});

test('formatQuantity rounds to two decimals and appends the unit', () => {
  assert.equal(logic.formatQuantity(0.333333, 'кг'), '0.33 кг');
  assert.equal(logic.formatQuantity(2, ''), '2');
});
