(function (root) {
  const KEY = 'fc-shopping-list-v1';

  function load() {
    try {
      const raw = root.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      return [];
    }
  }

  function save(list) {
    root.localStorage.setItem(KEY, JSON.stringify(list));
  }

  root.FCStore = { load, save };
})(typeof self !== 'undefined' ? self : this);
