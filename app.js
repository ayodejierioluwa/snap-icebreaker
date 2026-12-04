'use strict';

(() => {
  const ALLOWED_THEMES = new Set(['blush', 'lavender', 'peach']);

  const VIBE_OPTIONS = {
    voicenote: {
      label: 'Texting or voice notes?',
      prompt: 'Be honest: are you sending 3-minute voice notes or strictly texting?',
      replyPrefix: 'Okay the little website actually worked 😂 Honestly I am team '
    },
    laugh: {
      label: 'Last thing you laughed at',
      prompt: 'No overthinking — what is the last random thing that actually made you laugh out loud?',
      replyPrefix: 'Okay that was cute 😂 The last thing that made me laugh was: '
    },
    music: {
      label: 'Song on repeat?',
      prompt: 'Put me onto something good — what song has been on repeat for you lately?',
      replyPrefix: 'Okay that was cute ✨ A song I have had on repeat lately is: '
    },
    owl: {
      label: 'Night owl or early bird?',
      prompt: 'Be honest: are you up at 2am scrolling or actually awake at 7am on purpose?',
      replyPrefix: 'Alright the icebreaker worked 🌙 Honest answer — I am definitely a '
    },
    hottake: {
      label: 'Drop a hot take',
      prompt: 'Give me a mildly controversial opinion you will defend with your whole chest.',
      replyPrefix: 'Okay ice broken 🔥 My hot take is: '
    },
    surprise: {
      label: 'Surprise me',
      prompt: '',
      replyPrefix: 'Okay you broke the ice 🧊 My answer to that prompt: '
    }
  };

  const SURPRISE_PROMPTS = [
    "What's a movie or show everyone hyped up that you secretly thought was mid?",
    'Be honest — how many unread texts are sitting on your phone right now?',
    "What's your most chaotic late-night food combo that actually hits?",
    'If you had to delete every app on your phone except 3, which ones survive?',
    "What's a tiny pet peeve that annoys you way more than it should?",
    'Quick: window seat or aisle seat, and why?',
    "What's the funniest impulse buy you've made that you have zero regrets about?",
    "Are you the friend who's always 10 minutes early or 'on my way' while still in bed?",
    "What's a random skill you're weirdly good at for no reason?",
    'If we had a spontaneous free weekend with no budget limit, where are we going?',
    "What's your comfort rewatch when you can't decide what to put on?",
    'Real talk: do you double-text without shame or pretend to be mysterious?',
    "What's one song that immediately puts you in a good mood no matter what?",
    'Cats, dogs, or are you strictly team chaos?',
    "What's a green flag you notice in someone way faster than most people?",
    'Rate how bold sending a whole website as a first message is (1–10).'
  ];

  function shuffleIndices(length) {
    const order = Array.from({ length }, (_, idx) => idx);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    return order;
  }

  const NO_RESPONSES = [
    {
      bubble: 'Wait really? Even with the tiny blushing heart inside the ice cube? 🥺',
      btnText: 'Still no? 👀'
    },
    {
      bubble: 'Okay tough crowd 😂 Adding +50% extra sparkles just for you…',
      btnText: 'One more try ✨'
    },
    {
      bubble: 'Look, I already built a whole website to say hi — surely that earns a pass? 💛',
      btnText: 'Alright fine, it worked 💛'
    }
  ];

  const DEFAULT_NOTE =
    'I added you on Snap and figured a basic "hey" was way too boring. So here\'s a tiny website instead.';
  const DEFAULT_TO_NAME = 'Lade';
  const DEFAULT_SNAP_HANDLE = 'ares.con';

  function sanitizeName(raw) {
    if (typeof raw !== 'string') return '';
    const cleaned = raw
      .replace(/[^\p{L}\p{N}\s'-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned.slice(0, 24);
  }

  function sanitizeNote(raw) {
    if (typeof raw !== 'string') return '';
    const cleaned = raw
      .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned.slice(0, 140);
  }

  function sanitizeTheme(raw) {
    if (typeof raw !== 'string') return 'blush';
    const normalized = raw.trim().toLowerCase();
    return ALLOWED_THEMES.has(normalized) ? normalized : 'blush';
  }

  function sanitizeAnswer(raw) {
    if (typeof raw !== 'string') return '';
    const cleaned = raw
      .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned.slice(0, 180);
  }

  function sanitizeSnapHandle(raw) {
    if (typeof raw !== 'string') return '';
    const cleaned = raw.trim().replace(/^@/, '');
    return /^[a-zA-Z0-9._-]{3,15}$/.test(cleaned) ? cleaned : '';
  }

  function createFxEngine(canvas) {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas ? canvas.getContext('2d') : null;
    const particles = [];
    let rafId = 0;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function step() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rotation += p.spin;
        p.life -= 1;

        const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.72, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.72, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
        }
        ctx.restore();

        if (p.life <= 0 || p.y > window.innerHeight + 30) {
          particles.splice(i, 1);
        }
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = 0;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    function ensureRunning() {
      if (!rafId && particles.length > 0) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    function burstIce(x, y, count) {
      if (prefersReduced || !ctx) return;
      const colors = ['#ffffff', '#d7f1ff', '#a8dcff', '#ffd6e8'];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = 2.2 + Math.random() * 4.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          gravity: 0.16,
          size: 4 + Math.random() * 6,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.2,
          life: 34 + Math.floor(Math.random() * 18),
          maxLife: 52,
          color: colors[i % colors.length],
          shape: 'diamond'
        });
      }
      ensureRunning();
    }

    function burstConfetti() {
      if (prefersReduced || !ctx) return;
      const colors = ['#ff7eb6', '#ffd166', '#9bf6ff', '#bdb2ff', '#ffadad'];
      const originX = window.innerWidth / 2;
      const originY = window.innerHeight * 0.35;
      for (let i = 0; i < 48; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
        const speed = 3 + Math.random() * 6.5;
        particles.push({
          x: originX + (Math.random() - 0.5) * 50,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.14,
          size: 6 + Math.random() * 6,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.25,
          life: 62 + Math.floor(Math.random() * 28),
          maxLife: 90,
          color: colors[i % colors.length],
          shape: i % 3 === 0 ? 'diamond' : 'confetti'
        });
      }
      ensureRunning();
    }

    resize();
    window.addEventListener('resize', resize);

    return { burstIce, burstConfetti };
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
      helper.className = 'is-hidden';
      document.body.appendChild(helper);
      try {
        helper.className = '';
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
    const params = new URLSearchParams(window.location.search);
    const toName = sanitizeName(params.get('to')) || DEFAULT_TO_NAME;
    const fromName = sanitizeName(params.get('from'));
    const snapHandle = sanitizeSnapHandle(params.get('snap')) || DEFAULT_SNAP_HANDLE;
    const customNote = sanitizeNote(params.get('note'));
    const theme = sanitizeTheme(params.get('theme'));

    document.documentElement.dataset.theme = theme;

    const fx = createFxEngine(document.getElementById('fx-canvas'));

    const stageIce = document.getElementById('stage-ice');
    const stageNote = document.getElementById('stage-note');
    const stageVerdict = document.getElementById('stage-verdict');
    const stageReceipt = document.getElementById('stage-receipt');

    const deliveryPill = document.getElementById('delivery-pill');
    const iceBtn = document.getElementById('ice-btn');
    const tapHint = document.getElementById('tap-hint');

    const noteHeading = document.getElementById('note-heading');
    const introNote = document.getElementById('intro-note');
    const noteSignature = document.getElementById('note-signature');
    const vibeCards = Array.from(document.querySelectorAll('.vibe-card'));
    const vibePromptBox = document.getElementById('vibe-prompt-box');
    const vibePromptTag = document.getElementById('vibe-prompt-tag');
    const vibePromptText = document.getElementById('vibe-prompt-text');
    const vibeAnswerInput = document.getElementById('vibe-answer-input');
    const toVerdictBtn = document.getElementById('to-verdict-btn');
    const skipVibeBtn = document.getElementById('skip-vibe-btn');

    const backToNoteBtn = document.getElementById('back-to-note-btn');
    const verdictBubble = document.getElementById('verdict-bubble');
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');

    const receiptDate = document.getElementById('receipt-date');
    const receiptVibe = document.getElementById('receipt-vibe');
    const receiptPrompt = document.getElementById('receipt-prompt');
    const receiptAnswerRow = document.getElementById('receipt-answer-row');
    const receiptAnswer = document.getElementById('receipt-answer');
    const receiptVerdict = document.getElementById('receipt-verdict');
    const receiptFromRow = document.getElementById('receipt-from-row');
    const receiptFrom = document.getElementById('receipt-from');
    const copyReplyBtn = document.getElementById('copy-reply-btn');
    const openSnapLink = document.getElementById('open-snap-link');
    const toastMsg = document.getElementById('toast-msg');
    const replayBtn = document.getElementById('replay-btn');

    if (toName) {
      deliveryPill.textContent = `for ${toName} ✨`;
      noteHeading.textContent = `Hey ${toName}, ice officially broken.`;
      document.title = `for ${toName} ✨`;
    }
    if (customNote) {
      introNote.textContent = customNote;
    } else {
      introNote.textContent = DEFAULT_NOTE;
    }
    if (fromName) {
      noteSignature.textContent = `— ${fromName}`;
      noteSignature.classList.remove('is-hidden');
      receiptFrom.textContent = fromName;
      receiptFromRow.classList.remove('is-hidden');
    }
    if (snapHandle) {
      openSnapLink.href = `https://www.snapchat.com/add/${encodeURIComponent(snapHandle)}`;
      openSnapLink.classList.remove('is-hidden');
    }

    const state = {
      taps: 0,
      isTransitioning: false,
      selectedVibeKey: '',
      selectedPrompt: '',
      answer: '',
      surpriseOrder: shuffleIndices(SURPRISE_PROMPTS.length),
      surpriseCursor: 0,
      noCount: 0,
      verdictLabel: 'Approved ✨'
    };

    function showStage(target) {
      [stageIce, stageNote, stageVerdict, stageReceipt].forEach((el) => {
        if (el === target) {
          el.classList.remove('is-hidden');
        } else {
          el.classList.add('is-hidden');
        }
      });
    }

    function getIceCenter() {
      const rect = iceBtn.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    }

    iceBtn.addEventListener('click', () => {
      if (state.isTransitioning) return;

      state.taps += 1;
      const center = getIceCenter();

      iceBtn.classList.remove('is-shaking');
      void iceBtn.offsetWidth;
      iceBtn.classList.add('is-shaking');

      if (state.taps === 1) {
        iceBtn.classList.add('crack-1');
        tapHint.textContent = '1 / 3 · keep tapping…';
        fx.burstIce(center.x, center.y, 10);
      } else if (state.taps === 2) {
        iceBtn.classList.add('crack-2');
        tapHint.textContent = '2 / 3 · one more tap!';
        fx.burstIce(center.x, center.y, 16);
      } else {
        state.isTransitioning = true;
        iceBtn.classList.add('crack-2', 'is-shattering');
        tapHint.textContent = '3 / 3 · cracked!';
        fx.burstIce(center.x, center.y, 28);
        window.setTimeout(() => {
          state.isTransitioning = false;
          showStage(stageNote);
        }, 380);
      }
    });

    vibeCards.forEach((card) => {
      card.addEventListener('click', () => {
        const vibeKey = card.dataset.vibe || 'voicenote';
        if (!Object.prototype.hasOwnProperty.call(VIBE_OPTIONS, vibeKey)) return;

        vibeCards.forEach((c) => c.classList.remove('is-selected'));
        card.classList.add('is-selected');
        state.selectedVibeKey = vibeKey;

        if (vibeKey === 'surprise') {
          if (state.surpriseCursor >= state.surpriseOrder.length) {
            state.surpriseOrder = shuffleIndices(SURPRISE_PROMPTS.length);
            state.surpriseCursor = 0;
          }
          const promptIdx = state.surpriseOrder[state.surpriseCursor];
          const pos = state.surpriseCursor + 1;
          state.surpriseCursor += 1;
          state.selectedPrompt = SURPRISE_PROMPTS[promptIdx];
          vibePromptTag.textContent = `SURPRISE ${pos} / ${SURPRISE_PROMPTS.length} · tap again to shuffle`;
        } else {
          state.selectedPrompt = VIBE_OPTIONS[vibeKey].prompt;
          vibePromptTag.textContent = 'YOUR PROMPT';
        }

        vibePromptText.textContent = state.selectedPrompt;
        vibePromptBox.classList.remove('is-hidden');
        toVerdictBtn.disabled = false;
      });
    });

    toVerdictBtn.addEventListener('click', () => {
      showStage(stageVerdict);
    });

    skipVibeBtn.addEventListener('click', () => {
      if (!state.selectedVibeKey) {
        state.selectedVibeKey = 'surprise';
        state.selectedPrompt = 'Just saying hi on Snap 👻';
      }
      showStage(stageVerdict);
    });

    backToNoteBtn.addEventListener('click', () => {
      showStage(stageNote);
    });

    function openReceipt(verdictText) {
      state.verdictLabel = verdictText;
      state.answer = sanitizeAnswer(vibeAnswerInput.value);

      const now = new Date();
      receiptDate.textContent = now.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
      });

      const chosenOption = VIBE_OPTIONS[state.selectedVibeKey];
      receiptVibe.textContent = chosenOption ? chosenOption.label : 'Wildcard';
      receiptPrompt.textContent = state.selectedPrompt || 'Just saying hi on Snap 👻';
      if (state.answer) {
        receiptAnswer.textContent = state.answer;
        receiptAnswerRow.classList.remove('is-hidden');
      } else {
        receiptAnswer.textContent = '';
        receiptAnswerRow.classList.add('is-hidden');
      }
      receiptVerdict.textContent = state.verdictLabel;
      toastMsg.textContent = '';

      showStage(stageReceipt);
      fx.burstConfetti();
    }

    btnYes.addEventListener('click', () => {
      openReceipt('Okay, that was cute ✨');
    });

    btnNo.addEventListener('click', () => {
      if (state.noCount >= NO_RESPONSES.length) {
        openReceipt('Alright fine, it worked 💛');
        return;
      }

      const stepInfo = NO_RESPONSES[state.noCount];
      verdictBubble.textContent = stepInfo.bubble;
      verdictBubble.classList.remove('is-hidden');
      btnNo.textContent = stepInfo.btnText;

      if (state.noCount === 1) {
        const rect = btnNo.getBoundingClientRect();
        fx.burstIce(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
      }

      state.noCount += 1;
    });

    copyReplyBtn.addEventListener('click', () => {
      const option = VIBE_OPTIONS[state.selectedVibeKey];
      const baseReply = option
        ? option.replyPrefix
        : 'Okay the little icebreaker site worked 🧊 ';
      let fullReply;
      if (state.selectedVibeKey === 'surprise' && state.selectedPrompt) {
        fullReply = state.answer
          ? `${baseReply}("${state.selectedPrompt}") → ${state.answer}`
          : `${baseReply}("${state.selectedPrompt}") → `;
      } else {
        fullReply = state.answer ? `${baseReply}${state.answer}` : baseReply;
      }

      copyTextSafely(fullReply)
        .then(() => {
          toastMsg.textContent = 'Copied! Paste it back on Snap 👻';
        })
        .catch(() => {
          toastMsg.textContent = 'Screenshot the receipt above and send it on Snap 📸';
        });
    });

    replayBtn.addEventListener('click', () => {
      state.taps = 0;
      state.isTransitioning = false;
      state.selectedVibeKey = '';
      state.selectedPrompt = '';
      state.answer = '';
      state.surpriseOrder = shuffleIndices(SURPRISE_PROMPTS.length);
      state.surpriseCursor = 0;
      state.noCount = 0;

      iceBtn.classList.remove('crack-1', 'crack-2', 'is-shaking', 'is-shattering');
      tapHint.textContent = 'Tap the ice to crack it · 0 / 3';

      vibeCards.forEach((c) => c.classList.remove('is-selected'));
      vibePromptBox.classList.add('is-hidden');
      vibePromptTag.textContent = 'YOUR PROMPT';
      vibePromptText.textContent = '';
      vibeAnswerInput.value = '';
      receiptAnswer.textContent = '';
      receiptAnswerRow.classList.add('is-hidden');
      toVerdictBtn.disabled = true;

      verdictBubble.classList.add('is-hidden');
      verdictBubble.textContent = '';
      btnNo.textContent = 'Try harder 🙈';
      toastMsg.textContent = '';

      showStage(stageIce);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();

