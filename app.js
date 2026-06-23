// ============================================================
// Aplikasi Kasir Toko - Frontend Prototype
// Source of Truth: srs.md, information_architecture.md, design_system.md, user_flows/
// ============================================================

// ============================================================
// LOCAL STORAGE HELPERS (Data Persistence)
// ============================================================

const STORAGE_KEYS = {
    PRODUCTS: 'kasir_products',
    TRANSACTIONS: 'kasir_transactions',
    AUTH: 'kasir_auth'
};

function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.warn('localStorage save failed:', e);
    }
}

function loadFromStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.warn('localStorage load failed:', e);
        return null;
    }
}

// ============================================================
// STATE MANAGEMENT
// ============================================================

// Default Products
const defaultProducts = [
    { id: 'P001', name: 'Sabun Mandi', price: 8500, stock: 50, icon: '🧴' },
    { id: 'P002', name: 'Shampoo', price: 15000, stock: 35, icon: '🧴' },
    { id: 'P003', name: 'Pasta Gigi', price: 12000, stock: 40, icon: '🪥' },
    { id: 'P004', name: 'Minyak Goreng 1L', price: 18000, stock: 25, icon: '🫒' },
    { id: 'P005', name: 'Gula Pasir 1kg', price: 14000, stock: 30, icon: '🧂' },
    { id: 'P006', name: 'Beras 5kg', price: 65000, stock: 15, icon: '🍚' },
    { id: 'P007', name: 'Telur 1kg', price: 28000, stock: 20, icon: '🥚' },
    { id: 'P008', name: 'Kopi Sachet', price: 2500, stock: 100, icon: '☕' },
    { id: 'P009', name: 'Teh Celup', price: 3500, stock: 80, icon: '🍵' },
    { id: 'P010', name: 'Air Mineral 600ml', price: 4000, stock: 60, icon: '💧' }
];

// Load or initialize data
let products = loadFromStorage(STORAGE_KEYS.PRODUCTS) || [...defaultProducts];
let transactions = loadFromStorage(STORAGE_KEYS.TRANSACTIONS) || [];
let cart = [];
let authState = loadFromStorage(STORAGE_KEYS.AUTH) || {
    isAuthenticated: false,
    user: null
};

// ============================================================
// CLIENT-SIDE ROUTER
// ============================================================

const routes = {
    '/login': { page: 'loginPage', auth: false, title: 'Login' },
    '/transaksi': { page: 'page-transaksi', auth: true, title: 'Transaksi' },
    '/stok': { page: 'page-stok', auth: true, title: 'Kelola Stok' },
    '/laporan/harian': { page: 'page-laporan-harian', auth: true, title: 'Laporan Harian' },
    '/laporan/bulanan': { page: 'page-laporan-bulanan', auth: true, title: 'Laporan Bulanan' },
    '/404': { page: 'page-404', auth: false, title: 'Halaman Tidak Ditemukan' }
};

function navigateTo(route) {
    const routeConfig = routes[route];

    if (!routeConfig) {
        window.location.hash = '/404';
        return;
    }

    if (routeConfig.auth && !authState.isAuthenticated) {
        window.location.hash = '/login';
        return;
    }

    if (route === '/login' && authState.isAuthenticated) {
        window.location.hash = '/transaksi';
        return;
    }

    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    const loginPage = document.getElementById('loginPage');
    const appContainer = document.getElementById('appContainer');

    if (route === '/login') {
        loginPage.classList.remove('hidden');
        appContainer.classList.add('hidden');
    } else {
        loginPage.classList.add('hidden');
        appContainer.classList.remove('hidden');

        const targetPage = document.getElementById(routeConfig.page);
        if (targetPage) {
            targetPage.classList.add('active');
        }

        updateSidebarActive(route);
        document.getElementById('pageTitle').textContent = routeConfig.title;
        renderPageContent(route);
    }
}

function updateSidebarActive(route) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.route === route) {
            item.classList.add('active');
        }
    });
}

