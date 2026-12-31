/**
 * FarmIQ - Service Modes, Onboarding & Dialog Controllers Module
 */

window.currentServiceMode = localStorage.getItem('farmiq_mode') || 'consultation';

window.SERVICE_MODES = {
  consultation: {
    title: 'Konsultasi Umum Agronomi',
    shortTitle: 'Konsultasi',
    desc: 'Tanya jawab seputar teknik bertani, dosis pemupukan berimbang & peternakan',
    icon: 'fa-comments',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400',
    pillClass: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
    heroId: 'hero-consultation',
    placeholder: 'Tanyakan teknik bertani, dosis pupuk, atau rekam Voice Note...',
    tip: 'Mode <strong>Konsultasi Umum</strong> aktif. Tanyakan teknik budidaya, dosis pupuk, atau rekam suara langsung.',
    activeBtn: 'bg-emerald-50/90 dark:bg-emerald-950/50 border-emerald-500/60 dark:border-emerald-500/60 text-emerald-950 dark:text-emerald-200 shadow-sm',
    activeIcon: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-300/40 dark:border-emerald-500/30',
    activeTitle: 'text-slate-900 dark:text-white font-bold',
    activeDesc: 'text-emerald-800/90 dark:text-emerald-300/80',
    inactiveIconHover: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950/40'
  },
  diagnosis: {
    title: 'Check Kesehatan & Diagnosa AI',
    shortTitle: 'Check Kesehatan',
    desc: 'Deteksi dini patogen tanaman (jamur/bakteri/hama) & penyakit ternak dari foto',
    icon: 'fa-stethoscope',
    badgeBg: 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400',
    pillClass: 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700',
    heroId: 'hero-diagnosis',
    placeholder: 'Ketik gejala, rekam Voice Note, atau lampirkan foto...',
    tip: 'Mode <strong>Check Kesehatan</strong> aktif. Lampirkan foto gejala atau rekam suara penjelasan.',
    activeBtn: 'bg-rose-50/90 dark:bg-rose-950/50 border-rose-500/60 dark:border-rose-500/60 text-rose-950 dark:text-rose-200 shadow-sm',
    activeIcon: 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-300/40 dark:border-rose-500/30',
    activeTitle: 'text-slate-900 dark:text-white font-bold',
    activeDesc: 'text-rose-800/90 dark:text-rose-300/80',
    inactiveIconHover: 'group-hover:text-rose-600 dark:group-hover:text-rose-400 group-hover:bg-rose-50 dark:group-hover:bg-rose-950/40'
  },
  market: {
    title: 'Update Informasi & Pasar Komoditas',
    shortTitle: 'Update Pasar',
    desc: 'Pantauan harga komoditas pangan harian, tren pasar agribisnis & info regulasi',
    icon: 'fa-chart-line',
    badgeBg: 'bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400',
    pillClass: 'bg-sky-100 dark:bg-sky-950/80 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-700',
    heroId: 'hero-market',
    placeholder: 'Tanyakan tren harga komoditas atau rekam Voice Note...',
    tip: 'Mode <strong>Update Pasar</strong> aktif. Tanyakan komoditas atau gunakan mikrofon untuk Voice Note.',
    activeBtn: 'bg-sky-50/90 dark:bg-sky-950/50 border-sky-500/60 dark:border-sky-500/60 text-sky-950 dark:text-sky-200 shadow-sm',
    activeIcon: 'bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-300/40 dark:border-sky-500/30',
    activeTitle: 'text-slate-900 dark:text-white font-bold',
    activeDesc: 'text-sky-800/90 dark:text-sky-300/80',
    inactiveIconHover: 'group-hover:text-sky-600 dark:group-hover:text-sky-400 group-hover:bg-sky-50 dark:group-hover:bg-sky-950/40'
  }
};

