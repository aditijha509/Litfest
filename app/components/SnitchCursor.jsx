'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function SnitchCursor({ active }) {
  const snitchRef = useRef(null);
  const leftWingRef = useRef(null);
  const rightWingRef = useRef(null);
  const [isPointerFine, setIsPointerFine] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsPointerFine(window.matchMedia('(pointer: fine)').matches);
    }
  }, []);

  useEffect(() => {
    if (!active) {
      document.body.classList.remove('snitch-cursor-active');
      return;
    }

    if (isPointerFine) {
      document.body.classList.add('snitch-cursor-active');
    } else {
      document.body.classList.remove('snitch-cursor-active');
    }

    const snitchEl = snitchRef.current;
    const leftWing = leftWingRef.current;
    const rightWing = rightWingRef.current;
    if (!snitchEl || !leftWing || !rightWing) return;

    const cleanups = [];

    const ctx = gsap.context(() => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };

      if (prefersReduced) {
        gsap.set(snitchEl, { autoAlpha: 1, scale: 1, x: pos.x, y: pos.y, rotation: 0 });
        if (isPointerFine) {
          const setX = gsap.quickSetter(snitchEl, 'x', 'px');
          const setY = gsap.quickSetter(snitchEl, 'y', 'px');
          const handleMove = (e) => {
            setX(e.clientX);
            setY(e.clientY);
          };
          window.addEventListener('mousemove', handleMove, { passive: true });
          cleanups.push(() => window.removeEventListener('mousemove', handleMove));
        }
        return;
      }

      // Rapid wing flapping around each wing's socket on the orb
      gsap.to(leftWing, {
        rotation: -28,
        scaleY: 0.34,
        duration: 0.085,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to(rightWing, {
        rotation: 28,
        scaleY: 0.34,
        duration: 0.085,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      const target = { x: pos.x, y: pos.y };
      let time = 0;
      let lastTapTime = 0;

      // Dramatic fly-in from top-right when landing page opens
      gsap.fromTo(
        snitchEl,
        { autoAlpha: 0, scale: 0.3, x: window.innerWidth * 0.85, y: 80 },
        { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(1.4)' }
      );

      if (isPointerFine) {
        // Desktop: follow mouse cursor with reused quickTo tweens and aerodynamic banking
        const xTo = gsap.quickTo(snitchEl, 'x', { duration: 0.22, ease: 'power3.out' });
        const yTo = gsap.quickTo(snitchEl, 'y', { duration: 0.22, ease: 'power3.out' });
        const rotTo = gsap.quickTo(snitchEl, 'rotation', { duration: 0.28, ease: 'power3.out' });
        let lastX = pos.x;
        let settleTimer;

        const handleMove = (e) => {
          const dx = e.clientX - lastX;
          lastX = e.clientX;
          xTo(e.clientX);
          yTo(e.clientY);
          rotTo(Math.max(-24, Math.min(24, dx * 0.6)));
          clearTimeout(settleTimer);
          settleTimer = setTimeout(() => rotTo(0), 120);
        };

        const handleDown = () => {
          gsap.to(snitchEl, { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1, overwrite: 'auto' });
        };

        window.addEventListener('mousemove', handleMove, { passive: true });
        window.addEventListener('mousedown', handleDown, { passive: true });

        cleanups.push(() => {
          clearTimeout(settleTimer);
          window.removeEventListener('mousemove', handleMove);
          window.removeEventListener('mousedown', handleDown);
        });
      } else {
        // Mobile / Touch: graceful autonomous patrol + swoop to any tap!
        const setX = gsap.quickSetter(snitchEl, 'x', 'px');
        const setY = gsap.quickSetter(snitchEl, 'y', 'px');
        const setRot = gsap.quickSetter(snitchEl, 'rotation', 'deg');

        const handleTouch = (e) => {
          const touch = e.touches?.[0] || e;
          if (touch && typeof touch.clientX === 'number') {
            target.x = touch.clientX;
            target.y = touch.clientY - 24;
            lastTapTime = Date.now();
            gsap.fromTo(
              snitchEl,
              { scale: 1.25 },
              { scale: 1, duration: 0.35, ease: 'back.out(1.7)', overwrite: 'auto' }
            );
          }
        };

        window.addEventListener('touchstart', handleTouch, { passive: true });
        window.addEventListener('pointerdown', handleTouch, { passive: true });

        const tickMobile = () => {
          time += 0.032;
          const now = Date.now();

          // After 2.2s idle since last tap, patrol in a figure-8 arc across the viewport
          if (now - lastTapTime > 2200) {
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

          setX(pos.x);
          setY(pos.y + hoverY);
          setRot(bankAngle);
        };

        gsap.ticker.add(tickMobile);

        cleanups.push(() => {
          window.removeEventListener('touchstart', handleTouch);
          window.removeEventListener('pointerdown', handleTouch);
          gsap.ticker.remove(tickMobile);
        });
      }
    }, snitchRef);

    return () => {
      document.body.classList.remove('snitch-cursor-active');
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [active, isPointerFine]);

  if (!active) return null;

  return (
    <div
      ref={snitchRef}
      className={`snitch-cursor ${!isPointerFine ? 'snitch-mobile' : ''}`}
      aria-hidden="true"
    >
      <div className="snitch-cursor-aura" />
      <img
        ref={leftWingRef}
        src="/snitch-wing-left.webp"
        alt=""
        className="snitch-layer snitch-wing-left"
        draggable="false"
      />
      <img
        ref={rightWingRef}
        src="/snitch-wing-right.webp"
        alt=""
        className="snitch-layer snitch-wing-right"
        draggable="false"
      />
      <img
        src="/snitch-orb.webp"
        alt=""
        className="snitch-layer snitch-orb-img"
        draggable="false"
      />
    </div>
  );
}
