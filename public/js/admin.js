/**
 * FarmIQ - Admin Portal Controller Module
 */

let activeCategory = 'all';
let searchDebounceTimer = null;
let cachedFeedbacks = [];

// ==========================================
// 1. Theme Engine for Admin Portal
// ==========================================
const themeIcon = document.getElementById('themeIcon');
function applyTheme(isDark, save = true) {
  if (isDark) {
    document.documentElement.classList.add('dark');
    if (themeIcon) themeIcon.className = 'fa-solid fa-sun text-amber-400';
    if (save) localStorage.setItem('farmiq_theme', 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    if (themeIcon) themeIcon.className = 'fa-solid fa-moon text-amber-500';
    if (save) localStorage.setItem('farmiq_theme', 'light');
  }
}

window.toggleTheme = function () {
  applyTheme(!document.documentElement.classList.contains('dark'), true);
};
applyTheme(document.documentElement.classList.contains('dark'), false);

// ==========================================
// 2. Auth State Check & Session Token
// ==========================================
function getAdminToken() {
  return localStorage.getItem('farmiq_admin_token');
}

async function checkAuth() {
  const token = getAdminToken();
  if (!token) {
    showLogin();
    return;
  }

  try {
    const res = await fetch('/api/admin/feedback', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      showPortal();
      renderStats(data.data.stats);
      renderFeedbackList(data.data.feedbacks);
      cachedFeedbacks = data.data.feedbacks;
    } else {
      showLogin();
    }
  } catch {
    showLogin();
  }
}

function showLogin() {
  const loginScreen = document.getElementById('loginScreen');
  const adminPortal = document.getElementById('adminPortal');
  if (loginScreen) loginScreen.classList.remove('hidden');
  if (adminPortal) adminPortal.classList.add('hidden');
}

function showPortal() {
  const loginScreen = document.getElementById('loginScreen');
  const adminPortal = document.getElementById('adminPortal');
  if (loginScreen) loginScreen.classList.add('hidden');
  if (adminPortal) adminPortal.classList.remove('hidden');
}

window.logout = function () {
  localStorage.removeItem('farmiq_admin_token');
  showLogin();
};

// ==========================================
// 3. Filter & Search Handlers
// ==========================================
window.setFilterCategory = function (cat) {
  activeCategory = cat;
  document.querySelectorAll('.cat-filter-btn').forEach((btn) => {
    if (btn.dataset.cat === cat) {
      btn.className = 'cat-filter-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white shadow-sm transition cursor-pointer';
    } else {
      btn.className = 'cat-filter-btn px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer';
    }
  });
  loadFeedbacks();
};

window.debounceSearch = function () {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(loadFeedbacks, 300);
};

// ==========================================
// 4. API Feedback Loader & Renderers
// ==========================================
async function loadFeedbacks() {
  const token = getAdminToken();
  if (!token) return;

  const status = document.getElementById('statusFilterSelect').value;
  const search = document.getElementById('searchInput').value.trim();

  const params = new URLSearchParams();
  if (activeCategory !== 'all') params.append('category', activeCategory);
  if (status !== 'all') params.append('status', status);
  if (search) params.append('search', search);

  try {
    const res = await fetch(`/api/admin/feedback?${params.toString()}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();

    if (!res.ok || !data.success) {
      if (res.status === 401 || res.status === 403) {
        window.logout();
        return;
      }
      throw new Error(data.error);
    }

    cachedFeedbacks = data.data.feedbacks;
    renderStats(data.data.stats);
    renderFeedbackList(data.data.feedbacks);

  } catch (err) {
    console.error('Error loading feedback:', err);
  }
}

function renderStats(stats) {
  if (!stats) return;
  const totalEl = document.getElementById('statTotal');
  const unreadEl = document.getElementById('statUnread');
  const ratingEl = document.getElementById('statRating');
  const resolvedEl = document.getElementById('statResolved');

  if (totalEl) totalEl.textContent = stats.total;
  if (unreadEl) unreadEl.textContent = stats.unread;
  if (ratingEl) ratingEl.textContent = Number(stats.averageRating).toFixed(1);
  if (resolvedEl) resolvedEl.textContent = stats.resolved;
}

function renderFeedbackList(items) {
  const container = document.getElementById('feedbackList');
  const emptyState = document.getElementById('emptyState');
  if (!container) return;

  container.innerHTML = '';

  if (!items || items.length === 0) {
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }
  if (emptyState) emptyState.classList.add('hidden');

  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3 transition hover:border-slate-300 dark:hover:border-slate-700';

    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
      starsHtml += i <= item.rating
        ? '<span class="text-amber-400 text-xs">★</span>'
        : '<span class="text-slate-300 dark:text-slate-700 text-xs">★</span>';
    }

    let catBadgeColor = 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    if (item.category.includes('Bug')) {
      catBadgeColor = 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    } else if (item.category.includes('AI')) {
      catBadgeColor = 'bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800';
    } else if (item.category.includes('Pasar')) {
      catBadgeColor = 'bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800';
    }

    const dateObj = new Date(String(item.created_at).replace(' ', 'T'));
    const formattedDate = isNaN(dateObj.getTime())
      ? item.created_at
      : dateObj.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

    let contactHtml = '';
    if (item.contact) {
      const isPhone = /^[0-9+() -]+$/.test(item.contact);
      if (isPhone) {
        const cleanPhone = item.contact.replace(/[^0-9]/g, '');
        contactHtml = `
          <a href="https://wa.me/${cleanPhone}" target="_blank" class="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hover:underline">
            <i class="fa-brands fa-whatsapp text-xs"></i>
            <span>${escapeHtml(item.contact)}</span>
          </a>
        `;
      } else {
        contactHtml = `
          <span class="text-[11px] text-slate-500 dark:text-slate-400">
            <i class="fa-solid fa-envelope text-[10px] mr-1"></i>${escapeHtml(item.contact)}
          </span>
        `;
      }
    }

    card.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-bold text-sm text-slate-900 dark:text-white">${escapeHtml(item.name || 'Petani Anonim')}</span>
          <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full border ${catBadgeColor}">${escapeHtml(item.category)}</span>
          <div class="flex items-center gap-0.5">${starsHtml}</div>
        </div>
        <div class="flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500">
          ${contactHtml}
          <span>${formattedDate}</span>
        </div>
      </div>

      <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">${escapeHtml(item.message)}</p>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <div class="flex items-center gap-2">
          <span class="text-slate-400">Status Penanganan:</span>
          <select onchange="updateItemStatus(${item.id}, this.value)" class="px-2.5 py-1 rounded-lg text-xs font-semibold ${item.status === 'unread' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : (item.status === 'reviewed' ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300')} border border-slate-200 dark:border-slate-700 cursor-pointer">
            <option value="unread" ${item.status === 'unread' ? 'selected' : ''}>Belum Dibaca</option>
            <option value="reviewed" ${item.status === 'reviewed' ? 'selected' : ''}>Ditelaah</option>
            <option value="resolved" ${item.status === 'resolved' ? 'selected' : ''}>Selesai</option>
          </select>
        </div>

        <button onclick="deleteItem(${item.id})" class="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer" title="Hapus Masukan">
          <i class="fa-solid fa-trash-can text-xs"></i>
        </button>
      </div>
    `;

    container.appendChild(card);
  });
}

window.updateItemStatus = async function (id, newStatus) {
  const token = getAdminToken();
  try {
    const res = await fetch(`/api/admin/feedback/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus })
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Gagal memperbarui status.');
    }
    loadFeedbacks();
  } catch (err) {
    console.error('Failed to update status:', err);
    alert(err.message || 'Gagal memperbarui status masukan.');
  }
};

window.deleteItem = async function (id) {
  if (!confirm('Apakah Anda yakin ingin menghapus masukan ini?')) return;
  const token = getAdminToken();
  try {
    const res = await fetch(`/api/admin/feedback/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Gagal menghapus masukan.');
    }
    loadFeedbacks();
  } catch (err) {
    console.error('Failed to delete item:', err);
    alert(err.message || 'Gagal menghapus masukan.');
  }
};

// ==========================================
// 5. Export Feedbacks
// ==========================================
window.exportFeedbacks = async function (format = 'json') {
  const token = getAdminToken();
  try {
    const res = await fetch(`/api/admin/feedback/export?format=${format}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!res.ok) throw new Error('Gagal mengunduh file ekspor dari server.');

    const blob = await res.blob();
    const disposition = res.headers.get('Content-Disposition') || '';
    let filename = `farmiq-feedbacks-${new Date().toISOString().replace(/[-:T]/g, '').substring(0, 14)}.${format}`;

    const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
    if (filenameMatch && filenameMatch[1]) {
      filename = filenameMatch[1];
    }

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

  } catch (err) {
    console.error('Export error:', err);
    alert('Gagal mengekspor data masukan.');
  }
};

// ==========================================
// 6. Import Feedbacks & Dropzone Handlers
// ==========================================
const importModal = document.getElementById('importModal');
const importFileInput = document.getElementById('importFileInput');
const filePreviewCard = document.getElementById('filePreviewCard');
const filePreviewName = document.getElementById('filePreviewName');
const filePreviewMeta = document.getElementById('filePreviewMeta');
const filePreviewIcon = document.getElementById('filePreviewIcon');
const dropzoneContainer = document.getElementById('dropzoneContainer');
const importAlert = document.getElementById('importAlert');
const importAlertMsg = document.getElementById('importAlertMsg');
const importAlertIcon = document.getElementById('importAlertIcon');
const importSubmitBtn = document.getElementById('importSubmitBtn');
let selectedFileContent = null;
let selectedFileFormat = null;

window.openImportModal = function () {
  if (importModal) {
    importModal.classList.remove('hidden');
    window.clearSelectedImportFile();
    hideImportAlert();
  }
};

window.closeImportModal = function () {
  if (importModal) {
    importModal.classList.add('hidden');
    window.clearSelectedImportFile();
    hideImportAlert();
  }
};

function showImportAlert(msg, isSuccess) {
  if (!importAlert) return;
  importAlert.className = isSuccess
    ? 'p-3 rounded-xl text-xs flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/60'
    : 'p-3 rounded-xl text-xs flex items-center gap-2 bg-rose-50 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-700/60';
  if (importAlertIcon) {
    importAlertIcon.className = isSuccess ? 'fa-solid fa-circle-check text-emerald-600 dark:text-emerald-400 shrink-0' : 'fa-solid fa-circle-exclamation text-rose-600 dark:text-rose-400 shrink-0';
  }
  if (importAlertMsg) importAlertMsg.textContent = msg;
  importAlert.classList.remove('hidden');
}

function hideImportAlert() {
  if (importAlert) importAlert.classList.add('hidden');
}

window.clearSelectedImportFile = function () {
  selectedFileContent = null;
  selectedFileFormat = null;
  if (importFileInput) importFileInput.value = '';
  if (filePreviewCard) filePreviewCard.classList.add('hidden');
  if (dropzoneContainer) dropzoneContainer.classList.remove('hidden');
};

window.handleFileSelected = function (event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  processFile(file);
};

function processFile(file) {
  const isJson = file.name.endsWith('.json') || file.type === 'application/json';
  const isCsv = file.name.endsWith('.csv') || file.type === 'text/csv';

  if (!isJson && !isCsv) {
    showImportAlert('Format file tidak didukung. Harap pilih berkas .json atau .csv.', false);
    return;
  }

  hideImportAlert();
  selectedFileFormat = isCsv ? 'csv' : 'json';

  const reader = new FileReader();
  reader.onload = (e) => {
    selectedFileContent = e.target.result;
    let lineEstimate = 'Format valid';
    try {
      if (isJson) {
        const parsed = JSON.parse(selectedFileContent);
        const count = Array.isArray(parsed) ? parsed.length : 1;
        lineEstimate = `${count} data masukan terdeteksi`;
      } else {
        const lines = selectedFileContent.split('\n').filter((l) => l.trim().length > 0);
        const count = Math.max(0, lines.length - 1);
        lineEstimate = `${count} baris CSV terdeteksi`;
      }
    } catch {
      lineEstimate = 'Berkas teks terdeteksi';
    }

    const sizeKb = (file.size / 1024).toFixed(1);
    if (filePreviewName) filePreviewName.textContent = file.name;
    if (filePreviewMeta) filePreviewMeta.textContent = `${sizeKb} KB • ${lineEstimate}`;
    if (filePreviewIcon) filePreviewIcon.className = isJson ? 'fa-solid fa-file-code text-amber-500 text-lg' : 'fa-solid fa-file-csv text-emerald-500 text-lg';

    if (dropzoneContainer) dropzoneContainer.classList.add('hidden');
    if (filePreviewCard) filePreviewCard.classList.remove('hidden');
  };

  reader.onerror = () => {
    showImportAlert('Gagal membaca berkas yang dipilih.', false);
  };

  reader.readAsText(file);
}

window.handleImportSubmit = async function (event) {
  event.preventDefault();
  if (!selectedFileContent) {
    showImportAlert('Pilih berkas JSON atau CSV terlebih dahulu.', false);
    return;
  }

  const modeInput = document.querySelector('input[name="importMode"]:checked');
  const mode = modeInput ? modeInput.value : 'merge';

  if (mode === 'replace') {
    if (!confirm('PERINGATAN: Mode "Timpa Semua" akan menghapus seluruh data feedback saat ini dan menggantinya dengan isi berkas. Lanjutkan?')) {
      return;
    }
  }

  if (importSubmitBtn) {
    importSubmitBtn.disabled = true;
    importSubmitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin text-xs"></i><span>Memproses Impor...</span>';
  }

  try {
    const token = getAdminToken();
    const res = await fetch('/api/admin/feedback/import', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        mode,
        raw: selectedFileContent,
        format: selectedFileFormat
      })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Gagal memproses impor data.');
    }

    showImportAlert(data.message || 'Data berhasil diimpor!', true);
    loadFeedbacks();

    setTimeout(() => {
      window.closeImportModal();
    }, 1800);

  } catch (err) {
    console.error('Import error:', err);
    showImportAlert(err.message || 'Terjadi kesalahan sistem saat mengimpor data.', false);
  } finally {
    if (importSubmitBtn) {
      importSubmitBtn.disabled = false;
      importSubmitBtn.innerHTML = '<i class="fa-solid fa-file-import text-xs"></i><span>Proses Impor</span>';
    }
  }
};

function escapeHtml(text) {
  if (!text) return '';
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// ==========================================
// 7. Initialization & Login Listener
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('usernameInput').value.trim();
      const password = document.getElementById('passwordInput').value;
      const loginBtn = document.getElementById('loginBtn');
      const loginAlert = document.getElementById('loginAlert');
      const loginAlertMsg = document.getElementById('loginAlertMsg');

      if (loginBtn) loginBtn.disabled = true;
      if (loginAlert) loginAlert.classList.add('hidden');

      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (res.ok && data.success) {
          localStorage.setItem('farmiq_admin_token', data.data.token);
          showPortal();
          loadFeedbacks();
        } else {
          if (loginAlertMsg) loginAlertMsg.textContent = data.error || 'Username atau password salah!';
          if (loginAlert) loginAlert.classList.remove('hidden');
        }
      } catch (err) {
        if (loginAlertMsg) loginAlertMsg.textContent = 'Gagal menghubungi server admin.';
        if (loginAlert) loginAlert.classList.remove('hidden');
      } finally {
        if (loginBtn) loginBtn.disabled = false;
      }
    });
  }

  // Dropzone drag and drop listeners
  if (dropzoneContainer) {
    ['dragenter', 'dragover'].forEach((eventName) => {
      dropzoneContainer.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropzoneContainer.classList.add('border-emerald-500', 'bg-emerald-50/40');
      });
    });
    ['dragleave', 'drop'].forEach((eventName) => {
      dropzoneContainer.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropzoneContainer.classList.remove('border-emerald-500', 'bg-emerald-50/40');
      });
    });
    dropzoneContainer.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const file = dt && dt.files && dt.files[0];
      if (file) processFile(file);
    });
  }

  // Initial Auth Check
  checkAuth();
});
