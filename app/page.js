'use client';

import { useState, useRef } from 'react';

export default function Home() {
  const [spellCast, setSpellCast] = useState(false);
  const [wandActive, setWandActive] = useState(false);
  const [wandVanished, setWandVanished] = useState(false);
  const [ignited, setIgnited] = useState(false);
  const [flashed, setFlashed] = useState(false);
  const audioCtxRef = useRef(null);

  const letters = ['E', 'L', 'Y', 'S', 'I', 'U', 'M'];

  // Play crystal silver Lumos chime using Web Audio API
  const playSilverLumosSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const freqs = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0]; // D5, F#5, A5, D6, F#6, A6

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.07;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.08, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + 1.0);
      });
    } catch (e) {
      console.warn('Audio not allowed yet:', e);
    }
  };

  const castLumos = () => {
    if (spellCast) return;

    playSilverLumosSound();

    // 1. Elder Wand sweeps into view
    setWandActive(true);

    // 2. Wand tip ignites with blinding monochrome silver light
    setTimeout(() => {
      setIgnited(true);
      setFlashed(true);
    }, 450);

    // 3. Wand vanishes as spell casts and flash peaks
    setTimeout(() => {
      setWandVanished(true);
    }, 850);

    // 4. Darkness lifts away completely, revealing the landing page
    setTimeout(() => {
      setSpellCast(true);
    }, 1150);
  };

  return (
    <>
      {/* =========================================================
          Monochrome Lumos Intro Spell Gate (Initial Blurred State)
          ========================================================= */}
      <div
        className={`lumos-overlay ${spellCast ? 'spell-cast' : ''}`}
        onClick={castLumos}
      >
        {/* Inverted Glowing Deathly Hallows Symbol */}
        <div className="lumos-symbol-wrap">
          <img
            src="/hallows.png"
            alt="Deathly Hallows Symbol"
            className="hallows-symbol"
            draggable="false"
          />
        </div>

        {/* Curved Rectangle "LUMOS" Button in Monochrome Silver */}
        <button
          className="lumos-btn"
          aria-label="Cast Lumos Spell"
          onClick={(e) => {
            e.stopPropagation();
            castLumos();
          }}
        >
          <span className="lumos-btn-spark">✦</span>
          <span className="lumos-btn-text">LUMOS</span>
          <span className="lumos-btn-spark">✦</span>
        </button>

        <p className="lumos-hint">"Whisper the incantation to unveil the castle..."</p>
      </div>

      {/* Elder Wand Container & Actor */}
      {!spellCast && (
        <div className="wand-container">
          <div
            className={`wand-actor ${wandActive ? 'wand-strike' : ''} ${
              wandVanished ? 'wand-vanish' : ''
            }`}
          >
            <img
              src="/wand.png"
              alt="The Elder Wand"
              className="wand-img"
              draggable="false"
            />
            {/* Pure Silver Tip Glow at tip of Elder Wand */}
            <div className={`wand-tip-glow ${ignited ? 'ignite' : ''}`} />
          </div>
        </div>
      )}

      {/* Pure White/Silver Spell Flash & Wave */}
      <div className={`spell-flash ${flashed ? 'active' : ''}`} />
      <div className={`spell-wave ${flashed ? 'expand' : ''}`} />

      {/* =========================================================
          Landing Page Content (Noir Hogwarts Castle & Monochrome Elysium)
          ========================================================= */}
      <main
        className={`elysium-container ${
          spellCast ? 'revealed' : 'initial-blur'
        }`}
      >
        {/* Background Castle Image (Noir Grayscale) */}
        <div className="castle-bg" />

        {/* Moody Vignette & Atmospheric Rain */}
        <div className="vignette-overlay" />
        <div className="rain-overlay" />
        <div className="lantern-halo" />

        {/* Main Elysium Content */}
        <div className="elysium-content">
          <div className={`elysium-badge ${spellCast ? 'animate' : ''}`}>
            ✦ Hogwarts Litfest MMXXVI ✦
          </div>

          <h1 className="elysium-title" aria-label="Elysium">
            {letters.map((char, index) => (
              <span key={index} className="letter">
                {char}
              </span>
            ))}
          </h1>

          <div className="elysium-divider">
            <span className="divider-line" />
            <span className="divider-spark">✦</span>
            <span className="divider-line" />
          </div>

          <p className="elysium-subtitle">
            "Where ancient spells take form in ink, stories awaken in the dark."
          </p>
        </div>

        {/* Ready Status Bar */}
        <div className="elysium-status">
          <span className="status-dot" />
          <span>Elysium Monochrome Landing Page • Awaiting Instructions</span>
        </div>
      </main>
    </>
  );
}
