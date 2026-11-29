'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import SnitchCursor from './components/SnitchCursor';
import ElderWandSvg from './components/ElderWandSvg';
import ElysiumLogoSvg from './components/ElysiumLogoSvg';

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

function buildPillPathInLocalCoords(rect, targetGroupEl) {
  const ctm = targetGroupEl?.getScreenCTM?.();
  const inv = ctm ? ctm.inverse() : null;
  const toLocal = (sx, sy) => {
    if (inv && typeof DOMPoint !== 'undefined') {
      const pt = new DOMPoint(sx, sy).matrixTransform(inv);
      return { x: pt.x, y: pt.y };
    }
    return { x: sx, y: sy };
  };

  const x0 = rect.left;
  const y0 = rect.top;
  const w = rect.width;
  const h = rect.height;
  const r = h / 2;
  const k = 0.5522847498 * r;

  const p0 = toLocal(x0 + r, y0);
  const p1 = toLocal(x0 + w - r, y0);
  const c1a = toLocal(x0 + w - r + k, y0);
  const c1b = toLocal(x0 + w, y0 + r - k);
  const p2 = toLocal(x0 + w, y0 + r);
  const c2a = toLocal(x0 + w, y0 + r + k);
  const c2b = toLocal(x0 + w - r + k, y0 + h);
  const p3 = toLocal(x0 + w - r, y0 + h);
  const p4 = toLocal(x0 + r, y0 + h);
  const c4a = toLocal(x0 + r - k, y0 + h);
  const c4b = toLocal(x0, y0 + r + k);
  const p5 = toLocal(x0, y0 + r);
  const c5a = toLocal(x0, y0 + r - k);
  const c5b = toLocal(x0 + r - k, y0);

  const f = (n) => n.toFixed(2);
  return [
    `M ${f(p0.x)},${f(p0.y)}`,
    `L ${f(p1.x)},${f(p1.y)}`,
    `C ${f(c1a.x)},${f(c1a.y)} ${f(c1b.x)},${f(c1b.y)} ${f(p2.x)},${f(p2.y)}`,
    `C ${f(c2a.x)},${f(c2a.y)} ${f(c2b.x)},${f(c2b.y)} ${f(p3.x)},${f(p3.y)}`,
    `L ${f(p4.x)},${f(p4.y)}`,
    `C ${f(c4a.x)},${f(c4a.y)} ${f(c4b.x)},${f(c4b.y)} ${f(p5.x)},${f(p5.y)}`,
    `C ${f(c5a.x)},${f(c5a.y)} ${f(c5b.x)},${f(c5b.y)} ${f(p0.x)},${f(p0.y)}`,
    'Z',
  ].join(' ');
}

