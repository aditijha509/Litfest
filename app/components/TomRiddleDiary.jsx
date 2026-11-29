'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import HTMLFlipBook from 'react-pageflip';
import gsap from 'gsap';

const DiaryPage = React.forwardRef(({ children, side = 'right', className = '' }, ref) => {
  return (
    <div ref={ref} className={`diary-page diary-page-${side} ${className}`}>
      <div className="diary-page-inner">{children}</div>
    </div>
  );
});

DiaryPage.displayName = 'DiaryPage';

const EMPTY_EVENTS = [];

export default function TomRiddleDiary({ events = EMPTY_EVENTS, onReady }) {
  const bookRef = useRef(null);
  const stageRef = useRef(null);
  const flipSlideRef = useRef(null);
  const orientationRef = useRef('landscape');
  const audioCtxRef = useRef(null);
  const inkTweenRef = useRef(null);
  const liquidMapRef = useRef(null);
  const revealedPagesRef = useRef(new Set());
  const [pageIndex, setPageIndex] = useState(0);
  const totalPages = 8;

  const getTargetXPercent = useCallback((idx, orientation) => {
    if (orientation === 'portrait') return 0;
    if (idx === 0) return -25;
    if (idx >= totalPages - 1) return 25;
    return 0;
  }, []);

  const slideBookForPage = useCallback(
    (idx, immediate = false) => {
      if (!flipSlideRef.current) return;
      const xPercent = getTargetXPercent(idx, orientationRef.current);
      if (immediate) {
        gsap.set(flipSlideRef.current, { xPercent });
      } else {
        gsap.to(flipSlideRef.current, {
          xPercent,
          duration: 0.75,
          ease: 'power3.inOut',
          overwrite: 'auto',
        });
      }
    },
    [getTargetXPercent]
  );

  useEffect(() => {
    if (onReady) onReady();
  }, [onReady]);

  useEffect(() => {
    return () => {
      inkTweenRef.current?.forEach((t) => t.kill());
      if (flipSlideRef.current) gsap.killTweensOf(flipSlideRef.current);
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  // Subtle parchment page-turn rustle using Web Audio API
  const playPageTurnSound = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.35;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.frequency.exponentialRampToValueAtTime(600, now + 0.14);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } catch {
      // Ignore audio errors if blocked
    }
  }, []);

  const INK_SELECTOR =
    '.diary-header-line, .diary-ornament, .diary-preface-title, .diary-preface-quote, .diary-date-stamp, .diary-entry-header, .diary-ink-rule, .diary-entry-time, .diary-entry-title, .diary-entry-venue, .diary-entry-desc, .diary-ink-flourish, .diary-epilogue-signoff';

  // Hide unvisited pages' ink on init so parchment starts blank (no flash/reload on flip)
  const prepareBlankParchment = useCallback(() => {
    if (!stageRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const pages = stageRef.current.querySelectorAll('.diary-page');
    pages.forEach((pageEl, i) => {
      const pageNum = i + 1;
      if (revealedPagesRef.current.has(pageNum)) return;
      const items = pageEl.querySelectorAll(INK_SELECTOR);
      if (items.length) {
        gsap.set(items, { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' });
      }
    });
  }, []);

  // Write ink onto blank parchment left-to-right like Tom Riddle's diary (60fps compositor-only)
  const animateInkOnPages = useCallback((idx) => {
    if (!stageRef.current || idx <= 0 || idx >= totalPages - 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const activePages = stageRef.current.querySelectorAll('.diary-page');
    [idx, idx + 1].forEach((pageNum, spreadOffset) => {
      if (revealedPagesRef.current.has(pageNum)) return;
      const targetPage = activePages[pageNum - 1];
      if (!targetPage) return;

      revealedPagesRef.current.add(pageNum);
      const elements = targetPage.querySelectorAll(INK_SELECTOR);
      if (!elements.length) return;

      if (prefersReduced) {
        gsap.set(elements, { autoAlpha: 1, clearProps: 'clipPath' });
        return;
      }

      if (!inkTweenRef.current) inkTweenRef.current = [];

      const pageInner = targetPage.querySelector('.diary-page-inner');
      if (pageInner && liquidMapRef.current) {
        gsap.set(pageInner, { filter: 'url(#diary-ink-liquify)' });
        inkTweenRef.current.push(
          gsap.fromTo(
            liquidMapRef.current,
            { attr: { scale: 68 } },
            {
              attr: { scale: 0 },
              duration: 0.95,
              ease: 'power4.out',
              onComplete: () => {
                gsap.set(pageInner, { clearProps: 'filter' });
              },
            }
          )
        );
      }

      inkTweenRef.current.push(
        gsap.to(elements, {
          autoAlpha: 1,
          clipPath: 'inset(0 0% 0 0)',
          stagger: 0.09,
          delay: spreadOffset * 0.16,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'clipPath',
        })
      );
    });
  }, []);

  const handlePrev = useCallback(() => {
    if (bookRef.current) {
      bookRef.current.pageFlip().flipPrev();
    }
  }, []);

  const handleNext = useCallback(() => {
    if (bookRef.current) {
      bookRef.current.pageFlip().flipNext();
    }
  }, []);

  const onInit = useCallback(
    (e) => {
      const ori = e?.object?.getOrientation?.() || 'landscape';
      orientationRef.current = ori;
      slideBookForPage(0, true);
      prepareBlankParchment();
    },
    [slideBookForPage, prepareBlankParchment]
  );

  const onChangeOrientation = useCallback(
    (e) => {
      orientationRef.current = e.data;
      slideBookForPage(pageIndex, true);
    },
    [pageIndex, slideBookForPage]
  );

  const onChangeState = useCallback(
    (e) => {
      if (e.data === 'flipping' && pageIndex === 0) {
        slideBookForPage(1, false);
      }
    },
    [pageIndex, slideBookForPage]
  );

  const onFlip = useCallback(
    (e) => {
      setPageIndex(e.data);
      slideBookForPage(e.data, false);
      playPageTurnSound();
      animateInkOnPages(e.data);
    },
    [slideBookForPage, playPageTurnSound, animateInkOnPages]
  );

  const getSpreadLabel = () => {
    if (pageIndex === 0) return 'Front Cover • Click or → to Open';
    if (pageIndex >= totalPages - 1) return 'Back Cover • Mischief Managed';
    return `Pages ${pageIndex} – ${Math.min(pageIndex + 1, totalPages - 2)} of ${totalPages - 2}`;
  };

  return (
    <div className="diary-stage" ref={stageRef}>
      <svg style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
        <defs>
          <filter id="diary-ink-liquify" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.022"
              numOctaves="2"
              seed="3"
              result="warp"
            />
            <feDisplacementMap
              ref={liquidMapRef}
              in="SourceGraphic"
              in2="warp"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="B"
            />
          </filter>
        </defs>
      </svg>
      <div className="diary-book-row">
        {/* Left Navigation Arrow */}
        <div className="diary-arrow-slot left-slot">
          <button
            type="button"
            className={`diary-nav-arrow left-arrow ${pageIndex <= 0 ? 'is-disabled' : ''}`}
            onClick={handlePrev}
            disabled={pageIndex <= 0}
            aria-label="Previous diary page"
            title="Previous Page"
          >
            <span>‹</span>
          </button>
        </div>

        {/* 3D Page-Flipping Diary */}
        <div className="diary-flip-wrapper">
          <div ref={flipSlideRef} className="diary-flip-slide">
            <HTMLFlipBook
              ref={bookRef}
              width={366}
              height={532}
              size="stretch"
              minWidth={260}
              maxWidth={390}
              minHeight={380}
              maxHeight={566}
              maxShadowOpacity={0.75}
              showCover={true}
              drawShadow={true}
              flippingTime={850}
              usePortrait={true}
              mobileScrollSupport={true}
              onInit={onInit}
              onChangeOrientation={onChangeOrientation}
              onChangeState={onChangeState}
              onFlip={onFlip}
              className="riddle-flipbook"
            >
            {/* Page 0: Hard Front Cover */}
            <div className="diary-cover-page" data-density="hard">
              <img
                src="/tom.webp"
                alt="Tom Marvolo Riddle's Diary"
                className="diary-cover-img"
                draggable="false"
              />
            </div>

            {/* Page 1: Inside Front Preface (Left Spread) */}
            <DiaryPage side="left" className="diary-preface-page">
              <div className="diary-watermark">
                <img src="/hallows.webp" alt="" className="diary-watermark-img" />
              </div>
              <div className="diary-header-line">Property of T. M. Riddle</div>
              <div className="diary-ornament">✦</div>
              <h3 className="diary-preface-title">Elysium Chronicles</h3>
              <p className="diary-preface-quote">
                "Some memories do not fade with time—they wait between dark leather bindings for the right reader to turn the page."
              </p>
              <div className="diary-date-stamp">Anno MMXXVI • Hogwarts Pitch</div>
              <span className="diary-page-num">i</span>
            </DiaryPage>

            {/* Pages 2..5: Festival Events */}
            {events.map((ev, index) => (
              <DiaryPage
                key={ev.id}
                side={index % 2 === 0 ? 'right' : 'left'}
                className="diary-event-page"
              >
                <div className="diary-entry-header">
                  <span className="diary-entry-num">Entry 0{index + 1}</span>
                  <span className="diary-entry-cat">{ev.category}</span>
                </div>

                <div className="diary-ink-rule" />

                <p className="diary-entry-time">{ev.time}</p>
                <h3 className="diary-entry-title">{ev.title}</h3>
                <p className="diary-entry-venue">✦ {ev.venue}</p>

                <p className="diary-entry-desc">{ev.description}</p>

                <div className="diary-ink-flourish">~ ✦ ~</div>
                <span className="diary-page-num">{index + 1}</span>
              </DiaryPage>
            ))}

            {/* Page 6: Closing Epilogue (Right Spread) */}
            <DiaryPage side="right" className="diary-epilogue-page">
              <div className="diary-header-line">Notes from the Pitch</div>
              <div className="diary-ornament">⚡</div>
              <h3 className="diary-preface-title">The Ink Endures</h3>
              <p className="diary-preface-quote">
                "Every house brings its own voice to the pitch—whether in daring verse, dark lore, sharp wit, or quiet folklore."
              </p>
              <div className="diary-epilogue-signoff">
                <em>— Elysium Literary Guild</em>
              </div>
              <span className="diary-page-num">v</span>
            </DiaryPage>

            {/* Page 7: Hard Back Cover */}
            <div className="diary-cover-page diary-back-cover" data-density="hard">
              <img
                src="/backcover.webp"
                alt="Tom Marvolo Riddle's Diary Back Cover"
                className="diary-cover-img"
                draggable="false"
              />
            </div>
            </HTMLFlipBook>
          </div>
        </div>

        {/* Right Navigation Arrow */}
        <div className="diary-arrow-slot right-slot">
          <button
            type="button"
            className={`diary-nav-arrow right-arrow ${
              pageIndex >= totalPages - 1 ? 'is-disabled' : ''
            }`}
            onClick={handleNext}
            disabled={pageIndex >= totalPages - 1}
            aria-label="Next diary page"
            title="Next Page"
          >
            <span>›</span>
          </button>
        </div>
      </div>

      {/* Subtle Page Counter & Drag Hint */}
      <div className="diary-pagination-bar">
        <span>{getSpreadLabel()}</span>
        <span className="diary-hint-sep">•</span>
        <span>Drag page corners or use arrows</span>
      </div>
    </div>
  );
}
