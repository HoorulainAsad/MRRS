import '@testing-library/jest-dom/vitest';

// Some Node/jsdom workers are created without a usable localStorage object.
// The app's demo session intentionally uses browser storage, so provide the
// same small in-memory contract only for test workers that need it.
if (!window.localStorage) {
  const values = new Map();
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      clear: () => values.clear(),
      getItem: (key) => values.get(key) ?? null,
      key: (index) => [...values.keys()][index] ?? null,
      removeItem: (key) => values.delete(key),
      setItem: (key, value) => values.set(key, String(value)),
      get length() { return values.size; },
    },
  });
}
