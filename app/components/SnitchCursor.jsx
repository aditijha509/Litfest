'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function SnitchCursor({ active }) {
  const snitchRef = useRef(null);
  const leftWingRef = useRef(null);
  const rightWingRef = useRef(null);
  const [isPointerFine, setIsPointerFine] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsPointerFine(window.matchMedia('(pointer: fine)').matches);
    }
  }, []);

  useEffect(() => {
    if (!active || !isPointerFine) {
      document.body.classList.remove('snitch-cursor-active');
      return;
    }

    document.body.classList.add('snitch-cursor-active');
    const snitchEl = snitchRef.current;
    const leftWing = leftWingRef.current;
    const rightWing = rightWingRef.current;
    if (!snitchEl || !leftWing || !rightWing) return;

    const ctx = gsap.context(() => {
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

      // Dramatic fly-in from top-right when landing page opens
      const pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 };
      const target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 };
      let time = 0;

      gsap.fromTo(
        snitchEl,
        { autoAlpha: 0, scale: 0.3, x: window.innerWidth * 0.85, y: 80 },
        { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(1.4)' }
      );

      const handleMove = (e) => {
        target.x = e.clientX;
        target.y = e.clientY;
      };

      const handleDown = () => {
        gsap.to(snitchEl, { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1 });
      };

      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mousedown', handleDown);

      // Smooth aerodynamic follow + banking tilt + gentle idle hover
      const tick = () => {
        time += 0.08;
        const dx = target.x - pos.x;
        const dy = target.y - pos.y;

        pos.x += dx * 0.18;
        pos.y += dy * 0.18;

        const hoverY = Math.sin(time) * 3.5;
        const bankAngle = Math.max(-24, Math.min(24, dx * 0.38));

        gsap.set(snitchEl, {
          x: pos.x,
          y: pos.y + hoverY,
          rotation: bankAngle,
        });
      };

      gsap.ticker.add(tick);

      return () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mousedown', handleDown);
        gsap.ticker.remove(tick);
      };
    }, snitchRef);

    return () => {
      document.body.classList.remove('snitch-cursor-active');
      ctx.revert();
    };
  }, [active, isPointerFine]);

  if (!active || !isPointerFine) return null;

  return (
    <div ref={snitchRef} className="snitch-cursor" aria-hidden="true">
      <div className="snitch-cursor-aura" />
      <img
        ref={leftWingRef}
        src="/snitch-wing-left.png"
        alt=""
        className="snitch-layer snitch-wing-left"
        draggable="false"
      />
      <img
        ref={rightWingRef}
        src="/snitch-wing-right.png"
        alt=""
        className="snitch-layer snitch-wing-right"
        draggable="false"
      />
      <img
        src="/snitch-orb.png"
        alt=""
        className="snitch-layer snitch-orb-img"
        draggable="false"
      />
    </div>
  );
}
