/* ============================================================
   Readora — app.js
   Full Stack Library Book Management System
   Connects to Spring Boot REST API at http://localhost:8080
   ============================================================ */

const API_BASE = 'http://localhost:8080/api/books';

// ---- STATE ----
let allBooks = [];
let currentView = 'grid';
let deletingId = null;

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  setupNav();
  setupForm();
  setupSearch();
  checkBackend();
  navigateTo('dashboard');
});

// ---- NAVIGATION ----
function setupNav() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      navigateTo(item.dataset.view);
    });
  });
}

function navigateTo(view) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

  const navEl = document.querySelector(`.nav-item[data-view="${view}"]`);
  const viewEl = document.getElementById(`view-${view}`);
  if (navEl) navEl.classList.add('active');
  if (viewEl) viewEl.classList.add('active');

  const titles = {
    dashboard: 'Dashboard', books: 'All Books', add: 'Add Book', issued: 'Issued Books'
  };
  document.getElementById('pageTitle').textContent = titles[view] || view;

  if (view === 'dashboard') loadDashboard();
  if (view === 'books') loadBooks();
  if (view === 'issued') loadIssuedBooks();
  if (view === 'add') resetForm();
}

// ---- BACKEND STATUS ----
async function checkBackend() {
  const el = document.getElementById('backendStatus');
  try {
    const res = await fetch(API_BASE, { signal: AbortSignal.timeout(3000) });
    el.textContent = res.ok ? 'Connected' : 'Error';
    el.style.color = res.ok ? 'var(--green)' : 'var(--red)';
  } catch {
    el.textContent = 'Offline';
    el.style.color = 'var(--red)';
  }
}

// ---- FETCH HELPERS ----
async function apiFetch(url, options = {}) {
  const defaults = {
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
  };
  const res = await fetch(url, { ...defaults, ...options });
  if (!res.ok) {
    const errText = await res.text().catch(() => 'Unknown error');
    throw new Error(`HTTP ${res.status}: ${errText}`);
  }
  // 204 No Content
  if (res.status === 204) return null;
  return res.json();
}

// ---- LOAD ALL BOOKS ----
async function loadBooks() {
  const search = document.getElementById('globalSearch').value.trim();
  const category = document.getElementById('categoryFilter').value;

  let url = API_BASE;
  if (search) url = `${API_BASE}/search?title=${encodeURIComponent(search)}`;
  else if (category) url = `${API_BASE}/category/${encodeURIComponent(category)}`;

  try {
    allBooks = await apiFetch(url);
    renderGrid(allBooks);
    renderTable(allBooks);
    updateBookCount(allBooks.length);
  } catch (err) {
    showToast('Failed to load books: ' + err.message, 'error');
  }
}

function updateBookCount(count) {
  document.getElementById('bookCount').textContent =
    `${count} book${count !== 1 ? 's' : ''} found`;
}

