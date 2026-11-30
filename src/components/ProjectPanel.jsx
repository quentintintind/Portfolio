import React, { useEffect, useState } from 'react';

function MediaBlock({ block, title }) {
  const [hasError, setHasError] = useState(!block.url);

  useEffect(() => {
    setHasError(!block.url);
  }, [block.url, block.type]);

  const fallbackStyle = {
    padding: '14px',
    borderRadius: '10px',
    background: 'rgba(255, 255, 255, 0.04)',
    border: '1px dashed rgba(255, 255, 255, 0.2)',
    color: 'rgba(243, 246, 250, 0.65)',
    fontSize: '0.85rem',
    textAlign: 'center',
  };

  if (hasError) {
    return (
      <div style={{ margin: '14px 0' }}>
        <div style={fallbackStyle}>Média non trouvé</div>
        {block.caption && (
          <p style={{ fontSize: '0.78rem', opacity: 0.6, marginTop: '6px' }}>
            {block.caption}
          </p>
        )}
      </div>
    );
  }

  return (
    <figure style={{ margin: '14px 0' }}>
      {block.type === 'video' ? (
        <video
          src={block.url}
          controls
          playsInline
          preload="metadata"
          onError={() => setHasError(true)}
          style={{
            width: '100%',
            borderRadius: '10px',
            display: 'block',
            background: '#000',
          }}
        />
      ) : (
        <img
          src={block.url}
          alt={block.caption || title}
          onError={() => setHasError(true)}
          style={{
            width: '100%',
            borderRadius: '10px',
            display: 'block',
            objectFit: 'cover',
          }}
        />
      )}
      {block.caption && (
        <figcaption
          style={{
            fontSize: '0.8rem',
            opacity: 0.68,
            marginTop: '6px',
            fontStyle: 'italic',
          }}
        >
          {block.caption}
        </figcaption>
      )}
    </figure>
  );
}

export function ProjectPanel({ project, onClose }) {
  if (!project) return null;

  const hasBlocks = Array.isArray(project.blocks) && project.blocks.length > 0;

  return (
    <aside
      style={{
        position: 'fixed',
        top: '24px',
        right: '24px',
        bottom: '24px',
        width: 'min(380px, calc(100vw - 48px))',
        padding: '24px',
        background: 'rgba(10, 15, 24, 0.82)',
        border: '1px solid rgba(0, 240, 255, 0.28)',
        borderRadius: '16px',
        color: '#f3f6fa',
        backdropFilter: 'blur(12px)',
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '16px',
      }}
    >
      <div
        style={{
          overflowY: 'auto',
          paddingRight: '4px',
          flex: 1,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <span
            style={{
              fontSize: '11px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#00f0ff',
            }}
          >
            Projet sélectionné
          </span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              borderRadius: '8px',
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            Fermer
          </button>
        </div>

        <h2 style={{ fontSize: '1.6rem', marginBottom: '12px' }}>
          {project.title}
        </h2>

        {hasBlocks ? (
          project.blocks.map((block, index) => {
            if (block.type === 'text') {
              return (
                <p
                  key={index}
                  style={{
                    lineHeight: 1.6,
                    opacity: 0.88,
                    fontSize: '0.95rem',
                    marginBottom: '12px',
                  }}
                >
                  {block.content}
                </p>
              );
            }

            if (block.type === 'image' || block.type === 'video') {
              return (
                <MediaBlock key={index} block={block} title={project.title} />
              );
            }

            return null;
          })
        ) : (
          <p style={{ lineHeight: 1.6, opacity: 0.88, fontSize: '0.95rem' }}>
            {project.description}
          </p>
        )}
      </div>

      <p style={{ fontSize: '12px', opacity: 0.55, margin: 0 }}>
        Clique sur une autre pochette ou dans le vide pour revenir.
      </p>
    </aside>
  );
}