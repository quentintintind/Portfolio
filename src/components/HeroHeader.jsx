import React from 'react';

export function HeroHeader({ visible = true }) {
  return (
    <header
      id="home"
      className="hero"
      style={{
        position: 'fixed',
        top: '28px',
        left: '32px',
        zIndex: 15,
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(-10px)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
        userSelect: 'none',
      }}
    >
      <p
        className="subtitle"
        style={{
          margin: '0 0 4px 0',
          fontSize: '0.82rem',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          opacity: 0.72,
        }}
      >
        3D • Design • Musique
      </p>
      <h1
        style={{
          margin: 0,
          fontSize: 'clamp(1.6rem, 3vw, 2.4rem)',
          lineHeight: 1.05,
          fontWeight: 700,
        }}
      >
        Portfolio
      </h1>
    </header>
  );
}