window.switchServiceMode = function (modeKey) {
  if (!window.SERVICE_MODES[modeKey]) return;
  window.currentServiceMode = modeKey;
  try {
    localStorage.setItem('farmiq_mode', modeKey);
  } catch (e) {}

  const mode = window.SERVICE_MODES[modeKey];

  // Update Desktop Header Text & Icons
  const activeTitle = document.getElementById('activeModeTitle');
  const activeDesc = document.getElementById('activeModeDesc');
  const activeIcon = document.getElementById('activeModeIcon');
  const activeBadge = document.getElementById('activeModeBadge');
  if (activeTitle) activeTitle.textContent = mode.title;
  if (activeDesc) activeDesc.textContent = mode.desc;
  if (activeIcon) activeIcon.className = 'fa-solid ' + mode.icon;
  if (activeBadge) activeBadge.className = 'w-6 h-6 rounded-lg flex items-center justify-center text-xs shrink-0 ' + mode.badgeBg;

  // Update Mobile Header Mode Bar
  const mobileBadge = document.getElementById('mobileActiveModeBadge');
  const mobileIcon = document.getElementById('mobileActiveModeIcon');
  const mobileTitle = document.getElementById('mobileActiveModeTitle');
  if (mobileBadge && mobileIcon && mobileTitle) {
    mobileBadge.className = `inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border shadow-xs transition-all cursor-pointer truncate ${mode.pillClass}`;
    mobileIcon.className = `fa-solid ${mode.icon} text-[10px]`;
    mobileTitle.textContent = mode.title;
  }

  // Update Input Placeholder & Tip
  const promptInput = document.getElementById('promptInput');
  const inputTipText = document.getElementById('inputTipText');
  const loadingModeBadge = document.getElementById('loadingModeBadge');
  if (promptInput) promptInput.placeholder = mode.placeholder;
  if (inputTipText) inputTipText.innerHTML = mode.tip;
  if (loadingModeBadge) loadingModeBadge.textContent = 'Mode ' + mode.title.split(' ')[0];

  // Update Sidebar Nav Button Styles
  ['consultation', 'diagnosis', 'market'].forEach((key) => {
    const btn = document.getElementById(`modeBtn-${key}`);
    if (!btn) return;
    const indicator = btn.querySelector('.mode-active-indicator');
    const iconBox = btn.querySelector('.service-icon-box');
    const titleEl = btn.querySelector('.service-title');
    const descEl = btn.querySelector('.service-desc');
    const modeConfig = window.SERVICE_MODES[key];

    if (key === modeKey) {
      btn.className = `w-full text-left p-3 rounded-xl border transition-all duration-200 flex items-start space-x-3 group relative ${modeConfig.activeBtn} cursor-pointer`;
      if (iconBox) iconBox.className = `service-icon-box w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0 group-hover:scale-105 transition-all ${modeConfig.activeIcon}`;
      if (titleEl) titleEl.className = `service-title text-xs font-display ${modeConfig.activeTitle}`;
      if (descEl) descEl.className = `service-desc text-[11px] leading-tight mt-0.5 line-clamp-2 ${modeConfig.activeDesc}`;
      if (indicator) indicator.classList.remove('hidden');
    } else {
      btn.className = 'w-full text-left p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white/80 dark:bg-slate-800/60 hover:bg-slate-100/90 dark:hover:bg-slate-800 transition-all duration-200 flex items-start space-x-3 group relative text-slate-700 dark:text-slate-300 cursor-pointer';
      if (iconBox) iconBox.className = `service-icon-box w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800 flex items-center justify-center text-base shrink-0 group-hover:scale-105 transition-all ${modeConfig.inactiveIconHover}`;
      if (titleEl) titleEl.className = 'service-title text-xs font-semibold font-display text-slate-700 dark:text-slate-200 group-hover:text-slate-900 dark:group-hover:text-white';
      if (descEl) descEl.className = 'service-desc text-[11px] text-slate-500 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 leading-tight mt-0.5 line-clamp-2';
      if (indicator) indicator.classList.add('hidden');
    }
  });

  // Toggle Conditional Attach Image Button (Only in Check Kesehatan mode)
  const attachImageWrapper = document.getElementById('attachImageWrapper');
  if (attachImageWrapper) {
    if (modeKey === 'diagnosis') {
      attachImageWrapper.classList.remove('hidden');
    } else {
      attachImageWrapper.classList.add('hidden');
      if (typeof window.clearSelectedImage === 'function') window.clearSelectedImage();
    }
  }

  // Multi-tab Chat Views per Mode
  document.querySelectorAll('.mode-messages-list').forEach((list) => list.classList.add('hidden'));
  const activeList = document.getElementById(`messagesList-${modeKey}`);
  if (activeList) activeList.classList.remove('hidden');

  // Hide all hero cards
  document.querySelectorAll('.mode-hero-card').forEach((card) => card.classList.add('hidden'));

  // Show hero card for this mode IF this mode has 0 messages
  if (!activeList || activeList.children.length === 0) {
    const activeCard = document.getElementById(mode.heroId);
    if (activeCard) activeCard.classList.remove('hidden');
  }

  window.closeSidebar();
};

