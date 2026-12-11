/**
 * storage.js — Manajemen autentikasi dan data produk menggunakan localStorage.
 */
window.AppStorage = (function () {
  const AUTH_KEY = 'inventapro_auth_session';
  const PRODUCTS_KEY = 'inventapro_products';

  const INITIAL_DUMMY_PRODUCTS = [
    {
      id: 'prd-101',
      name: 'MacBook Pro 14" M3',
      category: 'Elektronik',
      price: 26500000,
      status: 'Tersedia',
    },
    {
      id: 'prd-102',
      name: 'Keychron K2 Pro Mechanical',
      category: 'Aksesoris',
      price: 1650000,
      status: 'Tersedia',
    },
    {
      id: 'prd-103',
      name: 'Logitech MX Master 3S',
      category: 'Aksesoris',
      price: 1490000,
      status: 'Habis',
    },
  ];

  function seedInitialProducts() {
    if (localStorage.getItem(PRODUCTS_KEY) === null) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(INITIAL_DUMMY_PRODUCTS));
    }
  }

  function getProducts() {
    seedInitialProducts();
    try {
      const raw = localStorage.getItem(PRODUCTS_KEY);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveProducts(products) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  }

  function addProduct({ name, category, price, status }) {
    const products = getProducts();
    const newProduct = {
      id: 'prd-' + Date.now(),
      name: name,
      category,
      price: Number(price),
      status,
    };
    products.unshift(newProduct);
    saveProducts(products);
    return newProduct;
  }

  function updateProduct(id, { name, category, price }) {
    const products = getProducts();
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    products[idx] = {
      ...products[idx],
      name: name.trim(),
      category,
      price: Number(price),
    };
    saveProducts(products);
    return products[idx];
  }

  function deleteProduct(id) {
    const products = getProducts();
    const filtered = products.filter((p) => p.id !== id);
    saveProducts(filtered);
    return filtered.length !== products.length;
  }

  function authenticate(email, password) {
    const normalized = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalized) || !password) {
      return { ok: false, message: 'Format email tidak valid atau password kosong.' };
    }

    const session = {
      email: normalized,
      name: 'Administrator',
      loggedInAt: new Date().toISOString(),
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return { ok: true, session };
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.email ? parsed : null;
    } catch {
      return null;
    }
  }

  function isAuthenticated() {
    return getSession() !== null;
  }

  function logout() {
    localStorage.removeItem(AUTH_KEY);
  }

  return {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    authenticate,
    getSession,
    isAuthenticated,
    logout,
  };
})();
