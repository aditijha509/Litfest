// ELYSIUM • Hogwarts Litfest Standalone Script
// Monochrome Lumos Intro + Choreographed Scroll Diary Entrance + Page-Flip Ink

document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('lumos-overlay');
  const lumosBtn = document.getElementById('lumos-btn');
  const wandContainer = document.getElementById('wand-container');
  const wandActor = document.getElementById('wand-actor');
  const wandTipGlow = document.getElementById('wand-tip-glow');
  const patronusStage = document.getElementById('patronus-stage');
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

  function launchWandWhirlTrail(centerX, centerY, radiusX, radiusY, duration = 0.64) {
    if (!patronusStage || typeof window.gsap === 'undefined') return;

    const svgNS = 'http://www.w3.org/2000/svg';
    patronusStage.innerHTML = '';

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'patronus-svg');
    svg.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);

    const d = [
      `M ${centerX + radiusX} ${centerY}`,
      `A ${radiusX} ${radiusY} 0 1 1 ${centerX - radiusX} ${centerY}`,
      `A ${radiusX} ${radiusY} 0 1 1 ${centerX + radiusX} ${centerY}`,
    ].join(' ');

    const whirlPath = document.createElementNS(svgNS, 'path');
    whirlPath.setAttribute('d', d);
    whirlPath.setAttribute('class', 'wand-whirl-path');
    svg.appendChild(whirlPath);
    patronusStage.appendChild(svg);

    const gsap = window.gsap;
    const len = whirlPath.getTotalLength();
    gsap.set(whirlPath, {
      strokeDasharray: `${len * 0.38} ${len}`,
      strokeDashoffset: len * 0.38,
      opacity: 0,
    });

    gsap.timeline()
      .to(whirlPath, { opacity: 0.85, duration: 0.14, ease: 'power1.out' }, 0)
      .to(whirlPath, { strokeDashoffset: -len * 0.95, duration, ease: 'power1.inOut' }, 0)
      .to(whirlPath, { opacity: 0, duration: 0.22, ease: 'power2.out' }, duration - 0.16);

    const whirlGlitterCount = 34;
    for (let i = 0; i < whirlGlitterCount; i++) {
      const glitter = document.createElement('div');
      glitter.className = i % 3 === 0 ? 'patronus-glitter is-star' : 'patronus-glitter';
      patronusStage.appendChild(glitter);

      const pt = whirlPath.getPointAtLength((i / whirlGlitterCount) * len);
      const spreadX = (Math.random() - 0.5) * 34;
      const spreadY = (Math.random() - 0.5) * 34 + 10;
      const delay = (i / whirlGlitterCount) * (duration * 0.92);
      const startScale = Math.random() * 0.85 + 0.45;

      gsap.fromTo(
        glitter,
        {
          x: pt.x,
          y: pt.y,
          scale: startScale,
          rotation: Math.random() * 180,
          opacity: 0,
        },
        {
          x: pt.x + spreadX,
          y: pt.y + spreadY,
          scale: 0,
          rotation: '+=90',
          duration: 0.68,
          delay,
          ease: 'power2.out',
          keyframes: [
            { opacity: 0.95, duration: 0.12 },
            { opacity: 0.7, duration: 0.22 },
            { opacity: 0, duration: 0.34 },
          ],
        }
      );
    }
  }

  function launchPatronusCharm() {
    if (!patronusStage || !wandTipGlow || typeof window.gsap === 'undefined') return;

    const tipRect = wandTipGlow.getBoundingClientRect();
    const startX = tipRect.left + tipRect.width / 2;
    const startY = tipRect.top + tipRect.height / 2;
    const endX = Math.max(18, window.innerWidth * 0.045);
    const endY = Math.max(18, window.innerHeight * 0.055);

    const ctrlX = startX * 0.42 + endX * 0.58 - window.innerWidth * 0.08;
    const ctrlY = startY * 0.28 + endY * 0.72 + window.innerHeight * 0.06;

    const svgNS = 'http://www.w3.org/2000/svg';
    patronusStage.innerHTML = '';

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'patronus-svg');
    svg.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);

    const defs = document.createElementNS(svgNS, 'defs');
    const filter = document.createElementNS(svgNS, 'filter');
    filter.setAttribute('id', 'patronus-glow-filter-standalone');
    filter.setAttribute('x', '-40%');
    filter.setAttribute('y', '-40%');
    filter.setAttribute('width', '180%');
    filter.setAttribute('height', '180%');
    const blur = document.createElementNS(svgNS, 'feGaussianBlur');
    blur.setAttribute('stdDeviation', '9');
    blur.setAttribute('result', 'coloredBlur');
    filter.appendChild(blur);
    defs.appendChild(filter);
    svg.appendChild(defs);

    const pathD = `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;

    const mistPath = document.createElementNS(svgNS, 'path');
    mistPath.setAttribute('d', pathD);
    mistPath.setAttribute('class', 'patronus-mist-path');
    mistPath.setAttribute('filter', 'url(#patronus-glow-filter-standalone)');

    const corePath = document.createElementNS(svgNS, 'path');
    corePath.setAttribute('d', pathD);
    corePath.setAttribute('class', 'patronus-core-path');

    svg.appendChild(mistPath);
    svg.appendChild(corePath);
    patronusStage.appendChild(svg);

    const orb = document.createElement('div');
    orb.className = 'patronus-orb';
    patronusStage.appendChild(orb);

    const pathLen = corePath.getTotalLength();
    const gsap = window.gsap;
    gsap.set([mistPath, corePath], {
      strokeDasharray: pathLen,
      strokeDashoffset: pathLen,
      opacity: 1,
    });

    const progress = { t: 0 };
    const tl = gsap.timeline();

    tl.to([mistPath, corePath], {
      strokeDashoffset: 0,
      duration: 0.62,
      ease: 'power2.inOut',
    }, 0);

    tl.to(progress, {
      t: 1,
      duration: 0.62,
      ease: 'power2.inOut',
      onUpdate: () => {
        const pt = corePath.getPointAtLength(progress.t * pathLen);
        gsap.set(orb, {
          x: pt.x,
          y: pt.y,
          scale: 0.7 + progress.t * 1.15,
          opacity: 1,
        });
      },
    }, 0);

    const sparkCount = 48;
    for (let i = 0; i < sparkCount; i++) {
      const spark = document.createElement('div');
      spark.className = i % 4 === 0 ? 'patronus-glitter is-star' : 'patronus-spark';
      patronusStage.appendChild(spark);

      const t = i / sparkCount;
      const pt = corePath.getPointAtLength(t * pathLen);
      const jitterX = (Math.random() - 0.5) * 16;
      const jitterY = (Math.random() - 0.5) * 16;
      const driftX = (Math.random() - 0.65) * 85;
      const driftY = (Math.random() - 0.65) * 85;
      const delay = t * 0.54;

      gsap.fromTo(
        spark,
        {
          x: pt.x + jitterX,
          y: pt.y + jitterY,
          scale: Math.random() * 0.95 + 0.45,
          rotation: Math.random() * 180,
          opacity: 0,
        },
        {
          x: pt.x + jitterX + driftX,
          y: pt.y + jitterY + driftY,
          scale: 0,
          rotation: '+=120',
          duration: 0.78,
          delay,
          ease: 'power2.out',
          keyframes: [
            { opacity: 1, duration: 0.14 },
            { opacity: 0.75, duration: 0.24 },
            { opacity: 0, duration: 0.4 },
          ],
        }
      );
    }

    tl.to([mistPath, corePath], {
      opacity: 0,
      duration: 0.45,
      ease: 'power2.out',
    }, 0.52);

    tl.to(orb, {
      scale: 3.4,
      opacity: 0,
      duration: 0.45,
      ease: 'power2.out',
    }, 0.56);
  }

  function castLumos() {
    if (spellCast) return;
    spellCast = true;

    playSilverLumosSound();

    if (lumosBtn && wandActor && typeof window.gsap !== 'undefined') {
      const gsap = window.gsap;
      const btnRect = lumosBtn.getBoundingClientRect();
      const wandW = wandActor.offsetWidth || 380;
      const wandH = wandActor.offsetHeight || 380;
      const btnCenterX = btnRect.left + btnRect.width / 2;
      const btnCenterY = btnRect.top + btnRect.height / 2;
      const baseLeft = btnCenterX - wandW * 0.055;
      const baseTop = btnCenterY - wandH * 0.03;
      const radiusX = Math.min(140, Math.max(96, btnRect.width * 0.58));
      const radiusY = Math.max(56, btnRect.height * 0.95);

      const swirlState = { angle: 0, scaleR: 0 };
      const tl = gsap.timeline();

      tl.fromTo(
        wandActor,
        {
          left: window.innerWidth + 40,
          top: window.innerHeight + 40,
          rotation: 14,
          scale: 0.92,
          opacity: 0,
        },
        {
          left: baseLeft + radiusX,
          top: baseTop,
          rotation: -10,
          scale: 1.05,
          opacity: 1,
          duration: 0.42,
          ease: 'power3.out',
        }
      );

      tl.call(() => launchWandWhirlTrail(btnCenterX, btnCenterY, radiusX, radiusY, 0.64), null, 0.42);

      tl.to(
        swirlState,
        {
          angle: Math.PI * 2.15,
          duration: 0.64,
          ease: 'power1.inOut',
          keyframes: [
            { scaleR: 1, duration: 0.1 },
            { scaleR: 1, duration: 0.38 },
            { scaleR: 0, duration: 0.16 },
          ],
          onUpdate: () => {
            const offsetX = Math.cos(swirlState.angle) * radiusX * swirlState.scaleR;
            const offsetY = Math.sin(swirlState.angle) * radiusY * swirlState.scaleR;
            const wristTilt = -14 + Math.sin(swirlState.angle) * 20;
            gsap.set(wandActor, {
              left: baseLeft + offsetX,
              top: baseTop + offsetY,
              rotation: wristTilt,
            });
          },
        },
        0.42
      );

      tl.set(wandActor, { left: baseLeft, top: baseTop, rotation: -14 }, 1.08);
      tl.call(() => {
        if (wandTipGlow) wandTipGlow.classList.add('ignite');
      }, null, 1.1);

      tl.call(() => launchPatronusCharm(), null, 1.52);

      tl.call(() => {
        if (spellFlash) spellFlash.classList.add('active');
        if (spellWave) spellWave.classList.add('expand');
      }, null, 1.96);

      tl.to(
        wandActor,
        {
          opacity: 0,
          x: 45,
          y: 70,
          scale: 0.86,
          rotation: -8,
          duration: 0.5,
          ease: 'power2.out',
        },
        1.98
      );

      tl.call(() => {
        if (overlay) overlay.classList.add('spell-cast');
        document.body.classList.remove('scroll-locked');

        if (pageShell) {
          pageShell.classList.remove('initial-blur');
          pageShell.classList.add('revealed');
        }
        if (badge) badge.classList.add('animate');
        if (wandContainer) wandContainer.style.display = 'none';
        if (patronusStage) patronusStage.style.display = 'none';

        initDiaryAndStadium();
        initSnitchCursor();
      }, null, 2.42);
      return;
    }

    if (wandActor) wandActor.classList.add('wand-strike');
    setTimeout(() => { if (wandTipGlow) wandTipGlow.classList.add('ignite'); }, 420);
    setTimeout(() => { launchPatronusCharm(); }, 480);
    setTimeout(() => {
      if (spellFlash) spellFlash.classList.add('active');
      if (spellWave) spellWave.classList.add('expand');
    }, 920);
    setTimeout(() => { if (wandActor) wandActor.classList.add('wand-vanish'); }, 980);
    setTimeout(() => {
      if (overlay) overlay.classList.add('spell-cast');
      document.body.classList.remove('scroll-locked');
      if (pageShell) {
        pageShell.classList.remove('initial-blur');
        pageShell.classList.add('revealed');
      }
      if (badge) badge.classList.add('animate');
      if (wandContainer) wandContainer.style.display = 'none';
      if (patronusStage) patronusStage.style.display = 'none';
      initDiaryAndStadium();
      initSnitchCursor();
    }, 1420);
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
