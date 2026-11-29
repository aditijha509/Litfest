// ELYSIUM • Hogwarts Litfest Standalone Script
// Monochrome Lumos Intro + Choreographed Scroll Diary Entrance + Page-Flip Ink

document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('lumos-overlay');
  const lumosBtn = document.getElementById('lumos-btn');
  const wandContainer = document.getElementById('wand-container');
  const wandActor = document.getElementById('wand-actor');
  const wandTipGlow = document.getElementById('wand-tip-glow');
  const spellFlash = document.getElementById('spell-flash');
  const spellWave = document.getElementById('spell-wave');
  const pageShell = document.getElementById('page-shell');
  const badge = document.getElementById('elysium-badge');
  const letters = document.querySelectorAll('.elysium-title .letter');
  const bg = document.querySelector('.hero-bg-video');
  const halo = document.querySelector('.lantern-halo');

  let spellCast = false;
  let audioCtx = null;

  function playSilverLumosSound() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const freqs = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];

      freqs.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = now + idx * 0.07;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.08, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(start);
        osc.stop(start + 1.0);
      });
    } catch {
      // Audio blocked until user gesture
    }
  }

  function playPageTurnSound() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const bufferSize = Math.floor(audioCtx.sampleRate * 0.14);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.35;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.frequency.exponentialRampToValueAtTime(600, now + 0.14);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      noise.start(now);
    } catch {
      // Ignore
    }
  }

  function animateInkOnPages(idx) {
    if (typeof window.gsap === 'undefined' || idx <= 0 || idx >= 7) return;
    const activePages = document.querySelectorAll('.diary-page');
    [idx, idx + 1].forEach((pageNum) => {
      const targetPage = activePages[pageNum - 1];
      if (!targetPage) return;
      const elements = targetPage.querySelectorAll(
        '.diary-entry-header, .diary-entry-time, .diary-entry-title, .diary-entry-venue, .diary-entry-desc, .diary-preface-title, .diary-preface-quote'
      );
      if (elements.length) {
        window.gsap.fromTo(
          elements,
          { autoAlpha: 0.15, filter: 'blur(3px)', y: 6 },
          {
            autoAlpha: 1,
            filter: 'blur(0px)',
            y: 0,
            stagger: 0.06,
            duration: 0.55,
            ease: 'power2.out',
            clearProps: 'filter'
          }
        );
      }
    });
  }

  function initDiaryAndStadium() {
    const bookEl = document.getElementById('riddle-diary-book');
    const prevBtn = document.getElementById('diary-prev-btn');
    const nextBtn = document.getElementById('diary-next-btn');
    const labelEl = document.getElementById('diary-page-label');

    if (bookEl && window.St && window.St.PageFlip) {
      const pageFlip = new window.St.PageFlip(bookEl, {
        width: 366,
        height: 532,
        size: 'stretch',
        minWidth: 260,
        maxWidth: 390,
        minHeight: 380,
        maxHeight: 566,
        maxShadowOpacity: 0.75,
        showCover: true,
        flippingTime: 850,
        usePortrait: true,
        mobileScrollSupport: true
      });

      pageFlip.loadFromHTML(bookEl.children);
      const totalPages = 8;

      const updateUI = (idx) => {
        if (prevBtn) {
          prevBtn.disabled = idx <= 0;
          prevBtn.classList.toggle('is-disabled', idx <= 0);
        }
        if (nextBtn) {
          nextBtn.disabled = idx >= totalPages - 1;
          nextBtn.classList.toggle('is-disabled', idx >= totalPages - 1);
        }
        if (labelEl) {
          if (idx === 0) labelEl.textContent = 'Front Cover • Click or → to Open';
          else if (idx >= totalPages - 1) labelEl.textContent = 'Back Cover • Mischief Managed';
          else labelEl.textContent = `Pages ${idx} – ${Math.min(idx + 1, totalPages - 2)} of ${totalPages - 2}`;
        }
      };

      pageFlip.on('flip', (e) => {
        updateUI(e.data);
        playPageTurnSound();
        animateInkOnPages(e.data);
      });

      if (prevBtn) prevBtn.addEventListener('click', () => pageFlip.flipPrev());
      if (nextBtn) nextBtn.addEventListener('click', () => pageFlip.flipNext());
    }

    if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
      const gsap = window.gsap;
      const ScrollTrigger = window.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to('.elysium-content', {
          y: -90,
          scale: 0.92,
          autoAlpha: 0.15,
          filter: 'blur(6px)',
          ease: 'none',
          scrollTrigger: {
            trigger: '.elysium-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1
          }
        });

        gsap.fromTo(
          '.quidditch-bg-img',
          { scale: 1 },
          {
            scale: 1.14,
            ease: 'none',
            scrollTrigger: {
              trigger: '.quidditch-section',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2
            }
          }
        );

        const headerTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.quidditch-section',
            start: 'top 92%',
            end: 'top 18%',
            scrub: 1
          }
        });

        headerTl
          .fromTo(
            '.section-kicker',
            { autoAlpha: 0, y: 40, letterSpacing: '0.6em', filter: 'blur(8px)' },
            { autoAlpha: 1, y: 0, letterSpacing: '0.35em', filter: 'blur(0px)', duration: 0.5, ease: 'power2.out' },
            0
          )
          .fromTo(
            '.section-heading',
            { autoAlpha: 0, y: 60, scale: 0.88, filter: 'blur(12px)' },
            { autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.65, ease: 'power3.out' },
            0.15
          )
          .fromTo(
            '.section-desc',
            { autoAlpha: 0, y: 40, filter: 'blur(8px)' },
            { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power2.out' },
            0.3
          );

        const diaryTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.quidditch-section',
            start: 'top 98%',
            end: 'top 4%',
            scrub: 1.8
          }
        });

        diaryTl
          .fromTo(
            '.diary-flip-wrapper',
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.18, ease: 'power1.out' },
            0
          )
          .fromTo(
            '.diary-flip-wrapper',
            {
              x: '-35vw',
              y: '-34vh',
              rotation: -24,
              scale: 0.2,
              filter: 'blur(4px)'
            },
            {
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              filter: 'blur(0px)',
              duration: 1,
              ease: 'power2.inOut'
            },
            0
          )
          .fromTo(
            '.left-slot',
            { x: -35, scale: 0.6, autoAlpha: 0 },
            { x: 0, scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(1.6)' },
            0.72
          )
          .fromTo(
            '.right-slot',
            { x: 35, scale: 0.6, autoAlpha: 0 },
            { x: 0, scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(1.6)' },
            0.72
          )
          .fromTo(
            '.diary-pagination-bar',
            { y: 20, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.28, ease: 'power2.out' },
            0.78
          );
      });

      ScrollTrigger.refresh();
    }
  }

  function initSnitchCursor() {
    if (typeof window.gsap === 'undefined') return;
    const snitchEl = document.getElementById('snitch-cursor');
    if (!snitchEl) return;

    const isPointerFine = window.matchMedia('(pointer: fine)').matches;
    const leftWing = snitchEl.querySelector('.snitch-wing-left');
    const rightWing = snitchEl.querySelector('.snitch-wing-right');

    if (isPointerFine) {
      document.body.classList.add('snitch-cursor-active');
    } else {
      snitchEl.classList.add('snitch-mobile');
    }
    snitchEl.style.display = 'block';

    const gsap = window.gsap;
    gsap.to(leftWing, { rotation: -28, scaleY: 0.34, duration: 0.085, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to(rightWing, { rotation: 28, scaleY: 0.34, duration: 0.085, repeat: -1, yoyo: true, ease: 'sine.inOut' });

    const pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
    const target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
    let time = 0;
    let lastTapTime = 0;

    gsap.fromTo(
      snitchEl,
      { autoAlpha: 0, scale: 0.3, x: window.innerWidth * 0.85, y: 80 },
      { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(1.4)' }
    );

    if (isPointerFine) {
      window.addEventListener('mousemove', (e) => {
        target.x = e.clientX;
        target.y = e.clientY;
      });
      window.addEventListener('mousedown', () => {
        gsap.to(snitchEl, { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1 });
      });

      gsap.ticker.add(() => {
        time += 0.08;
        const dx = target.x - pos.x;
        const dy = target.y - pos.y;
        pos.x += dx * 0.18;
        pos.y += dy * 0.18;
        const hoverY = Math.sin(time) * 3.5;
        const bankAngle = Math.max(-24, Math.min(24, dx * 0.38));
        gsap.set(snitchEl, { x: pos.x, y: pos.y + hoverY, rotation: bankAngle });
      });
    } else {
      const handleTouch = (e) => {
        const touch = (e.touches && e.touches[0]) || e;
        if (touch && typeof touch.clientX === 'number') {
          target.x = touch.clientX;
          target.y = touch.clientY - 24;
          lastTapTime = Date.now();
          gsap.fromTo(snitchEl, { scale: 1.25 }, { scale: 1, duration: 0.35, ease: 'back.out(1.7)' });
        }
      };

      window.addEventListener('touchstart', handleTouch, { passive: true });
      window.addEventListener('pointerdown', handleTouch, { passive: true });

      gsap.ticker.add(() => {
        time += 0.032;
        if (Date.now() - lastTapTime > 2200) {
          const w = window.innerWidth;
          const h = window.innerHeight;
          target.x = w * 0.5 + Math.sin(time) * (w * 0.34);
          target.y = h * 0.28 + Math.sin(time * 2) * (h * 0.12);
        }
        const dx = target.x - pos.x;
        const dy = target.y - pos.y;
        pos.x += dx * 0.075;
        pos.y += dy * 0.075;
        const hoverY = Math.sin(time * 3) * 4;
        const bankAngle = Math.max(-26, Math.min(26, dx * 0.32));
        gsap.set(snitchEl, { x: pos.x, y: pos.y + hoverY, rotation: bankAngle });
      });
    }
  }

  function castLumos() {
    if (spellCast) return;
    spellCast = true;

    playSilverLumosSound();

    if (wandActor) wandActor.classList.add('wand-strike');

    setTimeout(() => {
      if (wandTipGlow) wandTipGlow.classList.add('ignite');
      if (spellFlash) spellFlash.classList.add('active');
      if (spellWave) spellWave.classList.add('expand');
    }, 450);

    setTimeout(() => {
      if (wandActor) wandActor.classList.add('wand-vanish');
    }, 850);

    setTimeout(() => {
      if (overlay) overlay.classList.add('spell-cast');
      document.body.classList.remove('scroll-locked');

      if (pageShell) {
        pageShell.classList.remove('initial-blur');
        pageShell.classList.add('revealed');
      }
      if (badge) badge.classList.add('animate');
      if (wandContainer) wandContainer.style.display = 'none';

      initDiaryAndStadium();
      initSnitchCursor();
    }, 1150);
  }

  if (lumosBtn) {
    lumosBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      castLumos();
    });
  }
  if (overlay) overlay.addEventListener('click', castLumos);

  window.addEventListener('mousemove', (e) => {
    if (!spellCast) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;

    if (bg) {
      bg.style.transform = `translate(${x * 0.4}px, ${y * 0.4}px) scale(1.1)`;
    }
    if (halo) {
      halo.style.transform = `translateX(calc(-50% + ${x * 0.8}px)) translateY(${y * 0.4}px)`;
    }
  });

  letters.forEach((letter) => {
    letter.addEventListener('mouseenter', () => {
      letter.style.transform = 'translateY(-10px) scale(1.15)';
      letter.style.filter = 'brightness(1.5) drop-shadow(0 0 20px #ffffff)';
      letter.style.transition = 'transform 0.2s ease, filter 0.2s ease';
    });

    letter.addEventListener('mouseleave', () => {
      letter.style.transform = 'translateY(0) scale(1)';
      letter.style.filter = 'none';
      letter.style.transition = 'transform 0.5s ease, filter 0.5s ease';
    });
  });
});
