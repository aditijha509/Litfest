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

export default function TomRiddleDiary({ events = [], onReady }) {
  const bookRef = useRef(null);
  const stageRef = useRef(null);
  const audioCtxRef = useRef(null);
  const [pageIndex, setPageIndex] = useState(0);
  const totalPages = 8;

  useEffect(() => {
    if (onReady) onReady();
  }, [onReady]);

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

  // Animate ink appearing softly on pages when flipped
  const animateInkOnPages = useCallback((idx) => {
    if (!stageRef.current || idx <= 0 || idx >= totalPages - 1) return;
    const activePages = stageRef.current.querySelectorAll('.diary-page');
    [idx, idx + 1].forEach((pageNum) => {
      const targetPage = activePages[pageNum - 1];
      if (!targetPage) return;
      const elements = targetPage.querySelectorAll(
        '.diary-entry-header, .diary-entry-time, .diary-entry-title, .diary-entry-venue, .diary-entry-desc, .diary-preface-title, .diary-preface-quote'
      );
      if (elements.length) {
        gsap.fromTo(
          elements,
          { autoAlpha: 0.15, filter: 'blur(3px)', y: 6 },
          {
            autoAlpha: 1,
            filter: 'blur(0px)',
            y: 0,
            stagger: 0.06,
            duration: 0.55,
            ease: 'power2.out',
            clearProps: 'filter',
          }
        );
      }
    });
  }, []);

  const handlePrev = () => {
    if (bookRef.current) {
      bookRef.current.pageFlip().flipPrev();
    }
  };

  const handleNext = () => {
    if (bookRef.current) {
      bookRef.current.pageFlip().flipNext();
    }
  };

  const onFlip = (e) => {
    setPageIndex(e.data);
    playPageTurnSound();
    animateInkOnPages(e.data);
  };

  const getSpreadLabel = () => {
    if (pageIndex === 0) return 'Front Cover • Click or → to Open';
    if (pageIndex >= totalPages - 1) return 'Back Cover • Mischief Managed';
    return `Pages ${pageIndex} – ${Math.min(pageIndex + 1, totalPages - 2)} of ${totalPages - 2}`;
  };

  return (
    <div className="diary-stage" ref={stageRef}>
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
            onFlip={onFlip}
            className="riddle-flipbook"
          >
            {/* Page 0: Hard Front Cover */}
            <div className="diary-cover-page" data-density="hard">
              <img
                src="/diary-cover.png"
                alt="Tom Marvolo Riddle's Diary"
                className="diary-cover-img"
                draggable="false"
              />
            </div>

            {/* Page 1: Inside Front Preface (Left Spread) */}
            <DiaryPage side="left" className="diary-preface-page">
              <div className="diary-watermark">
                <img src="/hallows.png" alt="" className="diary-watermark-img" />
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
              <div className="back-cover-leather">
                <span className="back-cover-emblem">✦</span>
                <span className="back-cover-text">MISCHIEF MANAGED</span>
              </div>
            </div>
          </HTMLFlipBook>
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
