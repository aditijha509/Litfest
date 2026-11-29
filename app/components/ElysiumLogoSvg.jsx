'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

const LETTER_SVGS = [
  {
    key: 'E',
    viewBox: '0 0 900 1000',
    d: 'M 100,176 L 380,176 C 455,176 515,168 569,158 L 569,358 C 542,282 485,232 420,232 L 374,232 L 374,482 L 460,482 C 538,482 590,455 625,404 L 625,608 C 590,562 538,541 460,541 L 374,541 L 374,788 C 555,788 685,745 770,642 L 732,846 L 100,846 C 155,834 180,805 180,758 L 180,264 C 180,215 155,188 100,176 Z',
  },
  {
    key: 'L',
    viewBox: '0 0 670 1000',
    d: 'M 123,134 L 411,134 C 366,148 346,175 346,215 L 346,645 C 346,680 365,695 405,712 C 475,742 555,765 629,782 L 629,895 C 510,860 420,805 335,755 C 265,714 195,700 123,700 C 168,686 187,660 187,620 L 187,215 C 187,175 168,148 123,134 Z',
  },
  {
    key: 'Y',
    viewBox: '0 0 900 1000',
    d: 'M 81,108 C 245,112 385,225 472,398 C 550,235 648,118 788,118 C 695,162 582,315 504,524 L 504,755 C 504,808 532,836 576,852 L 248,852 C 292,836 320,808 320,755 L 320,524 C 265,355 182,230 81,148 Z',
  },
  {
    key: 'S',
    viewBox: '0 0 900 1000',
    d: 'M 663,100 L 638,258 C 605,185 545,141 465,141 C 385,141 333,170 333,215 C 333,275 410,315 545,388 C 675,458 752,535 752,650 C 752,800 620,900 415,900 C 215,900 95,785 95,635 C 95,565 120,520 162,495 C 138,545 138,605 155,665 C 192,785 298,855 435,855 C 525,855 572,800 572,715 C 572,620 495,555 365,485 C 235,415 170,350 170,265 C 170,150 265,82 408,82 C 500,82 585,98 663,100 Z',
  },
  {
    key: 'I',
    viewBox: '0 0 900 1000',
    d: 'M 670,82 C 605,105 567,145 567,205 L 567,745 C 567,800 605,832 660,850 L 265,850 C 318,832 351,800 351,745 L 351,150 C 245,146 177,178 177,225 C 177,262 206,285 244,296 C 175,296 130,258 130,200 C 130,115 215,82 360,82 Z',
  },
  {
    key: 'U',
    viewBox: '0 0 900 1000',
    d: 'M 85,286 C 122,298 144,322 144,360 L 144,640 C 144,795 245,878 423,878 C 595,878 706,790 706,625 L 706,370 C 706,245 755,155 868,108 C 715,96 630,185 630,370 L 630,630 C 630,748 568,814 475,814 C 378,814 315,748 315,635 L 315,360 C 315,322 337,298 374,286 Z',
  },
  {
    key: 'M',
    viewBox: '0 0 1000 1000',
    d: 'M 109,140 C 265,140 355,275 468,528 L 681,190 C 715,410 735,775 918,876 C 840,912 715,895 645,755 C 610,685 588,565 573,462 L 423,750 L 259,445 L 228,695 C 225,725 235,740 250,746 L 112,746 C 145,738 163,722 170,685 L 218,350 C 192,290 155,230 109,195 Z',
  },
];

const THUNDER_D = 'M 433,18 L 700,600 L 450,550 L 517,982 L 250,400 L 500,450 Z';

