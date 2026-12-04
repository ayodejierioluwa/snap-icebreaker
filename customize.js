'use strict';

(() => {
  const ALLOWED_THEMES = new Set(['blush', 'lavender', 'peach']);
  const DEFAULT_TO_NAME = 'Lade';
  const DEFAULT_SNAP_HANDLE = 'ares.con';

  function sanitizeName(raw) {
    if (typeof raw !== 'string') return '';
    return raw
      .replace(/[^\p{L}\p{N}\s'-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 24);
  }

  function sanitizeNote(raw) {
    if (typeof raw !== 'string') return '';
    return raw
      .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);
  }

  function sanitizeTheme(raw) {
    if (typeof raw !== 'string') return 'blush';
    const normalized = raw.trim().toLowerCase();
    return ALLOWED_THEMES.has(normalized) ? normalized : 'blush';
  }

  function sanitizeSnapHandle(raw) {
    if (typeof raw !== 'string') return '';
    const cleaned = raw.trim().replace(/^@/, '');
    return /^[a-zA-Z0-9._-]{3,15}$/.test(cleaned) ? cleaned : '';
  }

  function copyTextSafely(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise((resolve, reject) => {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      document.body.appendChild(helper);
      try {
        helper.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(helper);
        if (ok) resolve();
        else reject(new Error('copy_failed'));
      } catch (err) {
        document.body.removeChild(helper);
        reject(err);
      }
    });
  }

  function init() {
    const form = document.getElementById('customizer-form');
    const inputTo = document.getElementById('input-to');
    const inputFrom = document.getElementById('input-from');
    const inputSnap = document.getElementById('input-snap');
    const inputNote = document.getElementById('input-note');
    const themeChips = Array.from(document.querySelectorAll('.theme-chip'));
    const shareUrlInput = document.getElementById('share-url');
    const copyUrlBtn = document.getElementById('copy-url-btn');
    const previewLink = document.getElementById('preview-link');
    const copyStatus = document.getElementById('copy-status');

    let selectedTheme = 'blush';

    function updateGeneratedUrl() {
      const targetUrl = new URL('./index.html', window.location.href);
      targetUrl.search = '';

      const toVal = sanitizeName(inputTo.value);
      const fromVal = sanitizeName(inputFrom.value);
      const snapVal = sanitizeSnapHandle(inputSnap.value);
      const noteVal = sanitizeNote(inputNote.value);
      const themeVal = sanitizeTheme(selectedTheme);

      if (toVal && toVal !== DEFAULT_TO_NAME) targetUrl.searchParams.set('to', toVal);
      if (fromVal) targetUrl.searchParams.set('from', fromVal);
      if (snapVal && snapVal !== DEFAULT_SNAP_HANDLE) targetUrl.searchParams.set('snap', snapVal);
      if (noteVal) targetUrl.searchParams.set('note', noteVal);
      if (themeVal !== 'blush') targetUrl.searchParams.set('theme', themeVal);

      const finalUrl = targetUrl.toString();
      shareUrlInput.value = finalUrl;
      previewLink.href = finalUrl;
      copyStatus.textContent = '';
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
    });

    [inputTo, inputFrom, inputSnap, inputNote].forEach((field) => {
      field.addEventListener('input', updateGeneratedUrl);
    });

    themeChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedTheme = sanitizeTheme(chip.dataset.themeChoice);
        document.documentElement.dataset.theme = selectedTheme;
        themeChips.forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
        updateGeneratedUrl();
      });
    });

    copyUrlBtn.addEventListener('click', () => {
      const urlToCopy = shareUrlInput.value;
      copyTextSafely(urlToCopy)
        .then(() => {
          copyStatus.textContent = 'Link copied! Ready to send on Snap 👻';
        })
        .catch(() => {
          shareUrlInput.select();
          copyStatus.textContent = 'Select and copy the link above.';
        });
    });

    updateGeneratedUrl();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

