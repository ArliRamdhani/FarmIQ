/**
 * FarmIQ - Live Voice Note (Microphone MediaRecorder) Module
 */

window.selectedImageFile = null;
window.recordedAudioBlob = null;
window.recordedAudioFile = null;

let mediaRecorder = null;
let audioChunks = [];
let recordTimerInterval = null;
let recordSeconds = 0;

window.formatDuration = function (sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

window.startAudioRecording = async function () {
  if (window.isProcessing) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (typeof window.showError === 'function') {
      window.showError('Browser Anda tidak mendukung perekaman audio mikrofon.');
    }
    return;
  }

  const voiceRecordBtn = document.getElementById('voiceRecordBtn');
  const liveRecordTimer = document.getElementById('liveRecordTimer');
  const liveRecordBar = document.getElementById('liveRecordBar');
  const audioPreviewPlayer = document.getElementById('audioPreviewPlayer');
  const audioDurationText = document.getElementById('audioDurationText');
  const audioFileName = document.getElementById('audioFileName');
  const audioPreviewContainer = document.getElementById('audioPreviewContainer');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    let mimeType = 'audio/webm';
    if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
      mimeType = 'audio/webm;codecs=opus';
    } else if (MediaRecorder.isTypeSupported('audio/webm')) {
      mimeType = 'audio/webm';
    } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
      mimeType = 'audio/mp4';
    } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
      mimeType = 'audio/ogg';
    }

    mediaRecorder = new MediaRecorder(stream, { mimeType });
    audioChunks = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      if (audioChunks.length === 0) return;

      const recordedType = mediaRecorder.mimeType || 'audio/webm';
      window.recordedAudioBlob = new Blob(audioChunks, { type: recordedType });
      const ext = recordedType.includes('mp4') ? 'm4a' : recordedType.includes('ogg') ? 'ogg' : 'webm';
      window.recordedAudioFile = new File([window.recordedAudioBlob], `voice_note_${Date.now()}.${ext}`, { type: recordedType });

      const audioUrl = URL.createObjectURL(window.recordedAudioBlob);
      if (audioPreviewPlayer) audioPreviewPlayer.src = audioUrl;
      if (audioDurationText) audioDurationText.textContent = window.formatDuration(recordSeconds);
      if (audioFileName) audioFileName.textContent = `Voice Note (${window.formatDuration(recordSeconds)})`;
      if (audioPreviewContainer) audioPreviewContainer.classList.remove('hidden');
      if (typeof window.dismissError === 'function') window.dismissError();
    };

    mediaRecorder.start(250);
    recordSeconds = 0;
    if (liveRecordTimer) liveRecordTimer.textContent = '00:00 / 02:00';
    if (liveRecordBar) liveRecordBar.classList.remove('hidden');

    if (voiceRecordBtn) {
      voiceRecordBtn.className = 'w-11 h-11 rounded-xl bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center transition duration-200 shadow-md cursor-pointer shrink-0 animate-pulse';
    }

    recordTimerInterval = setInterval(() => {
      recordSeconds++;
      if (liveRecordTimer) liveRecordTimer.textContent = `${window.formatDuration(recordSeconds)} / 02:00`;
      if (recordSeconds >= 120) {
        window.stopAudioRecording();
      }
    }, 1000);

  } catch (err) {
    console.error('Microphone Access Error:', err);
    if (typeof window.showError === 'function') {
      window.showError('Gagal mengakses mikrofon. Pastikan Anda telah memberikan izin akses mikrofon pada browser.');
    }
  }
};

window.stopAudioRecording = function () {
  if (recordTimerInterval) {
    clearInterval(recordTimerInterval);
    recordTimerInterval = null;
  }
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  const liveRecordBar = document.getElementById('liveRecordBar');
  const voiceRecordBtn = document.getElementById('voiceRecordBtn');
  if (liveRecordBar) liveRecordBar.classList.add('hidden');
  if (voiceRecordBtn) {
    voiceRecordBtn.className = 'w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-600 flex items-center justify-center transition duration-200 shadow-sm cursor-pointer shrink-0';
  }
};

window.cancelAudioRecording = function () {
  if (recordTimerInterval) {
    clearInterval(recordTimerInterval);
    recordTimerInterval = null;
  }
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.onstop = () => {
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    };
    mediaRecorder.stop();
  }
  audioChunks = [];
  window.recordedAudioBlob = null;
  window.recordedAudioFile = null;

  const liveRecordBar = document.getElementById('liveRecordBar');
  const voiceRecordBtn = document.getElementById('voiceRecordBtn');
  if (liveRecordBar) liveRecordBar.classList.add('hidden');
  if (voiceRecordBtn) {
    voiceRecordBtn.className = 'w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-600 flex items-center justify-center transition duration-200 shadow-sm cursor-pointer shrink-0';
  }
};

window.clearRecordedAudio = function () {
  window.recordedAudioBlob = null;
  window.recordedAudioFile = null;
  audioChunks = [];
  const audioPreviewPlayer = document.getElementById('audioPreviewPlayer');
  const audioPreviewContainer = document.getElementById('audioPreviewContainer');
  if (audioPreviewPlayer && audioPreviewPlayer.src) {
    audioPreviewPlayer.pause();
    audioPreviewPlayer.src = '';
  }
  if (audioPreviewContainer) audioPreviewContainer.classList.add('hidden');
};