function renderPageContent(route) {
    switch (route) {
        case '/transaksi':
            renderProductList();
            renderCart();
            break;
        case '/stok':
            renderProductTable();
            break;
        case '/laporan/harian':
            renderDailyReport();
            break;
        case '/laporan/bulanan':
            renderMonthlyReport();
            break;
    }
}

function handleHashChange() {
    const route = window.location.hash.slice(1) || '/login';
    navigateTo(route);
}

// ============================================================
// AUTHENTICATION (UC-001)
// ============================================================

const mockUsers = [
    { username: 'kasir', password: 'kasir123', name: 'Kasir' },
    { username: 'admin', password: 'admin123', name: 'Admin' }
];

function initLoginForm() {
    const form = document.getElementById('loginForm');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const errorElement = document.getElementById('loginError');

        errorElement.textContent = '';

        // AF-002: Empty input validation
        if (!username) {
            errorElement.textContent = 'Username harus diisi.';
            return;
        }
        if (!password) {
            errorElement.textContent = 'Password harus diisi.';
            return;
        }

        const user = mockUsers.find(
            u => u.username === username && u.password === password
        );

        if (user) {
            // POST-001: Session created
            authState.isAuthenticated = true;
            authState.user = { username: user.username, name: user.name };
            saveToStorage(STORAGE_KEYS.AUTH, authState);

            document.getElementById('userName').textContent = user.name;
            document.getElementById('dropdownUserName').textContent = user.name;

            window.location.hash = '/transaksi';
        } else {
            // AF-001: Wrong credentials
            errorElement.textContent = 'Username atau password salah.';
        }
    });
}

function logout() {
    authState.isAuthenticated = false;
    authState.user = null;
    cart = [];
    saveToStorage(STORAGE_KEYS.AUTH, authState);
    window.location.hash = '/login';
}

// ============================================================
// USER MENU
// ============================================================

function initUserMenu() {
    const userMenuToggle = document.getElementById('userMenuToggle');
    const userMenu = document.getElementById('userMenu');
    const btnLogout = document.getElementById('btnLogout');

    userMenuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        userMenu.classList.toggle('open');
    });

    btnLogout.addEventListener('click', () => {
        logout();
    });

    document.addEventListener('click', (e) => {
        if (!userMenu.contains(e.target)) {
            userMenu.classList.remove('open');
        }
    });
}

// ============================================================
// SIDEBAR NAVIGATION
// ============================================================

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const route = item.dataset.route;
            window.location.hash = route;
            sidebar.classList.remove('open');
        });
    });

    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

function formatCurrency(amount) {
    return `Rp ${amount.toLocaleString('id-ID')}`;
}

