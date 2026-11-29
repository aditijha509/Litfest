'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SnitchCursor from './components/SnitchCursor';

const TomRiddleDiary = dynamic(() => import('./components/TomRiddleDiary'), {
  ssr: false,
  loading: () => <div className="diary-loading">Summoning the Diary...</div>,
});

const FEST_EVENTS = [
  {
    id: 'sorting-of-words',
    category: 'Opening Ceremony',
    time: 'Day I • 10:00 AM',
    title: 'The Sorting of Words',
    venue: 'The Great Hall & Pitch Overlook',
    description:
      'As silver mist gathers beneath the enchanted ceiling, the Literary Prefects awaken the grand festival quills and summon all four houses to the parchment.',
  },
  {
    id: 'goblet-of-rhymes',
    category: 'Poetry Duel',
    time: 'Day I • 04:00 PM',
    title: 'The Goblet of Rhymes',
    venue: 'Quidditch Stadium Towers',
    description:
      'Four houses clash across the grand stands in a rapid-fire spoken-word tournament where rhythm, wit, and nerve claim the House Cup.',
  },
  {
    id: 'dark-drafts',
    category: 'Masterclass',
    time: 'Day II • 11:30 AM',
    title: 'Defense Against Dark Drafts',
    venue: 'Restricted Library Archives',
    description:
      'Banish the curse of the blank page, construct gothic mysteries, and sharpen atmospheric worldbuilding with master storytellers.',
  },
  {
    id: 'midnight-quill-gala',
    category: 'Closing Gala',
    time: 'Day II • 08:00 PM',
    title: 'The Midnight Quill Gala',
    venue: 'Astronomy Tower & Pitch Commons',
    description:
      'Lantern-lit fireside verse, acoustic ballads under the Highland moon, and the crowning of the Elysium Laureate.',
  },
];

