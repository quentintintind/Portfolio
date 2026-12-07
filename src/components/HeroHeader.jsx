import React from 'react';

export function HeroHeader({ visible = true }) {
  const titleText = 'Quentin Delaveaud';
  const firstLetter = titleText.charAt(0);
  const restOfTitle = titleText.slice(1);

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
        Code, 3D &amp; Sound
      </p>

      <h1
        className="hero-title"
        style={{
          margin: 0,
          fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)',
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
          {firstLetter}
        </span>
        {restOfTitle}
      </h1>

      <div
        style={{
          marginTop: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          fontSize: '0.88rem',
          lineHeight: 1.35,
          color: '#edf0f5',
          background: 'rgba(27, 32, 40, 0.88)',
          border: '1px solid #8d96a5',
          borderRadius: '2px',
          padding: '6px 9px',
          width: 'fit-content',
        }}
      >
        <span style={{ color: '#d96b27' }}>Lyon</span>
        <a
          href="mailto:quentin.delaveaud@gmail.com"
          style={{
            color: '#edf0f5',
            textDecoration: 'none',
            pointerEvents: 'auto',
          }}
        >
          quentin.delaveaud@gmail.com
        </a>
        <a
          href="tel:+33783604045"
          style={{
            color: '#a9b2c0',
            textDecoration: 'none',
            pointerEvents: 'auto',
          }}
        >
          07 83 60 40 45
        </a>
      </div>
    </header>
  );
}