function generateTransactionId() {
    const date = new Date();
    const prefix = 'TX';
    const dateStr = date.getFullYear().toString().slice(-2) +
        String(date.getMonth() + 1).padStart(2, '0') +
        String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}${dateStr}${random}`;
}

function getStockStatus(stock) {
    if (stock === 0) return 'habis';
    if (stock <= 5) return 'menipis';
    return 'aman';
}

function getStockStatusLabel(stock) {
    if (stock === 0) return 'HABIS';
    if (stock <= 5) return 'MENIPIS';
    return 'AMAN';
}

// Toast notification
function showToast(message, type = 'info') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-hide');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function showSuccessMessage(message) {
    showToast(message, 'success');
}

// ============================================================
// F001: PENCATATAN TRANSAKSI PENJUALAN (UC-002, UC-003)
// ============================================================

function renderProductList() {
    const container = document.getElementById('productList');
    const searchTerm = document.getElementById('searchProduct').value.toLowerCase();

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm)
    );

    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: span 4;">
                <div class="empty-state-icon">🔍</div>
                <p class="empty-state-title">Produk tidak ditemukan</p>
                <p class="empty-state-description">Pastikan ejaan nama barang sudah benar atau daftarkan produk baru di menu Kelola Stok.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredProducts.map(product => `
        <div class="product-card ${product.stock === 0 ? 'out-of-stock' : ''}"
             onclick="${product.stock > 0 ? `addToCart('${product.id}')` : ''}"
             title="${product.stock === 0 ? 'Stok habis' : 'Klik untuk menambahkan ke keranjang'}">
            <div class="product-card-image">${product.icon}</div>
            <div class="product-card-body">
                <p class="product-card-name">${product.name}</p>
                <p class="product-card-price">${formatCurrency(product.price)}</p>
                <span class="product-card-stock">Stok: ${product.stock}</span>
            </div>
            <div class="product-card-footer">
                <button class="product-card-btn" ${product.stock === 0 ? 'disabled' : ''}>
                    ${product.stock === 0 ? 'Stok Habis' : '+ Tambah'}
                </button>
            </div>
        </div>
    `).join('');
}

// UC-002: Add to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || product.stock === 0) return;

    const existingItem = cart.find(item => item.productId === productId);

    if (existingItem) {
        // EF-001: Stock validation
        if (existingItem.quantity >= product.stock) {
            showToast('Stok tidak cukup!', 'error');
            return;
        }
        existingItem.quantity++;
    } else {
        cart.push({
            productId: productId,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    renderCart();
}

// UC-002: Update quantity
function updateQuantity(productId, delta) {
    const itemIndex = cart.findIndex(item => item.productId === productId);
    if (itemIndex === -1) return;

    const product = products.find(p => p.id === productId);

    if (delta > 0) {
        // EF-001: Check stock before increasing
        if (cart[itemIndex].quantity >= product.stock) {
            showToast('Stok tidak cukup!', 'error');
            return;
        }
    }

    cart[itemIndex].quantity += delta;

    // BR-002: Auto-remove if quantity < 1
    if (cart[itemIndex].quantity < 1) {
        cart.splice(itemIndex, 1);
    }

    renderCart();
}

// UC-002: Clear cart with confirmation
function clearCart() {
    if (cart.length === 0) return;

    showConfirmModal(
        'Kosongkan Keranjang',
        'Apakah Anda yakin ingin menghapus seluruh isi keranjang belanja saat ini?',
        () => {
            cart = [];
            document.getElementById('paymentAmount').value = '';
            renderCart();
        }
    );
}

// UC-002: Render cart
function renderCart() {
    const container = document.getElementById('cartItems');
    const totalElement = document.getElementById('cartTotal');
    const btnPay = document.getElementById('btnPay');
    const paymentAmount = document.getElementById('paymentAmount');
    const changeAmount = document.getElementById('changeAmount');

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <p class="empty-state-title">Keranjang kosong</p>
                <p class="empty-state-description">Pilih produk dari katalog untuk memulai transaksi</p>
            </div>
        `;
        totalElement.textContent = formatCurrency(0);
        btnPay.disabled = true;
        paymentAmount.value = '';
        changeAmount.textContent = formatCurrency(0);
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${formatCurrency(item.price)} × ${item.quantity}</p>
            </div>
            <div class="quantity-controls">
                <button class="quantity-btn decrease" onclick="updateQuantity('${item.productId}', -1)">−</button>
                <span class="quantity-value">${item.quantity}</span>
                <button class="quantity-btn increase" onclick="updateQuantity('${item.productId}', 1)">+</button>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalElement.textContent = formatCurrency(total);

    // Calculate change
    const paid = parseInt(paymentAmount.value) || 0;
    const change = paid - total;
    changeAmount.textContent = formatCurrency(change > 0 ? change : 0);

    // EF-002: Disable button if cart empty or payment insufficient
    btnPay.disabled = cart.length === 0 || paid < total;
}

function initPaymentInput() {
    const paymentAmount = document.getElementById('paymentAmount');
    paymentAmount.addEventListener('input', renderCart);
}