window.applyPresetPrompt = function (presetText) {
  if (!presetText) return;
  const promptInput = document.getElementById('promptInput');
  if (!promptInput) return;
  promptInput.value = presetText;
  if (typeof window.adjustPromptHeight === 'function') window.adjustPromptHeight();
  promptInput.focus();
  promptInput.setSelectionRange(presetText.length, presetText.length);
  if (typeof window.scrollToBottom === 'function') window.scrollToBottom();
  if (typeof window.dismissError === 'function') window.dismissError();
};

// Sidebar Controls
window.openSidebar = function () {
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  if (sidebar) sidebar.classList.remove('-translate-x-full');
  if (sidebarOverlay) sidebarOverlay.classList.remove('hidden');
};

window.closeSidebar = function () {
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  if (sidebar) sidebar.classList.add('-translate-x-full');
  if (sidebarOverlay) sidebarOverlay.classList.add('hidden');
};

// About Modal Controls
window.openAboutModal = function () {
  const aboutModal = document.getElementById('aboutModal');
  if (aboutModal) aboutModal.classList.remove('hidden');
  window.closeSidebar();
};

window.closeAboutModal = function () {
  const aboutModal = document.getElementById('aboutModal');
  if (aboutModal) aboutModal.classList.add('hidden');
};

// Onboarding Carousel Controls
let currentWelcomeSlide = 1;
const totalWelcomeSlides = 5;

window.updateWelcomeSlideUI = function () {
  for (let i = 1; i <= totalWelcomeSlides; i++) {
    const slide = document.getElementById(`welcomeSlide-${i}`);
    if (slide) {
      if (i === currentWelcomeSlide) {
        slide.classList.remove('hidden');
      } else {
        slide.classList.add('hidden');
      }
    }
  }

  document.querySelectorAll('.welcome-dot').forEach((dot) => {
    const slideIdx = parseInt(dot.getAttribute('data-slide'), 10);
    if (slideIdx === currentWelcomeSlide) {
      dot.className = 'welcome-dot h-2.5 rounded-full transition-all duration-300 cursor-pointer w-8 bg-emerald-500 shadow-sm';
    } else {
      dot.className = 'welcome-dot h-2.5 rounded-full transition-all duration-300 cursor-pointer w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-emerald-400';
    }
  });

  const counter = document.getElementById('welcomeSlideCounter');
  if (counter) counter.textContent = `${currentWelcomeSlide} / ${totalWelcomeSlides}`;

  const prevBtn = document.getElementById('welcomePrevBtn');
  const nextBtn = document.getElementById('welcomeNextBtn');
  if (prevBtn) prevBtn.disabled = currentWelcomeSlide === 1;
  if (nextBtn) {
    if (currentWelcomeSlide === totalWelcomeSlides) {
      nextBtn.innerHTML = '<span>Mulai Chat</span><i class="fa-solid fa-paper-plane text-[10px]"></i>';
      nextBtn.onclick = () => window.closeWelcomeModal();
    } else {
      nextBtn.innerHTML = '<span>Berikutnya</span><i class="fa-solid fa-chevron-right text-[10px]"></i>';
      nextBtn.onclick = () => window.nextWelcomeSlide();
    }
  }
};

window.goToWelcomeSlide = function (slideIdx) {
  if (slideIdx >= 1 && slideIdx <= totalWelcomeSlides) {
    currentWelcomeSlide = slideIdx;
    window.updateWelcomeSlideUI();
  }
};

window.nextWelcomeSlide = function () {
  if (currentWelcomeSlide < totalWelcomeSlides) {
    currentWelcomeSlide++;
    window.updateWelcomeSlideUI();
  } else {
    window.closeWelcomeModal();
  }
};

window.prevWelcomeSlide = function () {
  if (currentWelcomeSlide > 1) {
    currentWelcomeSlide--;
    window.updateWelcomeSlideUI();
  }
};

window.openWelcomeModal = function () {
  const welcomeModal = document.getElementById('welcomeModal');
  if (welcomeModal) {
    welcomeModal.classList.remove('hidden');
    currentWelcomeSlide = 1;
    window.updateWelcomeSlideUI();
  }
  window.closeSidebar();
};

window.closeWelcomeModal = function () {
  const welcomeModal = document.getElementById('welcomeModal');
  if (welcomeModal) welcomeModal.classList.add('hidden');
  localStorage.setItem('farmiq_welcomed', 'true');
};

window.switchModeAndCloseWelcome = function (mode) {
  window.closeWelcomeModal();
  if (mode && typeof window.switchServiceMode === 'function') {
    window.switchServiceMode(mode);
  }
};
