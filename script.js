(function () {
  'use strict';

  const TG_URL = 'https://t.me/truecodez?text=' +
    encodeURIComponent('И я тебя люблю, милый❤️');

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.branch_btn');
    if (!btn) return;
    const next = btn.dataset.next;
    if (!next) {
      console.warn('У кнопки нет data-next:', btn);
      return;
    }
    btn.disabled = true;
    window.location.href = next;
  });

  const yesBtn = document.querySelector('.branch_btn_yes');
  if (yesBtn) {
    yesBtn.addEventListener('click', () => {
      yesBtn.disabled = true;
      window.location.href = TG_URL;
    });
  }

  const noBtn = document.querySelector('.branch_btn_no');
  if (noBtn) {
    let dodges = 0;
    const MAX_DODGES = 6;
    const messages = [
      'Точно нет?', 'Подумай ещё...', 'Не так быстро!',
      'Уверена? 🙈', 'Кнопка против!', 'Ладно, сдаюсь...'
    ];

    const pointer = { x: -9999, y: -9999 };
    let rafId = null;
    let cooldown = false;
    let reparented = false;

    function prepare() {
      if (reparented) return;
      reparented = true;
      const r = noBtn.getBoundingClientRect();
      document.body.appendChild(noBtn);
      noBtn.style.position = 'fixed';
      noBtn.style.left = '0';
      noBtn.style.top = '0';
      noBtn.style.margin = '0';
      noBtn.style.zIndex = '10000';
      noBtn.style.transformOrigin = 'top left';
      noBtn.style.whiteSpace = 'nowrap';
      noBtn.style.transform = `translate(${r.left}px, ${r.top}px)`;
    }

    function check() {
      rafId = null;
      if (cooldown) return;
      const r = noBtn.getBoundingClientRect();
      if (r.width === 0) return;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const safe = Math.max(r.width, r.height) / 2 + 50;
      if (Math.hypot(pointer.x - cx, pointer.y - cy) < safe) dodge();
    }

    function dodge() {
      if (cooldown) return;
      cooldown = true;
      dodges++;

      noBtn.textContent = messages[Math.min(dodges - 1, messages.length - 1)];
      prepare();

      const w = noBtn.offsetWidth;
      const h = noBtn.offsetHeight;
      const scale = Math.max(0.4, 1 - dodges * 0.1);
      const vw = w * scale;
      const vh = h * scale;
      const pad = 20;
      const rangeX = Math.max(0, window.innerWidth - vw - pad * 2);
      const rangeY = Math.max(0, window.innerHeight - vh - pad * 2);

      let x, y, tries = 0;
      do {
        x = pad + Math.random() * rangeX;
        y = pad + Math.random() * rangeY;
        tries++;
      } while (tries < 25 &&
               Math.hypot(x + vw / 2 - pointer.x, y + vh / 2 - pointer.y) < 220);

      noBtn.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      noBtn.style.opacity = Math.max(0.25, 1 - dodges * 0.12);

      if (dodges >= MAX_DODGES) {
        noBtn.textContent = 'Ладно, Да 😅';
        noBtn.style.position = '';
        noBtn.style.left = '';
        noBtn.style.top = '';
        noBtn.style.margin = '';
        noBtn.style.zIndex = '';
        noBtn.style.transformOrigin = '';
        noBtn.style.whiteSpace = '';
        noBtn.style.transform = '';
        noBtn.style.opacity = '';
        noBtn.classList.remove('branch_btn_no');
        noBtn.classList.add('branch_btn_yes');
        const card = document.querySelector('.card');
        if (card) card.appendChild(noBtn);
        noBtn.addEventListener('click', () => {
          window.location.href = TG_URL;
        }, { once: true });
        return;
      }

      setTimeout(() => { cooldown = false; }, 80);
    }

    document.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(check);
    }, { passive: true });

    noBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      dodge();
    }, { passive: false });
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const EMOJIS = ['❤️', '💖', '✨', '🌸', '💕', '😈', '💘', '🌷', '💫', '🎀'];
  const SPAWN_MS = 450;
  const MAX_ALIVE = 30;
  const Z_INDEX = 9999;

  const layer = document.createElement('div');
  layer.className = 'emoji-rain';
  layer.style.cssText = `
    position: fixed; inset: 0; pointer-events: none;
    overflow: hidden; z-index: ${Z_INDEX};
  `;
  document.body.appendChild(layer);

  if (!document.getElementById('emoji-rain-style')) {
    const style = document.createElement('style');
    style.id = 'emoji-rain-style';
    style.textContent = `
      .emoji-rain > span {
        position: absolute;
        top: -60px;
        will-change: transform;
        user-select: none;
        animation-name: emoji-fall;
        animation-timing-function: linear;
        animation-fill-mode: forwards;
      }
      @keyframes emoji-fall {
        to {
          transform: translateY(calc(100vh + 120px)) rotate(var(--rot, 0deg));
        }
      }
    `;
    document.head.appendChild(style);
  }

  let alive = 0;

  function spawn() {
    if (alive >= MAX_ALIVE) return;

    const el = document.createElement('span');
    el.textContent = EMOJIS[(Math.random() * EMOJIS.length) | 0];

    const size = 16 + Math.random() * 24;
    const leftVw = Math.random() * 100;
    const duration = 5 + Math.random() * 5;
    const rot = (Math.random() * 720 - 360) + 'deg';
    const drift = (Math.random() * 80 - 40);

    el.style.left = leftVw + 'vw';
    el.style.fontSize = size + 'px';
    el.style.animationDuration = duration + 's';
    el.style.marginLeft = drift + 'px';
    el.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
    el.style.setProperty('--rot', rot);

    alive++;
    el.addEventListener('animationend', () => {
      el.remove();
      alive--;
    }, { once: true });

    layer.appendChild(el);
  }

  for (let i = 0; i < 8; i++) setTimeout(spawn, i * 150);
  setInterval(spawn, SPAWN_MS);
})();