// UC-003: Print receipt
function printReceipt() {
    if (cart.length === 0) return;

    const paymentAmount = parseInt(document.getElementById('paymentAmount').value) || 0;
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (paymentAmount < total) {
        showToast('Jumlah bayar kurang dari total!', 'error');
        return;
    }

    // Prepare receipt data
    const receiptDate = document.getElementById('receiptDate');
    const receiptNumber = document.getElementById('receiptNumber');
    const receiptItems = document.getElementById('receiptItems');
    const receiptTotal = document.getElementById('receiptTotal');
    const receiptPayment = document.getElementById('receiptPayment');
    const receiptChange = document.getElementById('receiptChange');

    const now = new Date();
    receiptDate.textContent = `Tanggal: ${now.toLocaleDateString('id-ID')} ${now.toLocaleTimeString('id-ID')}`;

    const txId = generateTransactionId();
    receiptNumber.textContent = `No: ${txId}`;

    receiptItems.innerHTML = cart.map(item => `
        <div class="receipt-item">
            <span>${item.name} ×${item.quantity}</span>
            <span>${formatCurrency(item.price * item.quantity)}</span>
        </div>
    `).join('');

    receiptTotal.textContent = formatCurrency(total);
    receiptPayment.textContent = formatCurrency(paymentAmount);
    receiptChange.textContent = formatCurrency(paymentAmount - total);

    // POST-001, POST-002: Save transaction and update stock
    const transaction = {
        id: txId,
        date: now.toISOString(),
        items: [...cart],
        total: total,
        payment: paymentAmount,
        change: paymentAmount - total
    };
    transactions.push(transaction);
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);

    // BR-004: Update stock
    cart.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
            product.stock -= item.quantity;
        }
    });
    saveToStorage(STORAGE_KEYS.PRODUCTS, products);

    // Clear cart after transaction
    cart = [];
    document.getElementById('paymentAmount').value = '';
    renderCart();
    renderProductList();
    renderProductTable();

    // Trigger print
    window.print();
}

function initSearch() {
    const searchInput = document.getElementById('searchProduct');
    searchInput.addEventListener('input', renderProductList);
}

// ============================================================
// PAYMENT MODAL (UC-002, UC-003)
// ============================================================

function openPaymentModal() {
    if (cart.length === 0) return;

    const modal = document.getElementById('paymentModal');
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    document.getElementById('paymentModalTotal').textContent = formatCurrency(total);
    document.getElementById('paymentModalInput').value = '';
    document.getElementById('paymentModalChange').textContent = formatCurrency(0);

    modal.classList.remove('hidden');
    document.getElementById('paymentModalInput').focus();
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.add('hidden');
}

function initPaymentModal() {
    const modal = document.getElementById('paymentModal');
    const input = document.getElementById('paymentModalInput');
    const changeDisplay = document.getElementById('paymentModalChange');
    const btnConfirm = document.getElementById('paymentModalConfirm');
    const btnClose = document.getElementById('paymentModalClose');

    input.addEventListener('input', () => {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const paid = parseInt(input.value) || 0;
        const change = paid - total;
        changeDisplay.textContent = formatCurrency(change > 0 ? change : 0);
        btnConfirm.disabled = paid < total;
    });

    btnConfirm.addEventListener('click', () => {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const paid = parseInt(input.value) || 0;

        if (paid >= total) {
            document.getElementById('paymentAmount').value = paid;
            closePaymentModal();
            printReceipt();
        }
    });

    btnClose.addEventListener('click', closePaymentModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closePaymentModal();
        }
    });

    // Enter key to confirm
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !btnConfirm.disabled) {
            btnConfirm.click();
        }
    });
}

// ============================================================
// CONFIRMATION MODAL
// ============================================================

function showConfirmModal(title, message, onConfirm, confirmText = 'Ya, Kosongkan') {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
        <div class="modal" style="max-width: 400px;">
            <div class="modal-body confirm-modal">
                <div class="confirm-modal-icon">⚠️</div>
                <h3 class="confirm-modal-title">${title}</h3>
                <p class="confirm-modal-message">${message}</p>
                <div class="confirm-modal-actions">
                    <button class="btn btn-secondary" id="confirmCancel">Batal</button>
                    <button class="btn btn-danger" id="confirmOk">${confirmText}</button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('#confirmCancel').addEventListener('click', () => {
        overlay.remove();
    });

    overlay.querySelector('#confirmOk').addEventListener('click', () => {
        onConfirm();
        overlay.remove();
    });

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.remove();
        }
    });
}

// ============================================================
// F002: KELOLA STOK & KATALOG (UC-004)
// ============================================================

