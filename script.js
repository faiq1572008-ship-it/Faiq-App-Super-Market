document.addEventListener('DOMContentLoaded', () => {
  const productGrid = document.getElementById('product-grid');
  const loader = document.getElementById('loader');
  const errorMessage = document.getElementById('error-message');
  const cartCount = document.getElementById('cart-count');
  const modal = document.getElementById('productModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalImage = document.getElementById('modal-image');
  const modalCategory = document.getElementById('modal-category');
  const modalProductName = document.getElementById('modal-product-name');
  const modalPrice = document.getElementById('modal-price');
  const modalDescription = document.getElementById('modal-description');
  const modalAddToCartBtn = document.getElementById('modal-add-to-cart');
  const toastContainer = document.getElementById('toast-container');
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');

  let products = [];
  let allProducts = [];
  const API_URL = 'https://fakestoreapi.com/products';
  const CATEGORY_URL = 'https://fakestoreapi.com/products/categories';

  function updateCartCounter() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-notification bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg mb-2';
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  async function fetchProducts() {
    loader.style.display = 'block';
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error();
      allProducts = await res.json();
      products = allProducts;
      displayProducts(products);
    } catch {
      errorMessage.classList.remove('hidden');
    } finally {
      loader.style.display = 'none';
    }
  }

  async function fetchCategories() {
    try {
      const res = await fetch(CATEGORY_URL);
      const categories = await res.json();
      categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
        categoryFilter.appendChild(option);
      });
    } catch (err) {
      console.error('Gagal memuat kategori:', err);
    }
  }

  function displayProducts(productsToDisplay) {
    productGrid.innerHTML = '';
    if (productsToDisplay.length === 0) {
      productGrid.innerHTML = `<p class="col-span-full text-center text-gray-600">Produk tidak ditemukan.</p>`;
      return;
    }

    productsToDisplay.forEach(product => {
      const card = document.createElement('div');
      card.className = 'product-card bg-white rounded-lg shadow-sm overflow-hidden flex flex-col cursor-pointer';
      card.dataset.productId = product.id;

      card.innerHTML = `
        <div class="p-4 h-48 flex items-center justify-center">
          <img src="${product.image}" alt="${product.title}" class="max-h-full object-contain">
        </div>
        <div class="p-4 border-t flex flex-col flex-grow">
          <span class="text-xs text-gray-500">${product.category}</span>
          <h3 class="text-md font-semibold text-gray-800 mt-1 flex-grow">${product.title.substring(0, 40)}...</h3>
          <div class="mt-4 flex justify-between items-center">
            <p class="text-lg font-bold text-blue-600">Rp ${(product.price * 15000).toLocaleString('id-ID')}</p>
            <button class="add-to-cart-btn bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-full w-9 h-9 flex items-center justify-center transition" data-product-id="${product.id}">
              <i class="fas fa-cart-plus"></i>
            </button>
          </div>
        </div>
      `;
      productGrid.appendChild(card);
    });
  }

  function showProductDetail(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;
    modalImage.src = product.image;
    modalCategory.textContent = product.category;
    modalProductName.textContent = product.title;
    modalPrice.textContent = `Rp ${(product.price * 15000).toLocaleString('id-ID')}`;
    modalDescription.textContent = product.description;
    modalAddToCartBtn.dataset.productId = product.id;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function hideModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
  }

  function addToCart(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existing = cart.find(item => item.id == product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCounter();
    showToast(`${product.title.substring(0, 20)}... ditambahkan ke keranjang!`);
  }

  // === Klik produk / tambah ke keranjang ===
  productGrid.addEventListener('click', e => {
    const addBtn = e.target.closest('.add-to-cart-btn');
    if (addBtn) {
      addToCart(addBtn.dataset.productId);
      return;
    }
    const card = e.target.closest('.product-card');
    if (card) showProductDetail(card.dataset.productId);
  });

  modalAddToCartBtn.addEventListener('click', () => {
    addToCart(modalAddToCartBtn.dataset.productId);
    hideModal();
  });

  closeModalBtn.addEventListener('click', hideModal);
  modal.addEventListener('click', e => { if (e.target === modal) hideModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideModal(); });

  // === 🔍 PENCARIAN PRODUK OTOMATIS ===
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      const keyword = e.target.value.trim().toLowerCase();
      const selectedCategory = categoryFilter.value;
      let filtered = allProducts;

      if (selectedCategory !== 'all') {
        filtered = filtered.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
      }

      if (keyword !== '') {
        filtered = filtered.filter(p =>
          p.title.toLowerCase().includes(keyword) ||
          p.category.toLowerCase().includes(keyword)
        );
      }

      products = filtered;
      displayProducts(filtered);
    });
  }

  // === 🏷️ FILTER BERDASARKAN KATEGORI ===
  if (categoryFilter) {
    categoryFilter.addEventListener('change', e => {
      const selected = e.target.value;
      const keyword = searchInput.value.trim().toLowerCase();

      let filtered = allProducts;

      if (selected !== 'all') {
        filtered = filtered.filter(p => p.category.toLowerCase() === selected.toLowerCase());
      }

      if (keyword !== '') {
        filtered = filtered.filter(p =>
          p.title.toLowerCase().includes(keyword) ||
          p.category.toLowerCase().includes(keyword)
        );
      }

      products = filtered;
      displayProducts(filtered);
    });
  }

  fetchProducts();
  fetchCategories();
  updateCartCounter();
});