// ---- GRID RENDER ----
function renderGrid(books) {
  const grid = document.getElementById('gridView');
  const empty = document.getElementById('emptyState');

  if (!books.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  grid.innerHTML = books.map(b => bookCard(b)).join('');
}

function bookCard(b) {
  const isIssued = b.availabilityStatus === 'Issued';
  return `
  <div class="book-card ${isIssued ? 'issued-card' : 'available-card'}" id="card-${b.id}">
    <div class="card-header">
      <div class="card-title">${esc(b.bookTitle)}</div>
      <span class="status-badge ${isIssued ? 'badge-issued' : 'badge-available'}">
        ${isIssued ? '🔖 Issued' : '✅ Available'}
      </span>
    </div>
    <div class="card-author">by ${esc(b.authorName)}</div>
    <div class="card-meta">
      <span class="meta-tag">📂 ${esc(b.category)}</span>
      <span class="meta-tag">ISBN: ${esc(b.isbnNumber)}</span>
      ${b.publishedYear ? `<span class="meta-tag">📅 ${b.publishedYear}</span>` : ''}
    </div>
    <div class="card-footer">
      <button class="btn btn-sm ${isIssued ? 'btn-toggle-available' : 'btn-toggle-issued'}"
        onclick="toggleStatus(${b.id}, '${isIssued ? 'Available' : 'Issued'}')">
        ${isIssued ? '✅ Mark Available' : '🔖 Mark Issued'}
      </button>
      <div class="card-actions">
        <button class="btn btn-sm btn-edit" onclick="editBook(${b.id})">✏️ Edit</button>
        <button class="btn btn-sm btn-del" onclick="promptDelete(${b.id}, '${esc(b.bookTitle)}')">🗑</button>
      </div>
    </div>
  </div>`;
}

// ---- TABLE RENDER ----
function renderTable(books) {
  const tbody = document.getElementById('tableBody');
  tbody.innerHTML = books.map(b => {
    const isIssued = b.availabilityStatus === 'Issued';
    return `<tr>
      <td>#${b.id}</td>
      <td class="td-title">${esc(b.bookTitle)}</td>
      <td>${esc(b.authorName)}</td>
      <td><span class="meta-tag">${esc(b.category)}</span></td>
      <td>${esc(b.isbnNumber)}</td>
      <td>${b.publishedYear || '—'}</td>
      <td><span class="status-badge ${isIssued ? 'badge-issued' : 'badge-available'}">
        ${isIssued ? '🔖 Issued' : '✅ Available'}
      </span></td>
      <td>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm btn-edit" onclick="editBook(${b.id})">✏️</button>
          <button class="btn btn-sm btn-del" onclick="promptDelete(${b.id}, '${esc(b.bookTitle)}')">🗑</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

// ---- GRID / TABLE TOGGLE ----
function setView(type) {
  currentView = type;
  document.getElementById('gridView').classList.toggle('hidden', type !== 'grid');
  document.getElementById('tableView').classList.toggle('hidden', type !== 'table');
  document.getElementById('btnGrid').classList.toggle('active', type === 'grid');
  document.getElementById('btnTable').classList.toggle('active', type === 'table');
}

// ---- DASHBOARD ----
async function loadDashboard() {
  try {
    const books = await apiFetch(API_BASE);
    allBooks = books;

    const total = books.length;
    const available = books.filter(b => b.availabilityStatus === 'Available').length;
    const issued = books.filter(b => b.availabilityStatus === 'Issued').length;
    const cats = [...new Set(books.map(b => b.category))].length;

    animateNumber('statTotal', total);
    animateNumber('statAvailable', available);
    animateNumber('statIssued', issued);
    animateNumber('statCategories', cats);

    // Recent 5
    const recent = [...books].reverse().slice(0, 5);
    document.getElementById('recentBooks').innerHTML = recent.length
      ? recent.map(b => `
          <div class="recent-item">
            <div class="recent-thumb">📖</div>
            <div class="recent-info">
              <div class="recent-title">${esc(b.bookTitle)}</div>
              <div class="recent-author">${esc(b.authorName)}</div>
            </div>
            <span class="status-badge ${b.availabilityStatus==='Issued'?'badge-issued':'badge-available'}">
              ${b.availabilityStatus}
            </span>
          </div>`).join('')
      : '<p style="color:var(--text-3);font-size:13px">No books yet.</p>';

    // Category chart
    const catMap = {};
    books.forEach(b => { catMap[b.category] = (catMap[b.category] || 0) + 1; });
    const sorted = Object.entries(catMap).sort((a,b)=>b[1]-a[1]).slice(0,6);
    const max = sorted[0]?.[1] || 1;
    document.getElementById('categoryChart').innerHTML = sorted.length
      ? sorted.map(([cat, count]) => `
          <div class="cat-row">
            <div class="cat-label"><span>${cat}</span><span>${count}</span></div>
            <div class="cat-bar-bg">
              <div class="cat-bar-fill" style="width:${(count/max)*100}%"></div>
            </div>
          </div>`).join('')
      : '<p style="color:var(--text-3);font-size:13px">No data yet.</p>';

  } catch (err) {
    showToast('Dashboard error: ' + err.message, 'error');
  }
}

function animateNumber(id, target) {
  const el = document.getElementById(id);
  let n = 0;
  const step = Math.ceil(target / 20);
  const timer = setInterval(() => {
    n = Math.min(n + step, target);
    el.textContent = n;
    if (n >= target) clearInterval(timer);
  }, 40);
}

// ---- ISSUED VIEW ----
async function loadIssuedBooks() {
  try {
    const books = await apiFetch(`${API_BASE}/status/Issued`);
    const grid = document.getElementById('issuedGrid');
    const empty = document.getElementById('issuedEmpty');
    document.getElementById('issuedCount').textContent =
      `${books.length} issued book${books.length !== 1 ? 's' : ''}`;
    if (!books.length) { grid.innerHTML=''; empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');
    grid.innerHTML = books.map(b => bookCard(b)).join('');
  } catch (err) {
    showToast('Failed to load issued books: ' + err.message, 'error');
  }
}

// ---- ADD FORM ----
function setupForm() {
  document.getElementById('bookForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateForm()) return;

    const id = document.getElementById('bookId').value;
    const payload = {
      bookTitle:          document.getElementById('fTitle').value.trim(),
      authorName:         document.getElementById('fAuthor').value.trim(),
      category:           document.getElementById('fCategory').value,
      isbnNumber:         document.getElementById('fIsbn').value.trim(),
      publishedYear:      parseInt(document.getElementById('fYear').value) || null,
      availabilityStatus: document.getElementById('fStatus').value,
    };

    setLoading(true);
    try {
      if (id) {
        await apiFetch(`${API_BASE}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Book updated successfully!', 'success');
      } else {
        await apiFetch(API_BASE, { method: 'POST', body: JSON.stringify(payload) });
        showToast('Book added successfully!', 'success');
      }
      checkBackend();
      navigateTo('books');
    } catch (err) {
      showToast('Save failed: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  });
}

function validateForm() {
  let valid = true;
  const required = [
    { id: 'fTitle',    err: 'errTitle',    msg: 'Book title is required.' },
    { id: 'fAuthor',   err: 'errAuthor',   msg: 'Author name is required.' },
    { id: 'fCategory', err: 'errCategory', msg: 'Please select a category.' },
    { id: 'fIsbn',     err: 'errIsbn',     msg: 'ISBN is required.' }
  ];

  required.forEach(r => {
    const input = document.getElementById(r.id);
    const error = document.getElementById(r.err);
    if (!input.value.trim()) {
      input.classList.add('invalid');
      error.textContent = r.msg;
      valid = false;
    } else {
      input.classList.remove('invalid');
      error.textContent = '';
    }
  });

  return valid;
}

function setLoading(isLoading) {
  const btn = document.getElementById('submitBtn');
  const label = document.getElementById('submitLabel');
  const spinner = document.getElementById('submitSpinner');
  btn.disabled = isLoading;
  label.textContent = isLoading ? 'Saving...' : (document.getElementById('bookId').value ? 'Update Book' : 'Save Book');
  spinner.classList.toggle('hidden', !isLoading);
}

function resetForm() {
  document.getElementById('bookForm').reset();
  document.getElementById('bookId').value = '';
  document.getElementById('formHeading').textContent = 'Add New Book';
  document.getElementById('formSubheading').textContent = 'Fill in all required fields to register a book.';
  document.querySelectorAll('.err').forEach(e => e.textContent = '');
  document.querySelectorAll('.invalid').forEach(e => e.classList.remove('invalid'));
}

function cancelForm() {
  navigateTo('dashboard');
}

// ---- SEARCH & FILTER ----
function setupSearch() {
  let debounceTimer;
  const searchInput = document.getElementById('globalSearch');
  const categoryFilter = document.getElementById('categoryFilter');
  
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (document.getElementById('view-books').classList.contains('active')) {
        loadBooks();
      }
    }, 300);
  });
  
  categoryFilter.addEventListener('change', () => {
    if (document.getElementById('view-books').classList.contains('active')) {
      loadBooks();
    }
  });
}

