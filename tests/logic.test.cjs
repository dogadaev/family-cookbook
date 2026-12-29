const test = require('node:test');
const assert = require('node:assert/strict');
const logic = require('../docs/js/logic.js');
const data = require('../docs/js/data.js');

const recipe = (id) => data.recipes.find((entry) => entry.id === id);

test('itemId normalizes case and surrounding whitespace', () => {
  assert.equal(logic.itemId(' Onion ', 'PCS'), logic.itemId('onion', 'pcs'));
});

test('addItems to an empty list adds every ingredient unchecked', () => {
  const list = logic.addItems([], recipe('borscht').ingredients);
  assert.equal(list.length, recipe('borscht').ingredients.length);
  assert.ok(list.every((item) => item.checked === false));
});

test('addItems merges the same product and unit by summing quantities', () => {
  let list = logic.addItems([], recipe('borscht').ingredients);
  list = logic.addItems(list, recipe('varenyky').ingredients);
  const onion = list.find((item) => item.name === 'Onion');
  assert.equal(onion.quantity, 3);
  assert.equal(onion.unit, 'pcs');
});

test('addItems keeps the same product in different units as separate rows', () => {
  let list = logic.addItems([], recipe('borscht').ingredients);
  list = logic.addItems(list, recipe('varenyky').ingredients);
  const potatoes = list.filter((item) => item.name === 'Potatoes');
  assert.equal(potatoes.length, 2);
  assert.deepEqual(potatoes.map((item) => item.unit).sort(), ['kg', 'pcs']);
});

test('addItems merges case-insensitively', () => {
  const list = logic.addItems(
    [{ id: logic.itemId('onion', 'pcs'), name: 'onion', quantity: 1, unit: 'pcs', checked: false }],
    [{ name: 'Onion', quantity: 2, unit: 'pcs' }]
  );
  assert.equal(list.length, 1);
  assert.equal(list[0].quantity, 3);
});

test('adding the same recipe twice doubles the quantities without duplicating rows', () => {
  let list = logic.addItems([], recipe('syrniki').ingredients);
  list = logic.addItems(list, recipe('syrniki').ingredients);
  assert.equal(list.length, recipe('syrniki').ingredients.length);
  const cottageCheese = list.find((item) => item.name === 'Cottage cheese');
  assert.equal(cottageCheese.quantity, 1000);
});

test('toggleItem flips only the targeted row', () => {
  const list = logic.addItems([], recipe('syrniki').ingredients);
  const target = list[0].id;
  const toggled = logic.toggleItem(list, target);
  assert.equal(toggled.find((item) => item.id === target).checked, true);
  assert.equal(toggled.filter((item) => item.checked).length, 1);
  assert.equal(list[0].checked, false);
});

test('removeItem and clearChecked remove the right rows', () => {
  let list = logic.addItems([], recipe('syrniki').ingredients);
  list = logic.toggleItem(list, list[0].id);
  const afterClear = logic.clearChecked(list);
  assert.equal(afterClear.length, list.length - 1);
  const afterRemove = logic.removeItem(afterClear, afterClear[0].id);
  assert.equal(afterRemove.length, afterClear.length - 1);
});

test('uncheckedCount counts only unchecked rows', () => {
  let list = logic.addItems([], recipe('syrniki').ingredients);
  list = logic.toggleItem(list, list[0].id);
  assert.equal(logic.uncheckedCount(list), list.length - 1);
});

test('formatQuantity rounds to two decimals and appends the unit', () => {
  assert.equal(logic.formatQuantity(0.333333, 'kg'), '0.33 kg');
  assert.equal(logic.formatQuantity(2, ''), '2');
});
