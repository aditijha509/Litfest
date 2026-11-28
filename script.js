// ELYSIUM • Hogwarts Litfest Client Script (Monochrome Theme)

document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('lumos-overlay');
  const lumosBtn = document.getElementById('lumos-btn');
  const wandContainer = document.getElementById('wand-container');
  const wandActor = document.getElementById('wand-actor');
  const wandTipGlow = document.getElementById('wand-tip-glow');
  const spellFlash = document.getElementById('spell-flash');
  const spellWave = document.getElementById('spell-wave');
  const container = document.getElementById('elysium-container');
  const badge = document.getElementById('elysium-badge');
  const letters = document.querySelectorAll('.elysium-title .letter');
  const bg = document.querySelector('.castle-bg');
  const halo = document.querySelector('.lantern-halo');

  let spellCast = false;
  let audioCtx = null;

  // Synthesize crystal silver Lumos harmonics
  function playSilverLumosSound() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const freqs = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0]; // D5, F#5, A5, D6, F#6, A6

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
    } catch (e) {
      console.warn('Audio not allowed yet:', e);
    }
  }

  // Cast Silver Lumos with Elder Wand animation
  function castLumos() {
    if (spellCast) return;
    spellCast = true;

    playSilverLumosSound();

    // 1. Elder Wand sweeps into view
    if (wandActor) wandActor.classList.add('wand-strike');

    // 2. Wand tip ignites with blinding monochrome silver light
    setTimeout(() => {
      if (wandTipGlow) wandTipGlow.classList.add('ignite');
      if (spellFlash) spellFlash.classList.add('active');
      if (spellWave) spellWave.classList.add('expand');
    }, 450);

    // 3. Wand vanishes as spell casts and flash peaks
    setTimeout(() => {
      if (wandActor) wandActor.classList.add('wand-vanish');
    }, 850);

    // 4. Darkness lifts away, revealing Hogwarts and Elysium
    setTimeout(() => {
      if (overlay) overlay.classList.add('spell-cast');
      if (container) {
        container.classList.remove('initial-blur');
        container.classList.add('revealed');
      }
      if (badge) badge.classList.add('animate');

      // Cleanly remove wand container once landing page is reached
      if (wandContainer) wandContainer.style.display = 'none';
    }, 1150);
  }

  if (lumosBtn) lumosBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    castLumos();
  });
  if (overlay) overlay.addEventListener('click', castLumos);

  // Subtle interactive mouse parallax once revealed
  window.addEventListener('mousemove', (e) => {
    if (!spellCast) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;

    if (bg) {
      bg.style.transform = `translate(${x * 0.5}px, ${y * 0.5}px) scale(1.03)`;
    }
    if (halo) {
      halo.style.transform = `translateX(calc(-50% + ${x * 0.8}px)) translateY(${y * 0.4}px)`;
    }
  });

  // Interactive spark ripple on Elysium letters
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

  console.log('⚡ Monochrome Lumos spell gate ready. Elder Wand will cast and vanish upon entry.');
});
