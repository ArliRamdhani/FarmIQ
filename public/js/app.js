/**
 * FarmIQ - Main Frontend Application Bootstrap & Chat Controller
 */

window.isProcessing = false;

// ==========================================
// 1. Theme Toggle Controller
// ==========================================
window.applyTheme = function (isDark, save = true) {
  const headerThemeIcon = document.getElementById('headerThemeIcon');
  const headerThemeLabel = document.getElementById('headerThemeLabel');

  if (isDark) {
    document.documentElement.classList.add('dark');
    if (headerThemeIcon) headerThemeIcon.className = 'fa-solid fa-sun text-amber-400';
    if (headerThemeLabel) headerThemeLabel.textContent = 'Mode Terang';
    if (save) localStorage.setItem('farmiq_theme', 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    if (headerThemeIcon) headerThemeIcon.className = 'fa-solid fa-moon text-slate-700';
    if (headerThemeLabel) headerThemeLabel.textContent = 'Mode Gelap';
    if (save) localStorage.setItem('farmiq_theme', 'light');
  }
};

window.toggleTheme = function () {
  const isDark = document.documentElement.classList.contains('dark');
  window.applyTheme(!isDark, true);
};

// ==========================================
// 2. Utility & Layout Helpers
// ==========================================
window.escapeHtml = function (text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(text).replace(/[&<>"']/g, (m) => map[m]);
};

window.formatBytes = function (bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

window.showError = function (msg) {
  const errorToast = document.getElementById('errorToast');
  const errorMessage = document.getElementById('errorMessage');
  if (errorMessage) errorMessage.textContent = msg;
  if (errorToast) errorToast.classList.remove('hidden');
};

window.dismissError = function () {
  const errorToast = document.getElementById('errorToast');
  if (errorToast) errorToast.classList.add('hidden');
};

window.scrollToBottom = function () {
  const chatContainer = document.getElementById('chatContainer');
  if (chatContainer) {
    setTimeout(() => {
      chatContainer.scrollTo({
        top: chatContainer.scrollHeight,
        behavior: 'smooth'
      });
    }, 50);
  }
};

window.adjustPromptHeight = function () {
  const promptInput = document.getElementById('promptInput');
  if (!promptInput) return;
  promptInput.style.height = '44px';
  const maxHeight = 200;
  if (promptInput.scrollHeight > 44) {
    promptInput.style.height = Math.min(promptInput.scrollHeight, maxHeight) + 'px';
  }
};

window.copyResponseText = function (id) {
  const el = document.getElementById(id);
  if (!el) return;
  navigator.clipboard.writeText(el.innerText).then(() => {
    alert('Rekomendasi FarmIQ berhasil disalin ke clipboard!');
  });
};

// ==========================================
// 3. Image Upload Handling
// ==========================================
window.triggerImageUpload = function () {
  const imageInput = document.getElementById('imageInput');
  if (imageInput) imageInput.click();
};

window.clearSelectedImage = function () {
  window.selectedImageFile = null;
  const imageInput = document.getElementById('imageInput');
  const imagePreview = document.getElementById('imagePreview');
  const imagePreviewContainer = document.getElementById('imagePreviewContainer');
  if (imageInput) imageInput.value = '';
  if (imagePreview) imagePreview.src = '';
  if (imagePreviewContainer) imagePreviewContainer.classList.add('hidden');
};

// ==========================================
// 4. Message Rendering & Bubble Construction
// ==========================================
window.renderUserMessage = function (text, imageSrc, hasAudio, audioSrc, modeKey, timeStr) {
  const mode = window.SERVICE_MODES[modeKey] || window.SERVICE_MODES.consultation;
  const heroCard = document.getElementById(mode.heroId);
  if (heroCard) heroCard.classList.add('hidden');

  const activeList = document.getElementById(`messagesList-${modeKey}`) || document.getElementById('messagesList-consultation');
  if (!activeList) return;

  const msgDiv = document.createElement('div');
  msgDiv.className = 'flex justify-end';

  let imageHtml = '';
  if (imageSrc) {
    imageHtml = `
      <div class="mb-2 max-w-xs rounded-lg overflow-hidden border border-brand-400/40 shadow-sm">
        <img src="${imageSrc}" alt="Lampiran Pengguna" class="w-full h-auto max-h-48 object-cover">
      </div>
    `;
  }

  let audioHtml = '';
  if (audioSrc) {
    audioHtml = `
      <div class="mb-2 p-2.5 bg-emerald-700/80 rounded-xl border border-emerald-400/40 flex items-center gap-2.5 shadow-sm">
        <div class="w-8 h-8 rounded-lg bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0">
          <i class="fa-solid fa-microphone text-xs"></i>
        </div>
        <audio controls src="${audioSrc}" class="h-8 max-w-full sm:max-w-xs flex-1"></audio>
      </div>
    `;
  } else if (hasAudio) {
    audioHtml = `
      <div class="mb-2 p-2 bg-emerald-700/60 rounded-xl border border-emerald-400/30 flex items-center gap-2 text-xs">
        <i class="fa-solid fa-microphone text-amber-300"></i>
        <span class="text-[11px] text-emerald-100 font-medium">Voice Note Terkirim</span>
      </div>
    `;
  }

  const displayTime = timeStr || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  msgDiv.innerHTML = `
    <div class="max-w-xl bg-gradient-to-br from-brand-600 to-emerald-600 text-white rounded-2xl rounded-tr-none p-4 shadow-md border border-emerald-500/30 space-y-1">
      ${imageHtml}
      ${audioHtml}
      ${text ? `<p class="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">${window.escapeHtml(text)}</p>` : ''}
      <div class="text-[10px] text-brand-100 text-right pt-1 flex items-center justify-end gap-1">
        <span>Anda</span> • <span>${displayTime}</span>
      </div>
    </div>
  `;

  activeList.appendChild(msgDiv);
};

window.renderAiMessage = function (rawMarkdown, hasImage, hasAudio, modelName, modeKey, timeStr) {
  const mode = window.SERVICE_MODES[modeKey] || window.SERVICE_MODES.consultation;
  const heroCard = document.getElementById(mode.heroId);
  if (heroCard) heroCard.classList.add('hidden');

  const activeList = document.getElementById(`messagesList-${modeKey}`) || document.getElementById('messagesList-consultation');
  if (!activeList) return;

  const msgDiv = document.createElement('div');
  msgDiv.className = 'flex items-start space-x-3 max-w-3xl';

  let parsedHtml = rawMarkdown;
  if (window.marked) {
    try {
      parsedHtml = window.marked.parse(rawMarkdown);
    } catch {
      parsedHtml = rawMarkdown.replace(/\n/g, '<br>');
    }
  }

  const uniqueId = 'ai-resp-' + Math.random().toString(36).substring(2, 9);
  const displayTime = timeStr || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  msgDiv.innerHTML = `
    <div class="w-9 h-9 flex items-center justify-center shrink-0 mt-1">
      <img src="/assets/images/logo.png" alt="FarmIQ Specialist" class="w-full h-full object-contain">
    </div>
    <div class="flex-1 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl rounded-tl-none p-4 sm:p-5 shadow-md dark:shadow-xl space-y-3 transition-colors duration-200">
      
      <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
        <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-display">FarmIQ Specialist</span>
          <span class="text-[10px] ${mode.pillClass} px-2 py-0.5 rounded-full border font-medium flex items-center gap-1"><i class="fa-solid ${mode.icon} text-[9px]"></i>${mode.shortTitle}</span>
          ${hasImage ? '<span class="text-[10px] bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-700/50"><i class="fa-solid fa-image text-[9px] mr-1"></i>Analisis Citra</span>' : ''}
          ${hasAudio ? '<span class="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-700/50"><i class="fa-solid fa-microphone text-[9px] mr-1"></i>Analisis Suara</span>' : ''}
        </div>
        
        <button onclick="copyResponseText('${uniqueId}')" class="text-xs text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Salin Jawaban">
          <i class="fa-regular fa-copy"></i>
          <span class="hidden sm:inline">Salin</span>
        </button>
      </div>

      <div id="${uniqueId}" class="prose-ai">
        ${parsedHtml}
      </div>

      <div class="text-[10px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <span>Dihasilkan oleh FarmIQ AI Engine</span>
        <span>${displayTime}</span>
      </div>

    </div>
  `;

  activeList.appendChild(msgDiv);
};

window.appendUserMessage = function (text, imageSrc, audioSrc, modeKey) {
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  window.renderUserMessage(text, imageSrc, !!audioSrc, audioSrc, modeKey, timeStr);
  window.saveRenderedMessage(modeKey, {
    type: 'user',
    text: text || '',
    imageSrc: imageSrc && imageSrc.startsWith('data:') ? imageSrc : null,
    hasAudio: !!audioSrc,
    time: timeStr
  });
  window.scrollToBottom();
};

window.appendAiMessage = function (rawMarkdown, hasImage, hasAudio, modelName, modeKey) {
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  window.renderAiMessage(rawMarkdown, hasImage, hasAudio, modelName, modeKey, timeStr);
  window.saveRenderedMessage(modeKey, {
    type: 'ai',
    rawMarkdown,
    hasImage: !!hasImage,
    hasAudio: !!hasAudio,
    modelName: modelName || 'gemini-3.5-flash-lite',
    time: timeStr
  });
  window.scrollToBottom();
};

window.resetChat = function () {
  const currentMode = window.currentServiceMode;
  if (window.chatHistories && window.chatHistories[currentMode]) {
    window.chatHistories[currentMode] = [];
  }
  if (typeof window.saveChatHistories === 'function') window.saveChatHistories();

  try {
    let stored = localStorage.getItem('farmiq_rendered_messages');
    if (stored) {
      let parsed = JSON.parse(stored);
      if (parsed && parsed[currentMode]) {
        parsed[currentMode] = [];
        localStorage.setItem('farmiq_rendered_messages', JSON.stringify(parsed));
      }
    }
  } catch (e) {
    console.warn('Failed to reset rendered messages for mode:', e);
  }

  const activeList = document.getElementById(`messagesList-${currentMode}`);
  if (activeList) activeList.innerHTML = '';

  document.querySelectorAll('.mode-hero-card').forEach((card) => card.classList.add('hidden'));
  const activeCard = document.getElementById(window.SERVICE_MODES[currentMode].heroId);
  if (activeCard) activeCard.classList.remove('hidden');

  window.clearSelectedImage();
  if (typeof window.clearRecordedAudio === 'function') window.clearRecordedAudio();
  const promptInput = document.getElementById('promptInput');
  if (promptInput) {
    promptInput.value = '';
    window.adjustPromptHeight();
  }
  window.dismissError();
};

// ==========================================
// 5. DOM Ready Initialization & Event Bindings
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Configure Marked.js
  if (window.marked) {
    window.marked.setOptions({
      breaks: true,
      gfm: true,
      highlight: function (code, lang) {
        if (window.hljs && lang && window.hljs.getLanguage(lang)) {
          return window.hljs.highlight(code, { language: lang }).value;
        }
        return window.hljs ? window.hljs.highlightAuto(code).value : code;
      }
    });
  }

  // Auto-open Welcome Modal on First Visit
  const hasWelcomed = localStorage.getItem('farmiq_welcomed');
  if (!hasWelcomed && typeof window.openWelcomeModal === 'function') {
    setTimeout(() => {
      window.openWelcomeModal();
    }, 400);
  }

  // Theme Toggles
  const headerThemeToggleBtn = document.getElementById('headerThemeToggleBtn');
  if (headerThemeToggleBtn) headerThemeToggleBtn.addEventListener('click', window.toggleTheme);
  window.applyTheme(document.documentElement.classList.contains('dark'), false);

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('farmiq_theme')) {
      window.applyTheme(e.matches, false);
    }
  });

  // Prompt Input Handlers
  const promptInput = document.getElementById('promptInput');
  const chatForm = document.getElementById('chatForm');
  const sendBtn = document.getElementById('sendBtn');
  const voiceRecordBtn = document.getElementById('voiceRecordBtn');
  const attachBtn = document.getElementById('attachBtn');
  const imageInput = document.getElementById('imageInput');
  const removeImageBtn = document.getElementById('removeImageBtn');
  const removeAudioBtn = document.getElementById('removeAudioBtn');
  const stopRecordBtn = document.getElementById('stopRecordBtn');
  const cancelRecordBtn = document.getElementById('cancelRecordBtn');
  const headerClearChatBtn = document.getElementById('headerClearChatBtn');
  const loadingIndicator = document.getElementById('loadingIndicator');

  if (promptInput) {
    promptInput.addEventListener('input', window.adjustPromptHeight);
    promptInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (chatForm) chatForm.dispatchEvent(new Event('submit'));
      }
    });
  }

  // Image Upload Events
  if (attachBtn && imageInput) {
    attachBtn.addEventListener('click', () => imageInput.click());
  }
  if (imageInput) {
    imageInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      if (file.size > 25 * 1024 * 1024) {
        window.showError('Ukuran file gambar melebihi batas 25MB.');
        imageInput.value = '';
        return;
      }

      window.selectedImageFile = file;
      const imageFileName = document.getElementById('imageFileName');
      const imageFileSize = document.getElementById('imageFileSize');
      const imagePreview = document.getElementById('imagePreview');
      const imagePreviewContainer = document.getElementById('imagePreviewContainer');

      if (imageFileName) imageFileName.textContent = file.name;
      if (imageFileSize) imageFileSize.textContent = window.formatBytes(file.size);

      const reader = new FileReader();
      reader.onload = (event) => {
        if (imagePreview) imagePreview.src = event.target.result;
        if (imagePreviewContainer) imagePreviewContainer.classList.remove('hidden');
        window.dismissError();
      };
      reader.readAsDataURL(file);
    });
  }
  if (removeImageBtn) removeImageBtn.addEventListener('click', window.clearSelectedImage);

  // Audio Recording Events
  if (removeAudioBtn) removeAudioBtn.addEventListener('click', window.clearRecordedAudio);
  if (stopRecordBtn) stopRecordBtn.addEventListener('click', window.stopAudioRecording);
  if (cancelRecordBtn) cancelRecordBtn.addEventListener('click', window.cancelAudioRecording);

  if (voiceRecordBtn) {
    voiceRecordBtn.addEventListener('click', () => {
      const liveRecordBar = document.getElementById('liveRecordBar');
      if (liveRecordBar && !liveRecordBar.classList.contains('hidden')) {
        window.stopAudioRecording();
      } else {
        window.startAudioRecording();
      }
    });
  }

  if (headerClearChatBtn) headerClearChatBtn.addEventListener('click', window.resetChat);

  // Sidebar, About & Feedback Dialog Bindings
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const closeSidebarBtn = document.getElementById('closeSidebarBtn');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const aboutFarmIQBtn = document.getElementById('aboutFarmIQBtn');
  const closeAboutModalBtn = document.getElementById('closeAboutModalBtn');
  const feedbackBetaBtn = document.getElementById('feedbackBetaBtn');
  const closeFeedbackModalBtn = document.getElementById('closeFeedbackModalBtn');
  const welcomeModal = document.getElementById('welcomeModal');
  const aboutModal = document.getElementById('aboutModal');
  const feedbackModal = document.getElementById('feedbackModal');

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', window.openSidebar);
  if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', window.closeSidebar);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', window.closeSidebar);

  if (aboutFarmIQBtn) aboutFarmIQBtn.addEventListener('click', window.openAboutModal);
  if (closeAboutModalBtn) closeAboutModalBtn.addEventListener('click', window.closeAboutModal);
  if (aboutModal) {
    aboutModal.addEventListener('click', (e) => {
      if (e.target === aboutModal) window.closeAboutModal();
    });
  }

  if (feedbackBetaBtn) feedbackBetaBtn.addEventListener('click', window.openFeedbackModal);
  if (closeFeedbackModalBtn) closeFeedbackModalBtn.addEventListener('click', window.closeFeedbackModal);
  if (feedbackModal) {
    feedbackModal.addEventListener('click', (e) => {
      if (e.target === feedbackModal) window.closeFeedbackModal();
    });
  }

  if (welcomeModal) {
    welcomeModal.addEventListener('click', (e) => {
      if (e.target === welcomeModal) window.closeWelcomeModal();
    });
  }

  // Keyboard navigation for modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (welcomeModal && !welcomeModal.classList.contains('hidden')) window.closeWelcomeModal();
      if (aboutModal && !aboutModal.classList.contains('hidden')) window.closeAboutModal();
      if (feedbackModal && !feedbackModal.classList.contains('hidden')) window.closeFeedbackModal();
    } else if (welcomeModal && !welcomeModal.classList.contains('hidden')) {
      if (e.key === 'ArrowRight') {
        window.nextWelcomeSlide();
      } else if (e.key === 'ArrowLeft') {
        window.prevWelcomeSlide();
      }
    }
  });

  // Initialize Feedback Module
  if (typeof window.initFeedbackModule === 'function') window.initFeedbackModule();

  // Chat Form Submission
  if (chatForm) {
    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (window.isProcessing) return;

      const usage = window.getDailyUsage();
      if (usage.used >= 15) {
        window.openQuotaExceededModal();
        return;
      }

      const promptText = promptInput ? promptInput.value.trim() : '';
      const imageFile = window.currentServiceMode === 'diagnosis' ? window.selectedImageFile : null;
      const audioFile = window.recordedAudioFile;
      const activeMode = window.currentServiceMode;

      if (!promptText && !imageFile && !audioFile) {
        window.showError('Harap ketik pertanyaan, lampirkan foto, atau rekam Voice Note sebelum mengirim.');
        return;
      }

      window.dismissError();

      let imageSrc = null;
      const imagePreview = document.getElementById('imagePreview');
      if (imageFile && imagePreview) {
        imageSrc = imagePreview.src;
      }

      let audioSrc = null;
      if (window.recordedAudioBlob) {
        audioSrc = URL.createObjectURL(window.recordedAudioBlob);
      }

      window.appendUserMessage(promptText, imageSrc, audioSrc, activeMode);

      if (promptInput) {
        promptInput.value = '';
        window.adjustPromptHeight();
      }
      window.clearSelectedImage();
      if (typeof window.clearRecordedAudio === 'function') window.clearRecordedAudio();

      window.isProcessing = true;
      if (sendBtn) sendBtn.disabled = true;
      if (voiceRecordBtn) voiceRecordBtn.disabled = true;
      if (loadingIndicator) loadingIndicator.classList.remove('hidden');
      window.scrollToBottom();

      try {
        const formData = new FormData();
        formData.append('mode', activeMode);

        let enrichedPrompt = promptText;
        if (activeMode === 'market' && promptText && !promptText.toLowerCase().includes('harga') && !promptText.toLowerCase().includes('pasar')) {
          enrichedPrompt = `[Konteks: Analisis Pasar & Komoditas Pertanian] ${promptText}`;
        } else if (activeMode === 'diagnosis' && !imageFile && !audioFile && promptText) {
          enrichedPrompt = `[Konteks: Diagnosa Gejala Penyakit / Hama] ${promptText}`;
        }

        if (enrichedPrompt) formData.append('prompt', enrichedPrompt);
        if (imageFile) formData.append('image', imageFile);
        if (audioFile) formData.append('audio', audioFile);

        // Send multi-turn history (up to 10 latest turns)
        const pastHistory = (window.chatHistories && window.chatHistories[activeMode]) || [];
        if (pastHistory.length > 0) {
          formData.append('history', JSON.stringify(pastHistory.slice(-10)));
        }

        const res = await fetch('/api/chat', {
          method: 'POST',
          body: formData
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || `Server Error (${res.status})`);
        }

        // Increment daily quota on success
        window.incrementDailyUsage();

        // Record successful turn in active mode memory
        if (!window.chatHistories[activeMode]) window.chatHistories[activeMode] = [];
        window.chatHistories[activeMode].push({
          role: 'user',
          text: promptText || (audioFile ? '[Mengirim Voice Note / Rekaman Suara]' : '[Mengunggah Foto]')
        });
        window.chatHistories[activeMode].push({
          role: 'model',
          text: data.reply
        });
        if (typeof window.saveChatHistories === 'function') window.saveChatHistories();

        window.appendAiMessage(data.reply, data.hasImage, data.hasAudio, data.model, activeMode);

      } catch (err) {
        console.error('Chat Submission Error:', err);
        window.showError(err.message || 'Gagal mengirim permintaan ke server FarmIQ.');
      } finally {
        window.isProcessing = false;
        if (sendBtn) sendBtn.disabled = false;
        if (voiceRecordBtn) voiceRecordBtn.disabled = false;
        if (loadingIndicator) loadingIndicator.classList.add('hidden');
      }
    });
  }

  // Load chat memory and activate initial mode & quota
  if (typeof window.loadPersistedChatData === 'function') window.loadPersistedChatData();
  if (typeof window.switchServiceMode === 'function') window.switchServiceMode(window.currentServiceMode);
  if (typeof window.updateQuotaUI === 'function') window.updateQuotaUI();
});
