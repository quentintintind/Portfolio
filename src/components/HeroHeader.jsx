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
        transform: visible ? 'translateY(0)' : 'translateY(-8px)',
        transition: 'opacity 0.2s ease, transform 0.2s ease',
        userSelect: 'none',
        fontFamily: '"Jersey 25", sans-serif',
        fontWeight: 400,
        fontStyle: 'normal',
      }}
    >
      <p
        className="subtitle"
        style={{
          margin: '0 0 4px 0',
          fontSize: '0.84rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#a9b2c0',
        }}
      >
        3D • Design • Musique
      </p>
      <h1
        className="hero-title"
        style={{
          margin: 0,
          fontSize: 'clamp(1.7rem, 3vw, 2.5rem)',
          lineHeight: 1.05,
          fontWeight: 400,
          color: '#edf0f5',
        }}
      >
        <span
          style={{
            fontFamily: '"Jacquard 24 Charted", system-ui',
            fontSize: '1.35em',
            color: '#d96b27',
            marginRight: '2px',
          }}
        >
          P
        </span>
        ortfolio
      </h1>
    </header>
  );
}