function renderProductTable() {
    const tbody = document.getElementById('productTableBody');
    const searchTerm = document.getElementById('searchStock')?.value?.toLowerCase() || '';

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm)
    );

    if (filteredProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">
                    <div class="empty-state">
                        <div class="empty-state-icon">📦</div>
                        <p class="empty-state-title">Tidak ada barang ditemukan</p>
                        <p class="empty-state-description">Coba dengan kata kunci lain atau tambahkan barang baru</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filteredProducts.map(product => {
        const status = getStockStatus(product.stock);
        const statusLabel = getStockStatusLabel(product.stock);

        return `
            <tr>
                <td style="font-size: 0.8125rem; color: var(--color-text-muted);">${product.id}</td>
                <td style="font-weight: 500;">${product.icon} ${product.name}</td>
                <td style="font-weight: 600; color: var(--color-primary);">${formatCurrency(product.price)}</td>
                <td>${product.stock}</td>
                <td><span class="status-badge ${status}">${statusLabel}</span></td>
            </tr>
        `;
    }).join('');
}

function initStockSearch() {
    const searchInput = document.getElementById('searchStock');
    if (searchInput) {
        searchInput.addEventListener('input', renderProductTable);
    }
}

// UC-004: Modal Functions
function openModal() {
    const modal = document.getElementById('addProductModal');
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    document.getElementById('productName').focus();
}

function closeModal() {
    const modal = document.getElementById('addProductModal');
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    resetForm();
}

function resetForm() {
    const form = document.getElementById('addProductForm');
    form.reset();

    document.getElementById('errorName').textContent = '';
    document.getElementById('errorPrice').textContent = '';
    document.getElementById('errorStock').textContent = '';

    document.getElementById('productName').classList.remove('error');
    document.getElementById('productPrice').classList.remove('error');
    document.getElementById('productStock').classList.remove('error');
}

function initAddProductForm() {
    const form = document.getElementById('addProductForm');
    const btnAddProduct = document.getElementById('btnAddProduct');
    const btnCloseModal = document.getElementById('closeModal');
    const btnCancel = document.getElementById('btnCancel');

    btnAddProduct.addEventListener('click', openModal);
    btnCloseModal.addEventListener('click', closeModal);
    btnCancel.addEventListener('click', closeModal);

    document.getElementById('addProductModal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !document.getElementById('addProductModal').classList.contains('hidden')) {
            closeModal();
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('productName');
        const priceInput = document.getElementById('productPrice');
        const stockInput = document.getElementById('productStock');

        const errorName = document.getElementById('errorName');
        const errorPrice = document.getElementById('errorPrice');
        const errorStock = document.getElementById('errorStock');

        errorName.textContent = '';
        errorPrice.textContent = '';
        errorStock.textContent = '';
        nameInput.classList.remove('error');
        priceInput.classList.remove('error');
        stockInput.classList.remove('error');

        let isValid = true;
        let firstErrorInput = null;

        // AF-002: Validate required fields
        const name = nameInput.value.trim();
        if (!name) {
            errorName.textContent = 'Nama barang harus diisi.';
            nameInput.classList.add('error');
            if (!firstErrorInput) firstErrorInput = nameInput;
            isValid = false;
        } else if (/<[^>]*>/g.test(name)) {
            errorName.textContent = 'Nama barang tidak boleh mengandung tag HTML.';
            nameInput.classList.add('error');
            if (!firstErrorInput) firstErrorInput = nameInput;
            isValid = false;
        }

        // EF-001: Duplicate name validation
        if (name && products.some(p => p.name.toLowerCase() === name.toLowerCase())) {
            errorName.textContent = 'Nama produk sudah ada.';
            nameInput.classList.add('error');
            if (!firstErrorInput) firstErrorInput = nameInput;
            isValid = false;
        }

        // EF-002: Negative price validation
        const price = parseInt(priceInput.value);
        if (isNaN(price) || price < 0) {
            errorPrice.textContent = 'Harga jual harus bernilai positif atau nol.';
            priceInput.classList.add('error');
            if (!firstErrorInput) firstErrorInput = priceInput;
            isValid = false;
        }

        // EF-002: Negative stock validation
        const stock = parseInt(stockInput.value);
        if (isNaN(stock) || stock < 0) {
            errorStock.textContent = 'Kuantitas stok harus bernilai positif atau nol.';
            stockInput.classList.add('error');
            if (!firstErrorInput) firstErrorInput = stockInput;
            isValid = false;
        }

        if (!isValid) {
            if (firstErrorInput) firstErrorInput.focus();
            return;
        }

        // Generate new product ID
        const newId = 'P' + String(products.length + 1).padStart(3, '0');

        // POST-001: Save product
        products.push({
            id: newId,
            name: name,
            price: price,
            stock: stock,
            icon: '📦'
        });
        saveToStorage(STORAGE_KEYS.PRODUCTS, products);

        closeModal();
        renderProductList();
        renderProductTable();
        showSuccessMessage('Barang berhasil ditambahkan!');
    });
}

