/**
 * FarmIQ - Local Chat Persistence & Multi-Turn History Module
 */

window.chatHistories = {
  consultation: [],
  diagnosis: [],
  market: []
};

window.saveChatHistories = function () {
  try {
    localStorage.setItem('farmiq_chat_histories', JSON.stringify(window.chatHistories));
  } catch (e) {
    console.warn('Failed to save chatHistories to localStorage:', e);
  }
};

window.saveRenderedMessage = function (modeKey, msgObj) {
  try {
    let stored = localStorage.getItem('farmiq_rendered_messages');
    let parsed = stored ? JSON.parse(stored) : { consultation: [], diagnosis: [], market: [] };
    if (!parsed[modeKey]) parsed[modeKey] = [];
    parsed[modeKey].push(msgObj);
    if (parsed[modeKey].length > 30) {
      parsed[modeKey] = parsed[modeKey].slice(-30);
    }
    localStorage.setItem('farmiq_rendered_messages', JSON.stringify(parsed));
  } catch (e) {
    console.warn('Failed to save rendered message to localStorage:', e);
  }
};

window.loadPersistedChatData = function () {
  try {
    const savedHistories = localStorage.getItem('farmiq_chat_histories');
    if (savedHistories) {
      const parsed = JSON.parse(savedHistories);
      if (parsed && typeof parsed === 'object') {
        window.chatHistories = {
          consultation: Array.isArray(parsed.consultation) ? parsed.consultation : [],
          diagnosis: Array.isArray(parsed.diagnosis) ? parsed.diagnosis : [],
          market: Array.isArray(parsed.market) ? parsed.market : []
        };
      }
    }

    const savedRendered = localStorage.getItem('farmiq_rendered_messages');
    if (savedRendered) {
      const parsed = JSON.parse(savedRendered);
      if (parsed && typeof parsed === 'object') {
        ['consultation', 'diagnosis', 'market'].forEach((modeKey) => {
          const msgs = parsed[modeKey];
          if (Array.isArray(msgs) && msgs.length > 0) {
            msgs.forEach((m) => {
              if (m.type === 'user') {
                window.renderUserMessage(m.text, m.imageSrc, m.hasAudio, null, modeKey, m.time);
              } else if (m.type === 'ai') {
                window.renderAiMessage(m.rawMarkdown, m.hasImage, m.hasAudio, m.modelName, modeKey, m.time);
              }
            });
          }
        });
      }
    }
  } catch (err) {
    console.warn('Failed to load persisted chat messages from localStorage:', err);
  }
};
