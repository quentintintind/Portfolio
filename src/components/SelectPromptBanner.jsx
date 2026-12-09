import React, { useEffect, useState } from 'react';

export function SelectPromptBanner({ visible = true }) {
  const [pulseOpacity, setPulseOpacity] = useState(0.9);

  useEffect(() => {
    let animationFrameId;

    const animatePulse = (time) => {
      // Oscillation nette et lisible entre 0.35 et 1.0
      const sinValue = (Math.sin(time * 0.0045) + 1) / 2;
      setPulseOpacity(0.35 + sinValue * 0.65);
      animationFrameId = requestAnimationFrame(animatePulse);
    };

    animationFrameId = requestAnimationFrame(animatePulse);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        top: '28px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 20,
        pointerEvents: 'none',
        userSelect: 'none',
        fontFamily: '"Jersey 25", sans-serif',
        fontWeight: 400,
        fontStyle: 'normal',
        fontSize: 'clamp(1.15rem, 1.8vw, 1.55rem)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: '#edf0f5',
        opacity: pulseOpacity,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ color: '#d96b27', marginRight: '8px' }}>›</span>
      Sélectionnez un projet
    </div>
  );
}