// ============================================================
// F003: LAPORAN HARIAN (UC-005)
// ============================================================

function renderDailyReport() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dailyTransactions = transactions.filter(tx => {
        const txDate = new Date(tx.date);
        txDate.setHours(0, 0, 0, 0);
        return txDate.getTime() === today.getTime();
    });

    const totalRevenue = dailyTransactions.reduce((sum, tx) => sum + tx.total, 0);
    const totalTransactions = dailyTransactions.length;
    const avgTransaction = totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0;

    document.getElementById('dailyRevenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('dailyTransactions').textContent = totalTransactions;
    document.getElementById('dailyAvg').textContent = formatCurrency(avgTransaction);

    // Transaction list
    const txListBody = document.getElementById('dailyTxList');
    if (dailyTransactions.length === 0) {
        txListBody.innerHTML = `
            <tr>
                <td colspan="4">
                    <div class="empty-state">
                        <div class="empty-state-icon">📊</div>
                        <p class="empty-state-title">Belum ada transaksi hari ini</p>
                        <p class="empty-state-description">Transaksi yang berhasil akan muncul di sini</p>
                    </div>
                </td>
            </tr>
        `;
    } else {
        txListBody.innerHTML = dailyTransactions.map(tx => {
            const time = new Date(tx.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
            const itemCount = tx.items.reduce((sum, item) => sum + item.quantity, 0);
            return `
                <tr>
                    <td style="font-size: 0.8125rem; color: var(--color-text-muted);">${tx.id}</td>
                    <td>${time}</td>
                    <td>${itemCount} item</td>
                    <td style="font-weight: 600; color: var(--color-primary);">${formatCurrency(tx.total)}</td>
                </tr>
            `;
        }).join('');
    }

    // Stock table sorted by stock ascending
    const stockTableBody = document.getElementById('dailyStockTable');
    stockTableBody.innerHTML = products
        .sort((a, b) => a.stock - b.stock)
        .map(product => {
            const status = getStockStatus(product.stock);
            const statusLabel = getStockStatusLabel(product.stock);

            return `
                <tr>
                    <td style="font-weight: 500;">${product.name}</td>
                    <td>${product.stock}</td>
                    <td><span class="status-badge ${status}">${statusLabel}</span></td>
                </tr>
            `;
        }).join('');
}

// ============================================================
// F004: LAPORAN BULANAN (UC-006)
// ============================================================

function initMonthYearFilter() {
    const monthFilter = document.getElementById('monthFilter');
    const yearFilter = document.getElementById('yearFilter');
    const currentYear = new Date().getFullYear();

    yearFilter.innerHTML = '';
    for (let year = currentYear; year >= currentYear - 5; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    }

    monthFilter.value = new Date().getMonth();
    yearFilter.value = currentYear;

    monthFilter.addEventListener('change', renderMonthlyReport);
    yearFilter.addEventListener('change', renderMonthlyReport);
}

function renderMonthlyReport() {
    const month = parseInt(document.getElementById('monthFilter').value);
    const year = parseInt(document.getElementById('yearFilter').value);

    const monthlyTransactions = transactions.filter(tx => {
        const txDate = new Date(tx.date);
        return txDate.getMonth() === month && txDate.getFullYear() === year;
    });

    const totalRevenue = monthlyTransactions.reduce((sum, tx) => sum + tx.total, 0);
    const totalTransactions = monthlyTransactions.length;
    const totalItems = monthlyTransactions.reduce((sum, tx) =>
        sum + tx.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
    const avgRevenue = totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0;

    document.getElementById('monthlyRevenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('monthlyTransactions').textContent = totalTransactions;
    document.getElementById('monthlyAvg').textContent = formatCurrency(avgRevenue);

    // Monthly recap table
    const recapBody = document.getElementById('monthlyRecapTable');
    if (monthlyTransactions.length === 0) {
        recapBody.innerHTML = `
            <tr>
                <td colspan="4">
                    <div class="empty-state">
                        <div class="empty-state-icon">📈</div>
                        <p class="empty-state-title">Tidak ada data untuk periode ini</p>
                        <p class="empty-state-description">Data transaksi bulan ini akan muncul di sini</p>
                    </div>
                </td>
            </tr>
        `;
    } else {
        // Group by day
        const dailyData = {};
        monthlyTransactions.forEach(tx => {
            const txDate = new Date(tx.date);
            const day = txDate.getDate();
            if (!dailyData[day]) {
                dailyData[day] = { transactions: 0, revenue: 0, items: 0 };
            }
            dailyData[day].transactions++;
            dailyData[day].revenue += tx.total;
            dailyData[day].items += tx.items.reduce((sum, item) => sum + item.quantity, 0);
        });

        recapBody.innerHTML = Object.keys(dailyData)
            .sort((a, b) => parseInt(a) - parseInt(b))
            .map(day => `
                <tr>
                    <td>${day} ${document.getElementById('monthFilter').options[month].text}</td>
                    <td>${dailyData[day].transactions}</td>
                    <td>${dailyData[day].items} item</td>
                    <td style="font-weight: 600; color: var(--color-primary);">${formatCurrency(dailyData[day].revenue)}</td>
                </tr>
            `).join('');
    }

    // Stock table
    const stockTableBody = document.getElementById('monthlyStockTable');
    stockTableBody.innerHTML = products
        .sort((a, b) => a.stock - b.stock)
        .map(product => {
            const status = getStockStatus(product.stock);
            const statusLabel = getStockStatusLabel(product.stock);

            return `
                <tr>
                    <td style="font-weight: 500;">${product.name}</td>
                    <td>${product.stock}</td>
                    <td><span class="status-badge ${status}">${statusLabel}</span></td>
                </tr>
            `;
        }).join('');
}

// ============================================================
// KEYBOARD SHORTCUTS (UC-002)
// ============================================================

function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // F2: Focus on search product
        if (e.key === 'F2') {
            e.preventDefault();
            const searchInput = document.getElementById('searchProduct');
            if (searchInput && document.getElementById('page-transaksi').classList.contains('active')) {
                searchInput.focus();
            }
        }

        // Ctrl+B or F9: Open payment dialog
        if ((e.ctrlKey && e.key === 'b') || e.key === 'F9') {
            e.preventDefault();
            if (document.getElementById('page-transaksi').classList.contains('active')) {
                openPaymentModal();
            }
        }

        // Escape: Close payment modal
        if (e.key === 'Escape') {
            closePaymentModal();
        }
    });
}

// ============================================================
// INITIALIZE APPLICATION
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    initLoginForm();
    initNavigation();
    initUserMenu();
    initSearch();
    initStockSearch();
    initAddProductForm();
    initMonthYearFilter();
    initPaymentInput();
    initPaymentModal();
    initKeyboardShortcuts();

    // Button event listeners
    document.getElementById('btnPay').addEventListener('click', openPaymentModal);
    document.getElementById('btnClearCart').addEventListener('click', clearCart);

    // Restore user session
    if (authState.isAuthenticated && authState.user) {
        document.getElementById('userName').textContent = authState.user.name;
        document.getElementById('dropdownUserName').textContent = authState.user.name;
    }

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
});