export default function ElysiumLogoSvg({ active }) {
  const rootRef = useRef(null);
  const thunderRef = useRef(null);
  const thunderStrokeRef = useRef(null);
  const thunderFillClipRectRef = useRef(null);
  const brewRef = useRef(null);
  const brewWaterRef = useRef(null);
  const brewBubblesRef = useRef([]);
  const slotRefs = useRef({});
  const letterSvgRefs = useRef({});
  const letterGlowRefs = useRef({});

  useEffect(() => {
    gsap.registerPlugin(DrawSVGPlugin);
  }, []);

  useEffect(() => {
    if (!active) return;

    const rootEl = rootRef.current;
    const thunderEl = thunderRef.current;
    const thunderStrokeEl = thunderStrokeRef.current;
    const fillRectEl = thunderFillClipRectRef.current;
    const eSlot = slotRefs.current.E;
    const lSlot = slotRefs.current.L;
    const sSlot = slotRefs.current.S;
    const lSvg = letterSvgRefs.current.L;
    const sSvg = letterSvgRefs.current.S;
    const brewEl = brewRef.current;
    const brewWaterEl = brewWaterRef.current;

    if (!rootEl || !thunderEl || !eSlot || !lSlot || !sSlot || !lSvg || !sSvg || !brewEl) return;

    const ctx = gsap.context(() => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const eSvg = letterSvgRefs.current.E;
      const otherKeys = ['Y', 'I', 'U', 'M'];
      const otherSvgs = otherKeys.map((k) => letterSvgRefs.current[k]).filter(Boolean);

      if (prefersReduced) {
        gsap.set([thunderEl, brewEl], { autoAlpha: 0 });
        gsap.set([eSvg, lSvg, sSvg, ...otherSvgs], {
          autoAlpha: 1,
          xPercent: 0,
          yPercent: 0,
          scaleX: 1,
          scaleY: 1,
        });
        return;
      }

      const rootRect = rootEl.getBoundingClientRect();
      const eRect = eSlot.getBoundingClientRect();
      const lRect = lSlot.getBoundingClientRect();
      const sRect = sSlot.getBoundingClientRect();

      const eCenterX = eRect.left - rootRect.left + eRect.width / 2;
      const lCenterX = lRect.left - rootRect.left + lRect.width / 2;
      const sCenterX = sRect.left - rootRect.left + sRect.width / 2;
      const centerY = lRect.top - rootRect.top + lRect.height / 2;

      // Initial state: all letters hidden; thunder at E; brew poised above S
      gsap.set(lSvg, { autoAlpha: 0, scaleX: 0.72, scaleY: 0.16, transformOrigin: '50% 50%' });
      gsap.set(sSvg, { autoAlpha: 0, xPercent: -105 });
      gsap.set(eSvg, { autoAlpha: 0, xPercent: -105 });
      otherSvgs.forEach((el) => {
        const dir = Math.random() > 0.5 ? 110 : -110;
        gsap.set(el, { autoAlpha: 0, yPercent: dir });
      });

      gsap.set(thunderEl, {
        left: eCenterX,
        top: centerY,
        xPercent: -50,
        yPercent: -50,
        x: 0,
        scaleX: 1,
        scaleY: 1,
        autoAlpha: 1,
        transformOrigin: '50% 50%',
      });
      gsap.set(thunderStrokeEl, { drawSVG: '0% 0%' });
      gsap.set(fillRectEl, { attr: { y: 1000, height: 0 } });

      gsap.set(brewEl, {
        left: sCenterX,
        top: centerY,
        xPercent: -50,
        yPercent: -50,
        x: 0,
        y: -150,
        scale: 0.75,
        autoAlpha: 0,
        transformOrigin: '50% 50%',
      });
      if (brewWaterEl) {
        gsap.set(brewWaterEl, { rotation: 0, transformOrigin: '440px 610px' });
      }
      const bubbles = brewBubblesRef.current.filter(Boolean);
      gsap.set(bubbles, { scale: 0, y: 0, autoAlpha: 0, transformOrigin: '50% 50%' });

      const tl = gsap.timeline();

      // 1. Thunder outline appears at E's position
      tl.to(thunderStrokeEl, {
        drawSVG: '0% 100%',
        duration: 0.72,
        ease: 'power3.inOut',
      })
        // 2. Thunder slides smoothly right from E's position to L's position while E slides in with it
        .to(thunderEl, {
          x: lCenterX - eCenterX,
          duration: 0.95,
          ease: 'power3.inOut',
        })
        .to(
          eSvg,
          {
            autoAlpha: 1,
            xPercent: 0,
            duration: 0.95,
            ease: 'power3.inOut',
          },
          '<'
        )
        // 3. Thunder fills with the same golden text gradient
        .to(fillRectEl, {
          attr: { y: 0, height: 1000 },
          duration: 0.78,
          ease: 'power3.inOut',
        })
        // 4. Thunder gets smaller with a flat animation
        .to(thunderEl, {
          scaleX: 0.72,
          scaleY: 0.16,
          duration: 0.42,
          ease: 'power3.inOut',
        })
        // 5. Swap to L at flattened state & un-flatten back to full L
        .set(thunderEl, { autoAlpha: 0 })
        .set(lSvg, { autoAlpha: 1 }, '<')
        .to(lSvg, {
          scaleX: 1,
          scaleY: 1,
          duration: 0.65,
          ease: 'power3.inOut',
        })

        // 6. Brew SVG drops into S's position
        .to(
          brewEl,
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.85,
            ease: 'bounce.out',
          },
          '-=0.25'
        )
        // 7. Brew water animates (sloshing inside flask)
        .to(
          brewWaterEl,
          {
            keyframes: [
              { rotation: -8, duration: 0.28, ease: 'sine.inOut' },
              { rotation: 7, duration: 0.3, ease: 'sine.inOut' },
              { rotation: -4, duration: 0.26, ease: 'sine.inOut' },
              { rotation: 0, duration: 0.24, ease: 'sine.out' },
            ],
          },
          '-=0.12'
        )
        // 8. Pop bubbles rising from the brew
        .to(
          bubbles,
          {
            keyframes: [
              { scale: 1.25, autoAlpha: 1, y: -12, duration: 0.28, ease: 'power2.out' },
              { scale: 1.5, autoAlpha: 0, y: -32, duration: 0.26, ease: 'power1.in' },
            ],
            stagger: 0.08,
          },
          '<'
        )
        // 9. Brew slides/fades out into S as S slides into position
        .to(
          brewEl,
          {
            x: 24,
            scale: 0.78,
            autoAlpha: 0,
            duration: 0.58,
            ease: 'power3.inOut',
          },
          '-=0.18'
        )
        .to(
          sSvg,
          {
            autoAlpha: 1,
            xPercent: 0,
            duration: 0.78,
            ease: 'power3.inOut',
          },
          '<-0.06'
        )

        // 10. Other letters (Y, I, U, M) slide randomly up/down inside their masks into position
        .to(
          otherSvgs,
          {
            autoAlpha: 1,
            yPercent: 0,
            duration: 0.95,
            stagger: { each: 0.14, from: 'random' },
            ease: 'power3.inOut',
          },
          '-=0.4'
        )
        // 11. Unclip letter masks so glow hugs only the letter shape (no square cutoff), then auto-pulse random letters
        .set(Object.values(slotRefs.current).filter(Boolean), { overflow: 'visible' })
        .call(() => {
          const allGlows = LETTER_SVGS.map((l) => letterGlowRefs.current[l.key]).filter(Boolean);
          const allLetters = LETTER_SVGS.map((l) => letterSvgRefs.current[l.key]).filter(Boolean);
          if (!allGlows.length) return;

          gsap.to(allGlows, { opacity: 0.3, duration: 0.45, ease: 'power2.out' });

          let lastIdx = -1;
          const pulseRandomLetter = () => {
            let idx = Math.floor(Math.random() * allGlows.length);
            if (idx === lastIdx && allGlows.length > 1) {
              idx = (idx + 1) % allGlows.length;
            }
            lastIdx = idx;

            const glowEl = allGlows[idx];
            const letterEl = allLetters[idx];
            if (glowEl) {
              gsap.fromTo(
                glowEl,
                { opacity: 0.3 },
                {
                  opacity: 1,
                  duration: 0.55,
                  yoyo: true,
                  repeat: 1,
                  ease: 'sine.inOut',
                }
              );
            }
            if (letterEl) {
              gsap.fromTo(
                letterEl,
                { scale: 1 },
                {
                  scale: 1.04,
                  duration: 0.55,
                  yoyo: true,
                  repeat: 1,
                  ease: 'sine.inOut',
                }
              );
            }

            gsap.delayedCall(0.45 + Math.random() * 0.55, pulseRandomLetter);
          };

          pulseRandomLetter();
        });
    }, rootRef);

    return () => ctx.revert();
  }, [active]);

  return (
    <h1 ref={rootRef} className="elysium-title elysium-svg-title" aria-label="Elysium">
      {/* Shared SVG gradient definitions for the golden text fill */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="elysiumGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#fff3c4" />
            <stop offset="62%" stopColor="#f4ca6c" />
            <stop offset="88%" stopColor="#cf9b3c" />
            <stop offset="100%" stopColor="#946720" />
          </linearGradient>
          <clipPath id="thunderFillClip">
            <rect ref={thunderFillClipRectRef} x="0" y="1000" width="1000" height="0" />
          </clipPath>
        </defs>
      </svg>

      {/* Thunder SVG actor (appears at E -> slides to L -> fills gold -> flattens -> becomes L) */}
      <svg
        ref={thunderRef}
        className="elysium-thunder-svg"
        viewBox="0 0 1000 1000"
        aria-hidden="true"
      >
        <path
          d={THUNDER_D}
          fill="url(#elysiumGoldGrad)"
          clipPath="url(#thunderFillClip)"
        />
        <path
          ref={thunderStrokeRef}
          d={THUNDER_D}
          fill="none"
          stroke="url(#elysiumGoldGrad)"
          strokeWidth="34"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>

      {/* Brew SVG actor (drops on S -> water sloshes -> bubbles pop -> slides to S) */}
      <svg
        ref={brewRef}
        className="elysium-brew-svg"
        viewBox="0 0 1000 1000"
        aria-hidden="true"
      >
        <g
          transform="rotate(36 440 610)"
          fill="none"
          stroke="url(#elysiumGoldGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="348" y1="356" x2="348" y2="216" />
          <line x1="532" y1="356" x2="532" y2="216" />
          <rect x="313" y="134" width="254" height="82" rx="16" ry="16" />
        </g>

        <circle cx="440" cy="610" r="270" fill="none" stroke="url(#elysiumGoldGrad)" strokeWidth="12" />

        {/* Animated Brew Water */}
        <g ref={brewWaterRef}>
          <path
            fill="url(#elysiumGoldGrad)"
            d="M 218.5,625 L 661.5,625 A 222,222 0 0,1 218.5,625 Z"
          />
          <g fill="none" stroke="#181208" strokeWidth="8" strokeLinecap="round" opacity="0.55">
            <path d="M 250,645 A 192,192 0 0,0 264,688" />
            <path d="M 288,726 A 192,192 0 0,0 344,776" />
            <path d="M 387,795 A 192,192 0 0,0 420,801" />
          </g>
        </g>

        {/* Glass shine */}
        <g fill="none" stroke="url(#elysiumGoldGrad)" strokeWidth="8" strokeLinecap="round" opacity="0.75">
          <path d="M 329,418 A 222,222 0 0,1 486,393" />
          <path d="M 567,428 A 222,222 0 0,1 641,516" />
          <path d="M 655,556 A 222,222 0 0,1 661,598" />
        </g>

        {/* Popping Bubbles (inside & rising above water) */}
        <g>
          <circle ref={(el) => { brewBubblesRef.current[0] = el; }} cx="305" cy="685" r="10" fill="#fffdf7" />
          <circle ref={(el) => { brewBubblesRef.current[1] = el; }} cx="390" cy="720" r="11" fill="#fffdf7" />
          <circle ref={(el) => { brewBubblesRef.current[2] = el; }} cx="322" cy="755" r="7" fill="#fae9be" />
          <circle ref={(el) => { brewBubblesRef.current[3] = el; }} cx="420" cy="790" r="10" fill="#fffdf7" />
          <circle ref={(el) => { brewBubblesRef.current[4] = el; }} cx="520" cy="755" r="7" fill="#fae9be" />
          <circle ref={(el) => { brewBubblesRef.current[5] = el; }} cx="565" cy="685" r="9" fill="#fffdf7" />
          <circle ref={(el) => { brewBubblesRef.current[6] = el; }} cx="500" cy="505" r="14" fill="none" stroke="#fffdf7" strokeWidth="9" />
          <circle ref={(el) => { brewBubblesRef.current[7] = el; }} cx="568" cy="575" r="9" fill="none" stroke="#fae9be" strokeWidth="8" />
        </g>
      </svg>

      {/* E L Y S I U M Letter SVGs with overflow-hidden masks */}
      {LETTER_SVGS.map(({ key, viewBox, d }) => (
        <span
          key={key}
          ref={(el) => {
            slotRefs.current[key] = el;
          }}
          className={`elysium-letter-mask ${key === 'L' ? 'is-l-slot' : ''}`}
        >
          <svg
            ref={(el) => {
              letterSvgRefs.current[key] = el;
            }}
            className="elysium-letter-svg"
            viewBox={viewBox}
            aria-hidden="true"
          >
            <path d={d} fill="url(#elysiumGoldGrad)" />
          </svg>
          <svg
            ref={(el) => {
              letterGlowRefs.current[key] = el;
            }}
            className="elysium-letter-glow-svg"
            viewBox={viewBox}
            aria-hidden="true"
          >
            <path d={d} fill="#fff8dc" />
          </svg>
        </span>
      ))}
    </h1>
  );
}
