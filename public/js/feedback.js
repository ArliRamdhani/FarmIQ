/**
 * FarmIQ - Feedback Form & Modal Controller Module
 */

const RATING_LABELS = {
  1: 'Sangat Kurang (1/5)',
  2: 'Kurang Puas (2/5)',
  3: 'Cukup Membantu (3/5)',
  4: 'Bagus & Bermanfaat (4/5)',
  5: 'Sangat Membantu (5/5)'
};

window.openFeedbackModal = function () {
  const feedbackModal = document.getElementById('feedbackModal');
  if (feedbackModal) feedbackModal.classList.remove('hidden');
  if (typeof window.closeSidebar === 'function') window.closeSidebar();
};

window.closeFeedbackModal = function () {
  const feedbackModal = document.getElementById('feedbackModal');
  if (feedbackModal) feedbackModal.classList.add('hidden');
};

window.updateStarRatingUI = function (rating) {
  const feedbackRatingVal = document.getElementById('feedbackRatingVal');
  const starRatingLabel = document.getElementById('starRatingLabel');
  const starButtons = document.querySelectorAll('.star-rating-btn');

  if (feedbackRatingVal) feedbackRatingVal.value = rating;
  if (starRatingLabel) starRatingLabel.textContent = RATING_LABELS[rating] || `Rating (${rating}/5)`;

  starButtons.forEach((s) => {
    const r = parseInt(s.getAttribute('data-rating') || s.getAttribute('data-val') || '1', 10);
    const icon = s.querySelector('i');
    if (r <= rating) {
      s.classList.remove('text-slate-300', 'dark:text-slate-600');
      s.classList.add('text-amber-400');
      if (icon) icon.className = 'fa-solid fa-star';
    } else {
      s.classList.remove('text-amber-400');
      s.classList.add('text-slate-300', 'dark:text-slate-600');
      if (icon) icon.className = 'fa-regular fa-star';
    }
  });
};

window.setFeedbackAlert = function (msg, isSuccess) {
  const alertEl = document.getElementById('feedbackAlert');
  const alertMsgEl = document.getElementById('feedbackAlertMsg');
  const alertIconEl = document.getElementById('feedbackAlertIcon');
  if (!alertEl) return;

  if (isSuccess) {
    alertEl.className = 'p-3 rounded-xl text-xs flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/60';
    if (alertIconEl) alertIconEl.className = 'fa-solid fa-circle-check shrink-0 text-sm text-emerald-600 dark:text-emerald-400';
  } else {
    alertEl.className = 'p-3 rounded-xl text-xs flex items-center gap-2 bg-rose-50 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-700/60';
    if (alertIconEl) alertIconEl.className = 'fa-solid fa-circle-exclamation shrink-0 text-sm text-rose-600 dark:text-rose-400';
  }

  if (alertMsgEl) {
    alertMsgEl.textContent = msg;
  } else {
    alertEl.textContent = msg;
  }
  alertEl.classList.remove('hidden');
};

window.hideFeedbackAlert = function () {
  const alertEl = document.getElementById('feedbackAlert');
  if (alertEl) alertEl.classList.add('hidden');
};

window.initFeedbackModule = function () {
  const starButtons = document.querySelectorAll('.star-rating-btn');
  starButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rating = parseInt(btn.getAttribute('data-rating') || btn.getAttribute('data-val') || '5', 10);
      window.updateStarRatingUI(rating);
    });
  });

  const feedbackForm = document.getElementById('feedbackForm');
  if (feedbackForm) {
    feedbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      window.hideFeedbackAlert();

      const nameInput = document.getElementById('feedbackName');
      const contactInput = document.getElementById('feedbackContact');
      const categorySelect = document.getElementById('feedbackCategory');
      const messageInput = document.getElementById('feedbackMessage');
      const feedbackRatingVal = document.getElementById('feedbackRatingVal');
      const submitBtn = document.getElementById('feedbackSubmitBtn') || document.getElementById('submitFeedbackBtn');

      const name = nameInput ? nameInput.value.trim() : '';
      const contact = contactInput ? contactInput.value.trim() : '';
      const category = categorySelect ? categorySelect.value : 'Saran Fitur';
      const rating = parseInt(feedbackRatingVal ? feedbackRatingVal.value : '5', 10) || 5;
      const message = messageInput ? messageInput.value.trim() : '';

      if (!message) {
        window.setFeedbackAlert('Mohon isi pesan saran atau masukan Anda.', false);
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i><span>Mengirim...</span>';
      }

      try {
        const res = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, contact, category, rating, message })
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Gagal menyimpan masukan.');
        }

        window.setFeedbackAlert(data.message || 'Terima kasih atas masukan Anda!', true);

        feedbackForm.reset();
        window.updateStarRatingUI(5);

        setTimeout(() => {
          window.closeFeedbackModal();
          window.hideFeedbackAlert();
        }, 2200);

      } catch (err) {
        console.error('Feedback Error:', err);
        window.setFeedbackAlert(err.message || 'Terjadi kesalahan sistem saat mengirim masukan.', false);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Kirim Masukan</span><i class="fa-solid fa-paper-plane text-xs"></i>';
        }
      }
    });
  }
};
