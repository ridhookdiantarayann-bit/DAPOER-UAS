// Daftar produk. Ganti nilai image sesuai nama file foto di folder assets.
const products = [
  { name: 'Pempek Lenjer 250 gr', category: 'Beku', price: 35000, stock: 40, image: 'pempeklenjer.jpg' },
  { name: 'Otak-otak Bakar isi 10', category: 'Beku', price: 50000, stock: 25, image: 'otakbakar.jpg' },
  { name: 'Kopi Bangka Bubuk 200 gr', category: 'Minuman', price: 45000, stock: 30, image: 'kopibangka.jpg' },
  { name: 'Getas Kacang 300 gr', category: 'Camilan', price: 28000, stock: 50, image: 'getaskacang.jpg' },
  { name: 'Kerupuk Udang 100 gr', category: 'Camilan', price: 15000, stock: 35, image: 'kerupukudang.jpg' },
  { name: 'Keripik Pisang 250 gr', category: 'Camilan', price: 22000, stock: 45, image: 'keripik.jpg' },
  { name: 'Kerupuk Kulit Ikan 200 gr', category: 'Camilan', price: 32000, stock: 30, image: 'kulit.jpg' },
  { name: 'Sambal Terasi 150 gr', category: 'Bumbu', price: 30000, stock: 25, image: 'sambalterasi.jpg' }
];

const destinations = [
  { name: 'Sungailiat', cost: 10000 },
  { name: 'Pangkalpinang', cost: 15000 },
  { name: 'Belitung', cost: 35000 },
  { name: 'Luar Babel', cost: 60000 }
];

const cart = new Map();
let selectedCategory = 'Semua';
const productGrid = document.querySelector('#product-grid');
const categories = ['Semua', ...new Set(products.map(product => product.category))];

function formatRupiah(amount) {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')},00`;
}

function renderFilters() {
  const filters = document.querySelector('#filters');
  filters.innerHTML = categories.map(category => `
    <button class="filter-chip ${category === selectedCategory ? 'active' : ''}"
            type="button" data-category="${category}">
      ${category}
    </button>
  `).join('');
}

function renderProducts() {
  const query = document.querySelector('#search').value.trim().toLocaleLowerCase('id');
  const visibleProducts = products
    .map((product, index) => ({ ...product, index }))
    .filter(product => {
      const matchesCategory = selectedCategory === 'Semua' || product.category === selectedCategory;
      const matchesSearch = product.name.toLocaleLowerCase('id').includes(query);
      return matchesCategory && matchesSearch;
    });

  productGrid.innerHTML = visibleProducts.map(product => `
    <article class="product-card">
      <div class="product-art">
        <img class="product-photo"
             src="assets/image/${product.image}"
             alt="Foto ${product.name}"
             onerror="this.hidden = true">
      </div>
      <h3>${product.name}</h3>
      <div class="product-meta">
        <strong>${formatRupiah(product.price)}</strong>
        <span class="category-tag">${product.category}</span>
      </div>
      <p class="stock">Stok tersedia: ${product.stock}</p>
      <div class="product-bottom">
        <input class="qty-input" type="number" min="1" max="${product.stock}"
               value="1" id="qty-${product.index}"
               aria-label="Jumlah ${product.name}">
        <button class="add-button" type="button" data-add="${product.index}">Tambah</button>
      </div>
    </article>
  `).join('');

  document.querySelector('#empty-state').hidden = visibleProducts.length > 0;
}

function renderOrder() {
  const orderItems = document.querySelector('#order-items');
  const entries = [...cart.entries()].filter(([, quantity]) => quantity > 0);

  if (entries.length === 0) {
    orderItems.innerHTML = '<tr><td colspan="3" class="empty-cart">Belum ada produk dipilih.</td></tr>';
  } else {
    orderItems.innerHTML = entries.map(([index, quantity]) => `
      <tr>
        <td>${products[index].name}
          <button class="remove-item" type="button" data-remove="${index}"
                  aria-label="Hapus ${products[index].name}">×</button>
        </td>
        <td>${quantity}</td>
        <td>${formatRupiah(products[index].price * quantity)}</td>
      </tr>
    `).join('');
  }

  const subtotal = entries.reduce((sum, [index, quantity]) => {
    return sum + products[index].price * quantity;
  }, 0);
  const discount = subtotal >= 200000 ? subtotal * 0.10 : subtotal >= 100000 ? subtotal * 0.05 : 0;
  const destination = destinations.find(item => item.name === document.querySelector('#destination').value);
  const shipping = entries.length > 0 && destination ? destination.cost : 0;

  document.querySelector('#subtotal').textContent = formatRupiah(subtotal);
  document.querySelector('#discount').textContent = discount ? `− ${formatRupiah(discount)}` : formatRupiah(0);
  document.querySelector('#shipping').textContent = formatRupiah(shipping);
  document.querySelector('#total').textContent = formatRupiah(subtotal - discount + shipping);
  document.querySelector('#cart-count').textContent = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
}

// Isi pilihan tujuan pengiriman.
const destinationSelect = document.querySelector('#destination');
destinationSelect.innerHTML += destinations.map(destination => `
  <option value="${destination.name}">${destination.name} — ${formatRupiah(destination.cost)}</option>
`).join('');

renderFilters();
renderProducts();
renderOrder();

document.querySelector('#filters').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  selectedCategory = button.dataset.category;
  renderFilters();
  renderProducts();
});

document.querySelector('#search').addEventListener('input', renderProducts);

productGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;

  const index = Number(button.dataset.add);
  const input = document.querySelector(`#qty-${index}`);
  const quantity = Number(input.value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > products[index].stock) {
    input.setCustomValidity(`Masukkan jumlah 1 sampai ${products[index].stock}.`);
    input.reportValidity();
    input.addEventListener('input', () => input.setCustomValidity(''), { once: true });
    return;
  }

  cart.set(index, Math.min(products[index].stock, (cart.get(index) || 0) + quantity));
  renderOrder();
});

document.querySelector('#order-items').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  cart.delete(Number(button.dataset.remove));
  renderOrder();
});

destinationSelect.addEventListener('change', renderOrder);

document.querySelector('#reset').addEventListener('click', () => {
  cart.clear();
  document.querySelector('#order-form').reset();
  document.querySelector('#form-feedback').textContent = '';
  renderOrder();
});

document.querySelector('#order-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  const phone = document.querySelector('#phone').value.trim();
  const address = document.querySelector('#address').value.trim();
  const destination = destinationSelect.value;
  const feedback = document.querySelector('#form-feedback');
  let error = '';

  if (name.length < 3) error = 'Nama lengkap minimal 3 karakter.';
  else if (!/^08\d{8,11}$/.test(phone)) error = 'Nomor telepon harus diawali 08 dan berjumlah 10–13 digit.';
  else if (address.length < 20) error = 'Alamat pengiriman minimal 20 karakter.';
  else if (!destination) error = 'Silakan pilih tujuan pengiriman.';
  else if (cart.size === 0) error = 'Tambahkan minimal satu produk ke pesanan.';

  feedback.textContent = error || 'Pesanan siap diproses. Terima kasih telah memesan di Dapur Bangka Online!';
  feedback.style.color = error ? '#963b25' : '#145d38';
});

document.querySelector('.menu-toggle').addEventListener('click', event => {
  const nav = document.querySelector('.nav-links');
  const isOpen = nav.classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('.nav-links').classList.remove('open');
    document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
  });
});
