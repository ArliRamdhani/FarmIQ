/**
 * FarmIQ - Daily Free Quota Controller Module (15 chat/hari)
 */

const DAILY_FREE_QUOTA = 15;

function getTodayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

window.getDailyUsage = function () {
  try {
    const stored = localStorage.getItem('farmiq_daily_quota');
    const today = getTodayString();
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && parsed.date === today && typeof parsed.used === 'number') {
        return parsed;
      }
    }
    const initial = { date: today, used: 0 };
    localStorage.setItem('farmiq_daily_quota', JSON.stringify(initial));
    return initial;
  } catch {
    return { date: getTodayString(), used: 0 };
  }
};

window.incrementDailyUsage = function () {
  try {
    const usage = window.getDailyUsage();
    usage.used += 1;
    localStorage.setItem('farmiq_daily_quota', JSON.stringify(usage));
    window.updateQuotaUI();
  } catch (err) {
    console.warn('Failed to update quota usage:', err);
  }
};

window.updateQuotaUI = function () {
  const usage = window.getDailyUsage();
  const remaining = Math.max(0, DAILY_FREE_QUOTA - usage.used);
  const quotaText = document.getElementById('quotaRemainingText');
  const quotaBadge = document.getElementById('quotaBadgeContainer');

  if (quotaText) {
    quotaText.textContent = `${remaining}/${DAILY_FREE_QUOTA}`;
  }

  if (quotaBadge) {
    if (remaining <= 3 && remaining > 0) {
      quotaBadge.className = 'shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 shadow-xs cursor-pointer';
    } else if (remaining === 0) {
      quotaBadge.className = 'shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700 shadow-xs cursor-pointer';
    } else {
      quotaBadge.className = 'shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-xs hover:border-emerald-400 transition cursor-pointer';
    }
  }
};

window.openQuotaInfoModal = function () {
  const usage = window.getDailyUsage();
  const remaining = Math.max(0, DAILY_FREE_QUOTA - usage.used);
  if (remaining === 0) {
    window.openQuotaExceededModal();
  } else {
    alert(`Sisa kuota chat gratis Anda hari ini: ${remaining} dari total ${DAILY_FREE_QUOTA} pertanyaan.\n\nKuota harian akan otomatis di-reset kembali ke ${DAILY_FREE_QUOTA} setiap pukul 00:00 WIB.`);
  }
};

window.openQuotaExceededModal = function () {
  const modal = document.getElementById('quotaExceededModal');
  if (modal) modal.classList.remove('hidden');
};

window.closeQuotaModal = function () {
  const modal = document.getElementById('quotaExceededModal');
  if (modal) modal.classList.add('hidden');
};

window.closeQuotaModalAndOpenFeedback = function () {
  window.closeQuotaModal();
  if (typeof window.openFeedbackModal === 'function') {
    window.openFeedbackModal();
  }
  const catSelect = document.getElementById('feedbackCategory');
  const msgInput = document.getElementById('feedbackMessage');
  if (catSelect) catSelect.value = 'Saran Fitur';
  if (msgInput && !msgInput.value) {
    msgInput.value = 'Halo tim FarmIQ, saya sangat terbantu dengan aplikasi ini dan ingin mengajukan permohonan kuota chat tambahan atau paket khusus.';
  }
};
