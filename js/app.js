/**
 * app.js — Logika routing, autentikasi, dan operasi CRUD Dashboard.
 */
document.addEventListener('DOMContentLoaded', () => {
  const { AppStorage, AppUI } = window;

  // Views
  const loginView = document.getElementById('login-view');
  const dashboardView = document.getElementById('dashboard-view');

  // Login Elements
  const loginForm = document.getElementById('login-form');
  const loginEmailInput = document.getElementById('login-email');
  const loginPasswordInput = document.getElementById('login-password');
  const loginEmailError = document.getElementById('login-email-error');
  const loginPasswordError = document.getElementById('login-password-error');
  const loginErrorAlert = document.getElementById('login-error-alert');
  const loginErrorText = document.getElementById('login-error-text');
  const togglePasswordBtn = document.getElementById('toggle-password-btn');
  const fillDemoBtn = document.getElementById('fill-demo-btn');

  // Dashboard Elements
  const navUserName = document.getElementById('nav-user-name');
  const navUserEmail = document.getElementById('nav-user-email');
  const logoutBtn = document.getElementById('logout-btn');
  const searchInput = document.getElementById('search-input');
  const filterCategory = document.getElementById('filter-category');
  const filterStatus = document.getElementById('filter-status');
  const tableBody = document.getElementById('product-table-body');
  const emptyState = document.getElementById('empty-state');
  const tableCountInfo = document.getElementById('table-count-info');
  const statTotal = document.getElementById('stat-total');
  const statAvailable = document.getElementById('stat-available');
  const statLow = document.getElementById('stat-low');

  // Add/Edit Product Modal Elements
  const openAddModalBtn = document.getElementById('open-add-modal-btn');
  const productModal = document.getElementById('product-modal');
  const closeProductModalBtn = document.getElementById('close-product-modal-btn');
  const cancelProductModalBtn = document.getElementById('cancel-product-modal-btn');
  const modalTitle = document.getElementById('modal-title');
  const productForm = document.getElementById('product-form');
  const productIdInput = document.getElementById('product-id');
  const productNameInput = document.getElementById('product-name');
  const productCategoryInput = document.getElementById('product-category');
  const productPriceInput = document.getElementById('product-price');
  const productStatusInput = document.getElementById('product-status');
  const productNameError = document.getElementById('product-name-error');
  const productCategoryError = document.getElementById('product-category-error');
  const productPriceError = document.getElementById('product-price-error');
  const productStatusError = document.getElementById('product-status-error');

  let isPasswordVisible = false;

  // ==================== ROUTING ====================
  function navigateTo(route) {
    if (window.location.hash !== route) {
      window.location.hash = route;
    } else {
      handleRoute();
    }
  }

  function handleRoute() {
    const hash = window.location.hash;
    const params = new URLSearchParams(window.location.search);
    const pageParam = params.get('page');

    if (hash === '#dashboard' || hash === '#/dashboard' || pageParam === 'dashboard') {
      showDashboardView();
      return;
    }

    if (AppStorage.isAuthenticated() && (!hash || hash === '#/' || hash === '#login' || hash === '#/login')) {
      if (hash === '#login' || hash === '#/login') {
        showLoginView();
        return;
      }
      window.location.replace('#/dashboard');
      showDashboardView();
      return;
    }

    showLoginView();
  }

  function showLoginView() {
    dashboardView.classList.add('hidden');
    loginView.classList.remove('hidden');
    clearLoginErrors();
    AppUI.refreshIcons();
  }

  function showDashboardView() {
    loginView.classList.add('hidden');
    dashboardView.classList.remove('hidden');

    const session = AppStorage.getSession();
    if (session) {
      navUserName.textContent = session.name;
      navUserEmail.textContent = session.email;
    } else {
      navUserName.textContent = 'Guest User';
      navUserEmail.textContent = 'Belum masuk';
    }

    renderDashboard();
    AppUI.refreshIcons();
  }

  // ==================== LOGIN LOGIC ====================
  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
      inputEl.classList.add('border-rose-400', 'focus:border-rose-500', 'focus:ring-rose-500/20');
    } else {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      inputEl.classList.remove('border-rose-400', 'focus:border-rose-500', 'focus:ring-rose-500/20');
    }
  }

  function clearLoginErrors() {
    setFieldError(loginEmailInput, loginEmailError, '');
    setFieldError(loginPasswordInput, loginPasswordError, '');
    loginErrorAlert.classList.add('hidden');
    loginErrorText.textContent = '';
  }

  togglePasswordBtn.addEventListener('click', () => {
    isPasswordVisible = !isPasswordVisible;
    const icon = document.getElementById('toggle-password-icon');
    if (icon) {
      icon.setAttribute('data-lucide', isPasswordVisible ? 'eye-off' : 'eye');
      AppUI.refreshIcons();
    }
  });

  fillDemoBtn.addEventListener('click', () => {
    loginEmailInput.value = 'admin@example.com';
    loginPasswordInput.value = 'password123';
    clearLoginErrors();
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearLoginErrors();

    const emailVal = loginEmailInput.value.trim();
    const passwordVal = loginPasswordInput.value;
    let hasError = false;

    if (!emailVal) {
      setFieldError(loginEmailInput, loginEmailError, 'Email wajib diisi.');
      hasError = true;
    }

    if (!passwordVal) {
      setFieldError(loginPasswordInput, loginPasswordError, 'Password wajib diisi.');
      hasError = true;
    }

    if (hasError) return;

    const result = AppStorage.authenticate(emailVal, passwordVal);
    if (!result.ok) {
      loginErrorText.textContent = result.message;
      loginErrorAlert.classList.remove('hidden');
      AppUI.refreshIcons();
      return;
    }

    loginForm.reset();
    isPasswordVisible = false;
    navigateTo('#/dashboard');
    AppUI.showToast('Berhasil masuk! Selamat datang di InventaPro.', 'success');
  });

  logoutBtn.addEventListener('click', () => {
    AppStorage.logout();
    navigateTo('#/login');
  });

  // ==================== DASHBOARD & TABLE RENDERING ====================
  function renderDashboard() {
    const allProducts = AppStorage.getProducts();

    statTotal.textContent = allProducts.length;
    statAvailable.textContent = allProducts.filter((p) => p.status === 'Tersedia').length;
    statLow.textContent = allProducts.filter(
      (p) => p.status === 'Stok Menipis' || p.status === 'Habis'
    ).length;

    const query = searchInput.value.trim();
    const selectedCategory = filterCategory.value;
    const selectedStatus = filterStatus.value;

    const filtered = allProducts.filter((product) => {
      const matchesQuery =
        !query ||
        product.name.includes(query) ||
        product.category.includes(query);
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesStatus =
        selectedStatus === 'all' || product.status === selectedStatus;
      return matchesQuery && matchesCategory && matchesStatus;
    });

    tableCountInfo.textContent = `Menampilkan ${filtered.length} dari ${allProducts.length} produk`;

    if (filtered.length === 0) {
      tableBody.innerHTML = '';
      emptyState.classList.remove('hidden');
      AppUI.refreshIcons();
      return;
    }

    emptyState.classList.add('hidden');
    tableBody.innerHTML = filtered
      .map(
        (product) => `
      <tr class="hover:bg-slate-50/80 transition-colors">
        <td class="py-4 px-5 font-semibold text-slate-900 whitespace-nowrap">
          ${AppUI.escapeHtml(product.name)}
        </td>
        <td class="py-4 px-5 text-slate-600 whitespace-nowrap">
          <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
            ${AppUI.escapeHtml(product.category)}
          </span>
        </td>
        <td class="py-4 px-5 font-medium text-slate-800 whitespace-nowrap tabular-nums">
          ${AppUI.formatRupiah(product.price)}
        </td>
        <td class="py-4 px-5 whitespace-nowrap">
          ${AppUI.getStatusBadge(product.status)}
        </td>
        <td class="py-4 px-5 text-right whitespace-nowrap">
          <div class="inline-flex items-center justify-end gap-2">
            <button
              type="button"
              data-action="edit"
              data-id="${AppUI.escapeHtml(product.id)}"
              class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition cursor-pointer"
            >
              <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
              <span>Edit</span>
            </button>
            <button
              type="button"
              data-action="delete"
              data-id="${AppUI.escapeHtml(product.id)}"
              class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
            >
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              <span>Hapus</span>
            </button>
          </div>
        </td>
      </tr>
    `
      )
      .join('');

    AppUI.refreshIcons();
  }

  searchInput.addEventListener('input', renderDashboard);
  filterCategory.addEventListener('change', renderDashboard);
  filterStatus.addEventListener('change', () => {
    searchInput.value = '';
    renderDashboard();
  });

  // ==================== MODAL TAMBAH / EDIT ====================
  function clearProductErrors() {
    setFieldError(productNameInput, productNameError, '');
    setFieldError(productCategoryInput, productCategoryError, '');
    setFieldError(productPriceInput, productPriceError, '');
    setFieldError(productStatusInput, productStatusError, '');
  }

  function openProductModal(product = null) {
    clearProductErrors();
    if (product) {
      modalTitle.textContent = 'Edit Data Produk';
      productIdInput.value = product.id;
      productNameInput.value = product.name;
      productCategoryInput.value = product.category;
      productPriceInput.value = product.price;
      productStatusInput.value = product.status;
    } else {
      modalTitle.textContent = 'Tambah Produk Baru';
      productForm.reset();
      productIdInput.value = '';
    }
    productModal.classList.remove('hidden');
    productNameInput.focus();
    AppUI.refreshIcons();
  }

  function closeProductModal() {
    productModal.classList.add('hidden');
    productForm.reset();
    clearProductErrors();
  }

  openAddModalBtn.addEventListener('click', () => openProductModal(null));
  closeProductModalBtn.addEventListener('click', closeProductModal);
  cancelProductModalBtn.addEventListener('click', closeProductModal);

  productModal.addEventListener('click', (e) => {
    if (e.target === productModal) closeProductModal();
  });

  productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearProductErrors();

    const id = productIdInput.value;
    const name = productNameInput.value;
    const category = productCategoryInput.value;
    const priceRaw = productPriceInput.value.trim();
    const status = productStatusInput.value;

    let hasError = false;

    if (!name) {
      setFieldError(productNameInput, productNameError, 'Nama produk wajib diisi.');
      hasError = true;
    }
    if (!category) {
      setFieldError(productCategoryInput, productCategoryError, 'Pilih kategori produk.');
      hasError = true;
    }
    if (priceRaw === '' || isNaN(Number(priceRaw))) {
      setFieldError(productPriceInput, productPriceError, 'Masukkan harga yang valid.');
      hasError = true;
    }
    if (!status) {
      setFieldError(productStatusInput, productStatusError, 'Pilih status stok produk.');
      hasError = true;
    }

    if (hasError) return;

    const payload = {
      name,
      category,
      price: Number(priceRaw),
      status,
    };

    if (id) {
      AppStorage.updateProduct(id, payload);
      AppUI.showToast('Data produk berhasil diperbarui.', 'success');
    } else {
      AppStorage.addProduct(payload);
      AppUI.showToast('Produk baru berhasil ditambahkan.', 'success');
    }

    closeProductModal();
    renderDashboard();
  });

  // ==================== TABLE ROW ACTIONS ====================
  tableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');
    const product = AppStorage.getProducts().find((p) => p.id === id);
    if (!product) return;

    if (action === 'edit') {
      openProductModal(product);
    } else if (action === 'delete') {
      AppStorage.deleteProduct(id);
      renderDashboard();
      AppUI.showToast('Data berhasil ditambahkan!', 'success');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !productModal.classList.contains('hidden')) {
      closeProductModal();
    }
  });

  // ==================== INIT ====================
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
});
