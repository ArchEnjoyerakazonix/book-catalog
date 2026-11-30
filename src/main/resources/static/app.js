const API = '/api/books';
const rows = document.querySelector('#book-rows');
const notice = document.querySelector('#notice');
const dialog = document.querySelector('#book-dialog');
const deleteDialog = document.querySelector('#delete-dialog');
const form = document.querySelector('#book-form');
let pendingDelete = null;
let searchTimer;

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function showNotice(message, type = 'error') {
  notice.textContent = message;
  notice.className = `notice ${type}`;
  notice.hidden = false;
}

function hideNotice() { notice.hidden = true; }

function setLoading() {
  rows.innerHTML = '<tr><td colspan="6" class="loading-cell">Տվյալները բեռնվում են…</td></tr>';
}

function renderBooks(books) {
  document.querySelector('#total-count').textContent = books.length;
  document.querySelector('#genre-count').textContent = new Set(books.map((book) => book.genre).filter(Boolean)).size;
  document.querySelector('#updated-at').textContent = new Date().toLocaleString('hy-AM', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  document.querySelector('#result-count').textContent = `Գտնվել է՝ ${books.length}`;

  if (!books.length) {
    rows.innerHTML = '<tr><td colspan="6" class="empty-cell">Գրքեր դեռ չկան։ Ավելացրեք առաջին գիրքը։</td></tr>';
    return;
  }

  rows.innerHTML = books.map((book) => {
    const status = book.status === 'borrowed' ? 'borrowed' : 'available';
    const statusText = status === 'borrowed' ? 'Տրված է' : 'Առկա է';
    return `<tr>
      <td>${escapeHtml(book.title)}</td>
      <td>${escapeHtml(book.author)}</td><td><span class="genre-pill">${escapeHtml(book.genre)}</span></td>
      <td>${escapeHtml(book.year)}</td><td><span class="status-pill ${status}">${statusText}</span></td>
      <td><div class="row-actions"><button class="icon-button edit" type="button" data-action="edit" data-id="${escapeHtml(book.id)}" aria-label="Խմբագրել ${escapeHtml(book.title)}">✎</button><button class="icon-button delete" type="button" data-action="delete" data-id="${escapeHtml(book.id)}" data-title="${escapeHtml(book.title)}" aria-label="Հեռացնել ${escapeHtml(book.title)}">⌫</button></div></td>
    </tr>`;
  }).join('');
}

async function loadBooks() {
  hideNotice();
  setLoading();
  const params = new URLSearchParams({
    sortBy: document.querySelector('#sort').value,
    groupBy: document.querySelector('#group').value,
    search: document.querySelector('#search').value.trim()
  });
  try {
    const response = await fetch(`${API}?${params}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Սերվերի պատասխանի կոդը՝ ${response.status}։`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Սպասվում էր գրքերի ցանկ JSON ձևաչափով։');
    renderBooks(data);
  } catch (error) {
    rows.innerHTML = '<tr><td colspan="6" class="empty-cell">&nbsp;</td></tr>';
    document.querySelector('#result-count').textContent = '';
  }
}

function openCreate() {
  form.reset();
  document.querySelector('#book-id').value = '';
  document.querySelector('#dialog-title').textContent = 'Ավելացնել գիրք';
  document.querySelector('#save-book').textContent = 'Պահպանել';
  document.querySelector('#form-error').hidden = true;
  dialog.showModal();
}

async function openEdit(id) {
  try {
    const response = await fetch(`${API}/${encodeURIComponent(id)}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Չհաջողվեց բացել գրառումը (${response.status})։`);
    const book = await response.json();
    document.querySelector('#book-id').value = book.id;
    document.querySelector('#book-title').value = book.title ?? '';
    document.querySelector('#book-author').value = book.author ?? '';
    document.querySelector('#book-genre').value = book.genre ?? '';
    document.querySelector('#book-year').value = book.year ?? '';
    document.querySelector('#book-status').value = book.status ?? 'available';
    document.querySelector('#dialog-title').textContent = 'Խմբագրել գիրքը';
    document.querySelector('#save-book').textContent = 'Պահպանել փոփոխությունները';
    document.querySelector('#form-error').hidden = true;
    dialog.showModal();
  } catch (error) {
    document.querySelector('#form-error').textContent = error.message;
    document.querySelector('#form-error').hidden = false;
    dialog.showModal();
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const id = document.querySelector('#book-id').value;
  const payload = {
    title: document.querySelector('#book-title').value.trim(),
    author: document.querySelector('#book-author').value.trim(),
    genre: document.querySelector('#book-genre').value.trim(),
    year: Number(document.querySelector('#book-year').value),
    status: document.querySelector('#book-status').value
  };
  const button = document.querySelector('#save-book');
  button.disabled = true;
  document.querySelector('#form-error').hidden = true;
  try {
    const response = await fetch(id ? `${API}/${encodeURIComponent(id)}` : API, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error(`Պահպանումը չհաջողվեց (կոդ՝ ${response.status})։`);
    dialog.close();
    await loadBooks();
  } catch (error) {
    document.querySelector('#form-error').textContent = `${error.message} Ստուգեք սերվերի հետ կապը։`;
    document.querySelector('#form-error').hidden = false;
  } finally { button.disabled = false; }
});

rows.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  if (button.dataset.action === 'edit') openEdit(button.dataset.id);
  if (button.dataset.action === 'delete') {
    pendingDelete = button.dataset.id;
    document.querySelector('#delete-book-name').textContent = button.dataset.title;
    document.querySelector('#delete-error').hidden = true;
    deleteDialog.showModal();
  }
});

document.querySelector('#delete-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (pendingDelete == null) return;
  try {
    const response = await fetch(`${API}/${encodeURIComponent(pendingDelete)}`, { method: 'DELETE' });
    if (!response.ok) throw new Error(`Հեռացումը չհաջողվեց (կոդ՝ ${response.status})։`);
    deleteDialog.close();
    await loadBooks();
  } catch (error) {
    const target = document.querySelector('#delete-error');
    target.textContent = `${error.message} Ստուգեք սերվերի հետ կապը։`;
    target.hidden = false;
  }
});

document.querySelector('#add-book-top').addEventListener('click', openCreate);
document.querySelector('#refresh').addEventListener('click', loadBooks);
document.querySelector('#sort').addEventListener('change', loadBooks);
document.querySelector('#group').addEventListener('change', loadBooks);
document.querySelector('#search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadBooks, 300);
});
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#cancel-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#close-delete').addEventListener('click', () => deleteDialog.close());
document.querySelector('#cancel-delete').addEventListener('click', () => deleteDialog.close());

loadBooks();