export default function Home() {
  const [spellCast, setSpellCast] = useState(false);
  const [diaryReady, setDiaryReady] = useState(false);
  const [wandActive, setWandActive] = useState(false);
  const [veilActive, setVeilActive] = useState(false);

  const audioCtxRef = useRef(null);
  const pageRef = useRef(null);
  const lumosBtnRef = useRef(null);
  const lumosOverlayRef = useRef(null);
  const lumosVeilSvgRef = useRef(null);
  const burnMaskGroupRef = useRef(null);
  const wandActorRef = useRef(null);
  const elderGroupRef = useRef(null);
  const morphShapeRef = useRef(null);
  const silhouetteRef = useRef(null);
  const artLayersRef = useRef(null);
  const tipGlowGroupRef = useRef(null);
  const tipCoreRef = useRef(null);
  const tipCoronaRef = useRef(null);
  const tipAnchorRef = useRef(null);
  const patronusStageRef = useRef(null);
  const introCtxRef = useRef(null);
  const heroVideoRef = useRef(null);

  const handleDiaryReady = useCallback(() => {
    setDiaryReady(true);
  }, []);

  // Register GSAP plugins client-side only & clean up intro context/audio/DOM nodes on unmount
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother, MorphSVGPlugin, MotionPathPlugin);
    const burnMaskGroup = burnMaskGroupRef.current;
    const patronusStage = patronusStageRef.current;
    return () => {
      if (introCtxRef.current) {
        introCtxRef.current.revert();
        introCtxRef.current = null;
      }
      burnMaskGroup?.replaceChildren();
      patronusStage?.replaceChildren();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  // Pause hero background video when scrolled out of view to save CPU/GPU
  useEffect(() => {
    const videoEl = heroVideoRef.current;
    if (!videoEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.55 }
    );

    observer.observe(videoEl);
    return () => observer.disconnect();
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

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const smoother = ScrollSmoother.create({
          wrapper: '#smooth-wrapper',
          content: '#smooth-content',
          smooth: 0.9,
          effects: false,
          smoothTouch: 0,
        });

        // 1. Hero Elysium gently lifts & fades out as user scrolls down
        gsap.to('.elysium-content', {
          y: -90,
          scale: 0.92,
          autoAlpha: 0.15,
          ease: 'none',
          scrollTrigger: {
            trigger: '.elysium-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        // Pin Quidditch backdrop cleanly inside ScrollSmoother
        ScrollTrigger.create({
          trigger: '.quidditch-section',
          start: 'top top',
          end: 'bottom bottom',
          pin: '.quidditch-sticky-bg',
          pinSpacing: false,
        });

        // 2. Unified smooth GSAP ScrollTrigger timeline from Elysium -> Quidditch Header & Book
        const bookEntranceTl = gsap.timeline({
          defaults: { force3D: true },
          scrollTrigger: {
            trigger: '.quidditch-section',
            start: 'top 90%',
            end: 'top 15%',
            scrub: true,
            fastScrollEnd: true,
          },
        });

        bookEntranceTl
          .fromTo(
            '.section-kicker',
            { autoAlpha: 0, y: 28 },
            { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' },
            0
          )
          .fromTo(
            '.section-heading',
            { autoAlpha: 0, y: 38, scale: 0.94 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' },
            0.08
          )
          .fromTo(
            '.section-desc',
            { autoAlpha: 0, y: 26 },
            { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' },
            0.16
          )
          .fromTo(
            '.diary-flip-wrapper',
            {
              autoAlpha: 0,
              x: -80,
              y: 80,
              rotation: -6,
              scale: 0.78,
            },
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              duration: 0.75,
              ease: 'power3.out',
            },
            0.12
          )
          .fromTo(
            '.left-slot',
            { x: -24, scale: 0.8, autoAlpha: 0 },
            { x: 0, scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power2.out' },
            0.65
          )
          .fromTo(
            '.right-slot',
            { x: 24, scale: 0.8, autoAlpha: 0 },
            { x: 0, scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power2.out' },
            0.65
          )
          .fromTo(
            '.diary-pagination-bar',
            { y: 16, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.25, ease: 'power2.out' },
            0.7
          );

        return () => smoother.kill();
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

  const spawnRevealNode = (x, y, maxRadius = 210, duration = 1.25) => {
    const maskGroup = burnMaskGroupRef.current;
    if (!maskGroup) return;

    const svgNS = 'http://www.w3.org/2000/svg';
    const hole = document.createElementNS(svgNS, 'circle');
    hole.setAttribute('cx', x);
    hole.setAttribute('cy', y);
    hole.setAttribute('r', '0');
    hole.setAttribute('fill', 'url(#softMaskBrush)');
    maskGroup.appendChild(hole);

    gsap.to(hole, {
      attr: { r: maxRadius },
      duration,
      ease: 'power2.out',
    });
  };

  const spawnSpellEmbers = (x, y, count = 2) => {
    const stage = patronusStageRef.current;
    if (!stage) return;

    for (let i = 0; i < count; i++) {
      const ember = document.createElement('div');
      ember.className = 'patronus-spark';
      stage.appendChild(ember);

      const driftX = (Math.random() - 0.5) * 85;
      const driftY = (Math.random() - 0.65) * 85;

      gsap.fromTo(
        ember,
        {
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          scale: Math.random() * 0.75 + 0.4,
          opacity: 0,
        },
        {
          x: x + driftX,
          y: y + driftY,
          scale: 0,
          duration: 0.9 + Math.random() * 0.35,
          ease: 'power2.out',
          keyframes: [
            { opacity: 0.85, duration: 0.18 },
            { opacity: 0.55, duration: 0.32 },
            { opacity: 0, duration: 0.45 },
          ],
          onComplete: () => {
            ember.remove();
          },
        }
      );
    }
  };

  const castLumos = () => {
    if (spellCast || wandActive) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVeilActive(true);
      setSpellCast(true);
      return;
    }

    playSilverLumosSound();
    setWandActive(true);
    setVeilActive(true);

    const btnEl = lumosBtnRef.current;
    const overlayEl = lumosOverlayRef.current;
    const veilSvgEl = lumosVeilSvgRef.current;
    const wandEl = wandActorRef.current;
    const elderGroupEl = elderGroupRef.current;
    const morphEl = morphShapeRef.current;
    const silhouetteEl = silhouetteRef.current;
    const artEl = artLayersRef.current;
    const tipGroupEl = tipGlowGroupRef.current;
    const tipCoronaEl = tipCoronaRef.current;
    const tipAnchorEl = tipAnchorRef.current;

    if (!btnEl || !wandEl || !elderGroupEl || !morphEl || !silhouetteEl || !artEl) {
      setSpellCast(true);
      return;
    }

    if (introCtxRef.current) {
      introCtxRef.current.revert();
    }

    introCtxRef.current = gsap.context(() => {
      const btnRect = btnEl.getBoundingClientRect();

      // Center the Elder Wand actor in the viewport before measuring screen CTM
      gsap.set(wandEl, {
        left: '50%',
        top: '50%',
        xPercent: -50,
        yPercent: -50,
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        autoAlpha: 1,
      });

      const pillPathD = buildPillPathInLocalCoords(btnRect, elderGroupEl);
      morphEl.setAttribute('d', pillPathD);

      gsap.set(morphEl, { autoAlpha: 1 });
      gsap.set(artEl, { autoAlpha: 0 });
      gsap.set(tipGroupEl, { autoAlpha: 0, scale: 0.2, transformOrigin: '0px 0px' });

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxDiag = Math.hypot(vw, vh) * 1.45;

      // Measure wand center and tip offset once before animation to avoid per-frame getBoundingClientRect()
      const wandRect = wandEl.getBoundingClientRect();
      const tipRect = tipAnchorEl ? tipAnchorEl.getBoundingClientRect() : null;
      const wandCenterX = wandRect.left + wandRect.width / 2;
      const wandCenterY = wandRect.top + wandRect.height / 2;
      const tipOffsetX = tipRect ? tipRect.left + tipRect.width / 2 - wandCenterX : 0;
      const tipOffsetY = tipRect ? tipRect.top + tipRect.height / 2 - wandCenterY : 0;

      const getTipScreenPos = () => {
        const wx = Number(gsap.getProperty(wandEl, 'x')) || 0;
        const wy = Number(gsap.getProperty(wandEl, 'y')) || 0;
        const rad = ((Number(gsap.getProperty(wandEl, 'rotation')) || 0) * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        return {
          tx: wandCenterX + wx + (tipOffsetX * cos - tipOffsetY * sin),
          ty: wandCenterY + wy + (tipOffsetX * sin + tipOffsetY * cos),
        };
      };

      let lastTipX = null;
      let lastTipY = null;

      const tl = gsap.timeline();

      // 1. Fade out overlay chrome & button text, leaving the SVG veil & morphing pill
      tl.to(
        ['.lumos-symbol-wrap', '.lumos-hint', '.lumos-btn-text', '.lumos-btn-spark'],
        {
          autoAlpha: 0,
          duration: 0.32,
          ease: 'power2.out',
        },
        0
      )
        .to(
          overlayEl,
          {
            backgroundColor: 'rgba(0, 0, 0, 0)',
            backdropFilter: 'blur(0px)',
            duration: 0.45,
            ease: 'power2.out',
          },
          0
        )
        .set(btnEl, { autoAlpha: 0 }, 0.04)

        // 2. Morph the LUMOS pill button smoothly into the Elder Wand silhouette
        .to(
          morphEl,
          {
            morphSVG: {
              shape: silhouetteEl,
              type: 'rotational',
              smooth: 'auto',
            },
            duration: 0.95,
            ease: 'power3.inOut',
          },
          0.05
        )

        // 3. Crossfade from morphed silhouette to full detailed Elder Wand SVG
        .to(
          artEl,
          {
            autoAlpha: 1,
            duration: 0.45,
            ease: 'power2.out',
          },
          0.65
        )
        .to(
          morphEl,
          {
            autoAlpha: 0,
            duration: 0.36,
            ease: 'power2.out',
          },
          0.7
        )

        // 4. Realistic Circular Lumos tip ignition + gentle breathing corona
        .to(
          tipGroupEl,
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.62,
            ease: 'back.out(1.4)',
          },
          1.05
        )
        .to(
          tipCoronaEl,
          {
            scale: 1.2,
            opacity: 0.9,
            duration: 0.72,
            repeat: 5,
            yoyo: true,
            ease: 'sine.inOut',
            transformOrigin: '0px 0px',
          },
          1.15
        )

        // Initial soft circular mask reveal right at the wand tip
        .call(
          () => {
            if (!tipAnchorEl) return;
            const { tx, ty } = getTipScreenPos();
            lastTipX = tx;
            lastTipY = ty;
            spawnRevealNode(tx, ty, 190, 1.15);
            spawnSpellEmbers(tx, ty, 4);
          },
          null,
          1.48
        )

        // 5. Smooth curved MotionPath wand movement ("here and there") revealing the page softly
        .to(
          wandEl,
          {
            motionPath: {
              path: [
                { x: -vw * 0.2, y: -vh * 0.14 },
                { x: vw * 0.17, y: -vh * 0.19 },
                { x: -vw * 0.15, y: vh * 0.13 },
                { x: vw * 0.21, y: vh * 0.09 },
                { x: 0, y: -vh * 0.04 },
              ],
              curviness: 1.85,
            },
            duration: 3.25,
            ease: 'power3.inOut',
            onUpdate: () => {
              if (!tipAnchorEl) return;
              const { tx, ty } = getTipScreenPos();

              if (lastTipX === null || Math.hypot(tx - lastTipX, ty - lastTipY) >= 48) {
                lastTipX = tx;
                lastTipY = ty;
                spawnRevealNode(tx, ty, 210 + Math.random() * 45, 1.25);
                spawnSpellEmbers(tx, ty, 2);
              }
            },
          },
          1.6
        )

        // Gentle wrist tilt synchronized with the curved spell sweep
        .to(
          wandEl,
          {
            keyframes: [
              { rotation: -12, duration: 0.65, ease: 'sine.inOut' },
              { rotation: 14, duration: 0.8, ease: 'sine.inOut' },
              { rotation: -15, duration: 0.75, ease: 'sine.inOut' },
              { rotation: 10, duration: 0.65, ease: 'sine.inOut' },
              { rotation: -4, duration: 0.4, ease: 'sine.out' },
            ],
          },
          1.6
        )

        // 6. Smooth grand radial mask expansion revealing the full site
        .call(
          () => {
            spawnRevealNode(vw * 0.5, vh * 0.48, maxDiag, 1.35);
          },
          null,
          4.65
        )

        // 7. Wand vanishes gracefully & site opens
        .to(
          wandEl,
          {
            autoAlpha: 0,
            y: '+=42',
            scale: 0.86,
            rotation: 8,
            duration: 0.7,
            ease: 'power2.out',
          },
          5.05
        )
        .call(() => setSpellCast(true), null, 5.45)
        .to(
          veilSvgEl,
          {
            autoAlpha: 0,
            duration: 0.6,
            ease: 'power2.out',
          },
          5.7
        );
    }, pageRef);
  };

  return (
    <div ref={pageRef}>
      {/* Custom Flapping Golden Snitch Cursor (active once landing page opens) */}
      <SnitchCursor active={spellCast} />

      {/* =========================================================
          Smooth Feathered Mask Veil (Reveals parts softly as wand moves)
          ========================================================= */}
      {!spellCast && (
        <svg
          ref={lumosVeilSvgRef}
          className="lumos-veil-svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="lumosVeilGrad" cx="50%" cy="50%" r="72%">
              <stop offset="0%" stopColor="rgba(16, 16, 18, 0.94)" />
              <stop offset="100%" stopColor="rgba(2, 2, 4, 0.99)" />
            </radialGradient>

            <radialGradient id="softMaskBrush" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="1" />
              <stop offset="52%" stopColor="#000000" stopOpacity="0.92" />
              <stop offset="80%" stopColor="#000000" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>

            <mask id="lumos-burn-mask">
              <rect width="100%" height="100%" fill="white" />
              <g ref={burnMaskGroupRef} />
            </mask>
          </defs>

          <rect
            width="100%"
            height="100%"
            fill="url(#lumosVeilGrad)"
            mask="url(#lumos-burn-mask)"
          />
        </svg>
      )}

      {/* =========================================================
          Monochrome Lumos Intro Spell Gate (Initial Blurred State)
          ========================================================= */}
      <div
        ref={lumosOverlayRef}
        className={`lumos-overlay ${spellCast ? 'spell-cast' : ''}`}
        onClick={castLumos}
      >
        <div className="lumos-symbol-wrap">
          <img
            src="/hallows.webp"
            alt="Deathly Hallows Symbol"
            className="hallows-symbol"
            draggable="false"
          />
        </div>

        <button
          type="button"
          ref={lumosBtnRef}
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

      {/* Elder Wand Container & Inline Morphable SVG Actor */}
      {!spellCast && (
        <div className="wand-container">
          <div ref={wandActorRef} className="wand-actor">
            <ElderWandSvg
              elderGroupRef={elderGroupRef}
              morphShapeRef={morphShapeRef}
              silhouetteRef={silhouetteRef}
              artLayersRef={artLayersRef}
              tipGlowGroupRef={tipGlowGroupRef}
              tipCoreRef={tipCoreRef}
              tipCoronaRef={tipCoronaRef}
              tipAnchorRef={tipAnchorRef}
            />
          </div>
        </div>
      )}

      {/* Silver-Blue Starlight Embers Stage */}
      {!spellCast && <div ref={patronusStageRef} className="patronus-stage" aria-hidden="true" />}

      {/* =========================================================
          Main Scrollable Page Shell (GSAP ScrollSmoother)
          ========================================================= */}
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <div className={`page-shell ${spellCast ? 'revealed' : veilActive ? '' : 'initial-blur'}`}>
        {/* Section 1: Hogsmeade Express Video & Elysium Hero */}
        <section className="elysium-hero">
          <video
            ref={heroVideoRef}
            className="hero-bg-video"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            disablePictureInPicture
            disableRemotePlayback
            poster="/background.webp"
          >
            <source src="/hero-bg.webm" type="video/webm" />
            <source src="/hero-bg-opt.mp4" type="video/mp4" />
          </video>
          <div className="vignette-overlay" />
          <div className="lantern-halo" />
          <div className="hero-bottom-fade" />

          <div className="elysium-content">
            <div className={`elysium-badge ${spellCast ? 'animate' : ''}`}>
              ✦ Hogwarts Litfest MMXXVI ✦
            </div>

            <ElysiumLogoSvg active={spellCast} />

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
      </div>
    </div>
  );
}