export default function Home() {
  const [spellCast, setSpellCast] = useState(false);
  const [diaryReady, setDiaryReady] = useState(false);
  const [wandActive, setWandActive] = useState(false);
  const [wandVanished, setWandVanished] = useState(false);
  const [ignited, setIgnited] = useState(false);
  const [flashed, setFlashed] = useState(false);

  const audioCtxRef = useRef(null);
  const pageRef = useRef(null);

  const letters = ['E', 'L', 'Y', 'S', 'I', 'U', 'M'];

  const handleDiaryReady = useCallback(() => {
    setDiaryReady(true);
  }, []);

  // Lock body scroll before Lumos is cast; unlock once landing page opens
  useEffect(() => {
    if (!spellCast) {
      document.body.classList.add('scroll-locked');
    } else {
      document.body.classList.remove('scroll-locked');
    }

    return () => {
      document.body.classList.remove('scroll-locked');
    };
  }, [spellCast]);

  // Choreographed GSAP ScrollTrigger animations (Hero exit + Text reveal + Diary sweeping from left corner)
  useEffect(() => {
    if (!spellCast || !diaryReady) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Hero Elysium gently lifts & fades out as user scrolls down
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
            scrub: 1,
          },
        });

        // 2. Monochrome Quidditch Stadium zooms subtly in depth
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
              scrub: 1.2,
            },
          }
        );

        // 3. Section header text animates while scrolling (tracks in & unblurs)
        const headerTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.quidditch-section',
            start: 'top 92%',
            end: 'top 18%',
            scrub: 1,
          },
        });

        headerTl
          .fromTo(
            '.section-kicker',
            { autoAlpha: 0, y: 40, letterSpacing: '0.6em', filter: 'blur(8px)' },
            {
              autoAlpha: 1,
              y: 0,
              letterSpacing: '0.35em',
              filter: 'blur(0px)',
              duration: 0.5,
              ease: 'power2.out',
            },
            0
          )
          .fromTo(
            '.section-heading',
            { autoAlpha: 0, y: 60, scale: 0.88, filter: 'blur(12px)' },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              duration: 0.65,
              ease: 'power3.out',
            },
            0.15
          )
          .fromTo(
            '.section-desc',
            { autoAlpha: 0, y: 40, filter: 'blur(8px)' },
            {
              autoAlpha: 1,
              y: 0,
              filter: 'blur(0px)',
              duration: 0.55,
              ease: 'power2.out',
            },
            0.3
          );

        // 4. Tom Riddle's Diary swoops visibly from top-left corner (small -> full size center)
        const diaryTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.quidditch-section',
            start: 'top 98%',
            end: 'top 4%',
            scrub: 1.8,
          },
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
              filter: 'blur(4px)',
            },
            {
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              filter: 'blur(0px)',
              duration: 1,
              ease: 'power2.inOut',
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

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(
          '.elysium-content, .section-kicker, .section-heading, .section-desc, .diary-flip-wrapper, .diary-arrow-slot, .diary-pagination-bar',
          {
            clearProps: 'all',
            autoAlpha: 1,
          }
        );
      });

      ScrollTrigger.refresh();
    }, pageRef);

    return () => ctx.revert();
  }, [spellCast, diaryReady]);

  // Play crystal silver Lumos chime using Web Audio API
  const playSilverLumosSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const freqs = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];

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
    <div ref={pageRef}>
      {/* Custom Flapping Golden Snitch Cursor (active once landing page opens) */}
      <SnitchCursor active={spellCast} />

      {/* =========================================================
          Monochrome Lumos Intro Spell Gate (Initial Blurred State)
          ========================================================= */}
      <div
        className={`lumos-overlay ${spellCast ? 'spell-cast' : ''}`}
        onClick={castLumos}
      >
        <div className="lumos-symbol-wrap">
          <img
            src="/hallows.png"
            alt="Deathly Hallows Symbol"
            className="hallows-symbol"
            draggable="false"
          />
        </div>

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
            <div className={`wand-tip-glow ${ignited ? 'ignite' : ''}`} />
          </div>
        </div>
      )}

      {/* Pure White/Silver Spell Flash & Wave */}
      <div className={`spell-flash ${flashed ? 'active' : ''}`} />
      <div className={`spell-wave ${flashed ? 'expand' : ''}`} />

      {/* =========================================================
          Main Scrollable Page Shell
          ========================================================= */}
      <div className={`page-shell ${spellCast ? 'revealed' : 'initial-blur'}`}>
        {/* Section 1: Hogsmeade Express Video & Elysium Hero */}
        <section className="elysium-hero">
          <video
            className="hero-bg-video"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster="/background.jpg"
          >
            <source src="/hero-bg.mp4" type="video/mp4" />
          </video>
          <div className="vignette-overlay" />
          <div className="lantern-halo" />
          <div className="hero-bottom-fade" />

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

          <a href="#quidditch-events" className="scroll-cue">
            <span>Scroll to Open the Diary</span>
            <span className="scroll-cue-arrow">↓</span>
          </a>
        </section>

        {/* Section 2: Quidditch Stadium Backdrop + Tom Riddle Diary */}
        <section id="quidditch-events" className="quidditch-section">
          {/* Sticky Monochrome Quidditch Stadium */}
          <div className="quidditch-sticky-bg">
            <div className="quidditch-bg-img" />
            <div className="quidditch-vignette" />
            <div className="quidditch-mist" />
          </div>

          {/* Tom Riddle Diary Foreground */}
          <div className="diary-foreground">
            <header className="quidditch-header">
              <span className="section-kicker">✦ Chronicles of the Pitch ✦</span>
              <h2 className="section-heading">Tom Riddle’s Diary</h2>
              <p className="section-desc">
                Open the leather-bound ledger to turn its pages and reveal each event.
              </p>
            </header>

            <TomRiddleDiary events={FEST_EVENTS} onReady={handleDiaryReady} />
          </div>
        </section>

        {/* Monochrome Footer */}
        <footer className="elysium-footer">
          <div className="footer-emblem">✦</div>
          <p className="footer-text">
            "Mischief Managed" • Elysium Litfest MMXXVI
          </p>
        </footer>
      </div>
    </div>
  );
}
