(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FCLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  function itemId(name, unit) {
    return name.trim().toLowerCase() + '|' + (unit || '').trim().toLowerCase();
  }

  function formatQuantity(quantity, unit) {
    if (quantity === null || quantity === undefined) return unit ? '' : '';
    const rounded = Math.round(quantity * 100) / 100;
    return unit ? rounded + ' ' + unit : String(rounded);
  }

  function addItems(list, items) {
    const result = list.slice();
    for (const item of items) {
      const id = itemId(item.name, item.unit);
      const existing = result.find((entry) => entry.id === id);
      if (existing) {
        if (typeof existing.quantity === 'number' && typeof item.quantity === 'number') {
          existing.quantity = Math.round((existing.quantity + item.quantity) * 100) / 100;
        }
      } else {
        result.push({
          id: id,
          name: item.name,
          quantity: typeof item.quantity === 'number' ? item.quantity : null,
          unit: item.unit || '',
          checked: false
        });
      }
    }
    return result;
  }

  function toggleItem(list, id) {
    return list.map((entry) => (entry.id === id ? { ...entry, checked: !entry.checked } : entry));
  }

  function removeItem(list, id) {
    return list.filter((entry) => entry.id !== id);
  }

  function clearChecked(list) {
    return list.filter((entry) => !entry.checked);
  }

  function uncheckedCount(list) {
    return list.filter((entry) => !entry.checked).length;
  }

  return { itemId, formatQuantity, addItems, toggleItem, removeItem, clearChecked, uncheckedCount };
});