// ---- TOAST ----
function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// ---- ESCAPE HTML ----
function esc(str) {
  if (!str) return '';
  return str.toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

// ---- EDIT ----
function editBook(id) {
  const book = allBooks.find(b => b.id === id);
  if (!book) return;
  
  document.getElementById('bookId').value = book.id;
  document.getElementById('fTitle').value = book.bookTitle;
  document.getElementById('fAuthor').value = book.authorName;
  document.getElementById('fCategory').value = book.category;
  document.getElementById('fIsbn').value = book.isbnNumber;
  document.getElementById('fYear').value = book.publishedYear || '';
  document.getElementById('fStatus').value = book.availabilityStatus;
  
  document.getElementById('formHeading').textContent = 'Edit Book';
  document.getElementById('formSubheading').textContent = 'Update the book details below.';
  navigateTo('add');
}

// ---- DELETE ----
function promptDelete(id, title) {
  deletingId = id;
  document.getElementById('deleteMsg').textContent = `Delete "${title}"? This action cannot be undone.`;
  document.getElementById('deleteModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('deleteModal').classList.add('hidden');
  deletingId = null;
}

document.getElementById('confirmDelete').addEventListener('click', async () => {
  if (!deletingId) return;
  try {
    await apiFetch(`${API_BASE}/${deletingId}`, { method: 'DELETE' });
    showToast('Book deleted successfully!', 'success');
    closeModal();
    if (document.getElementById('view-books').classList.contains('active')) {
      loadBooks();
    } else if (document.getElementById('view-issued').classList.contains('active')) {
      loadIssuedBooks();
    } else {
      loadDashboard();
    }
  } catch (err) {
    showToast('Delete failed: ' + err.message, 'error');
  }
});

// ---- TOGGLE STATUS ----
async function toggleStatus(id, newStatus) {
  const book = allBooks.find(b => b.id === id);
  if (!book) return;
  
  try {
    await apiFetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...book, availabilityStatus: newStatus })
    });
    showToast(`Book marked as ${newStatus}!`, 'success');
    loadBooks();
  } catch (err) {
    showToast('Update failed: ' + err.message, 'error');
  }
}
