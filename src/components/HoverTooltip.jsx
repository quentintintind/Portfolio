import React from 'react';

export function HoverTooltip({ visible, x, y }) {
  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        left: x + 14,
        top: y + 14,
        pointerEvents: 'none',
        background: '#1b2028',
        color: '#edf0f5',
        border: '1px solid #8d96a5',
        borderRadius: '2px',
        padding: '4px 9px',
        fontSize: '13px',
        fontFamily: '"Jersey 25", sans-serif',
        fontWeight: 400,
        fontStyle: 'normal',
        zIndex: 20,
      }}
    >
      <span style={{ color: '#d96b27' }}>›</span> ouvrir ?
    </div>
  );
}