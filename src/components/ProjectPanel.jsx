import React, { useState } from 'react';
import { PROJECT_PANEL_POS } from '../data/projects.js';

function MediaBlock({ block }) {
  const [failed, setFailed] = useState(false);

  if (failed || !block?.url) {
    return (
      <div
        style={{
          padding: '14px',
          borderRadius: '8px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          fontSize: '0.85rem',
          color: '#cbd5e1',
        }}
      >
        Média non trouvé
      </div>
    );
  }

  if (block.type === 'image') {
    return (
      <figure style={{ margin: 0 }}>
        <img
          src={block.url}
          alt={block.caption || block.alt || ''}
          onError={() => setFailed(true)}
          style={{
            width: '100%',
            borderRadius: '8px',
            display: 'block',
            objectFit: 'cover',
          }}
        />
        {block.caption && (
          <figcaption style={{ marginTop: '6px', fontSize: '0.78rem', opacity: 0.72 }}>
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (block.type === 'video') {
    return (
      <figure style={{ margin: 0 }}>
        <video
          src={block.url}
          controls
          onError={() => setFailed(true)}
          style={{
            width: '100%',
            borderRadius: '8px',
            display: 'block',
            background: '#000',
          }}
        />
        {block.caption && (
          <figcaption style={{ marginTop: '6px', fontSize: '0.78rem', opacity: 0.72 }}>
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return null;
}

function ModuleBlock({ block }) {
  return (
    <section
      style={{
        padding: '12px 14px',
        borderRadius: '10px',
        background: 'rgba(255, 255, 255, 0.04)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}
    >
      {block.title && (
        <h3
          style={{
            margin: 0,
            fontSize: '0.86rem',
            fontWeight: 600,
            letterSpacing: '0.02em',
            color: '#f8fafc',
          }}
        >
          {block.title}
        </h3>
      )}
      {block.content && (
        <p
          style={{
            margin: 0,
            fontSize: '0.86rem',
            lineHeight: 1.5,
            color: '#cbd5e1',
            whiteSpace: 'pre-line',
          }}
        >
          {block.content}
        </p>
      )}
    </section>
  );
}

function SkillsBlock({ block }) {
  const items = Array.isArray(block?.items) ? block.items : [];
  if (items.length === 0) return null;

  return (
    <section
      style={{
        padding: '12px 14px',
        borderRadius: '10px',
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <h3
        style={{
          margin: 0,
          fontSize: '0.84rem',
          fontWeight: 600,
          color: '#f8fafc',
        }}
      >
        {block.title || 'Compétences mobilisées'}
      </h3>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
        }}
      >
        {items.map((skill, idx) => (
          <span
            key={`${skill}-${idx}`}
            style={{
              padding: '4px 9px',
              borderRadius: '999px',
              fontSize: '0.76rem',
              lineHeight: 1.2,
              color: '#e2e8f0',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
            }}
          >
            {skill}
          </span>
        ))}
      </div>
    </section>
  );
}

export function ProjectPanel({ project, isReady = false, onClose }) {
  if (!project) return null;

  const isVisible = Boolean(isReady);

  const blocks =
    Array.isArray(project.blocks) && project.blocks.length > 0
      ? project.blocks
      : [{ type: 'text', content: project.description || '' }];

  return (
    <aside
      data-ui-interactive="true"
      aria-hidden={!isVisible}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        position: 'fixed',
        left: PROJECT_PANEL_POS.left,
        top: PROJECT_PANEL_POS.top,
        width: PROJECT_PANEL_POS.width,
        maxHeight: PROJECT_PANEL_POS.maxHeight,
        padding: '20px',
        background: 'rgba(11, 15, 22, 0.9)',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        borderRadius: '12px',
        color: '#f4f6f8',
        zIndex: 25,
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        backdropFilter: 'blur(12px)',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(8px)',
        pointerEvents: isVisible ? 'auto' : 'none',
        transition: 'opacity 3.5s ease, transform 0.55s ease',
      }}
    >
      {/* En-tête : croix en haut à droite bien dégagée du titre, description placée sous le titre */}
      <div
        style={{
          position: 'relative',
          paddingRight: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: '1.2rem',
            lineHeight: 1.25,
            fontWeight: 600,
          }}
        >
          {project.title}
        </h2>

        {project.description && (
          <p
            style={{
              margin: 0,
              fontSize: '0.88rem',
              lineHeight: 1.45,
              color: '#cbd5e1',
            }}
          >
            {project.description}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la description du projet"
          title="Fermer"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '30px',
            height: '30px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            background: 'rgba(255, 255, 255, 0.06)',
            color: '#f4f6f8',
            fontSize: '18px',
            lineHeight: 1,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ×
        </button>
      </div>

      {/* Blocs détaillés */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          paddingRight: '4px',
        }}
      >
        {blocks.map((block, index) => {
          if (block.type === 'module') {
            return (
              <ModuleBlock
                key={`${project.id}-module-${index}`}
                block={block}
              />
            );
          }

          if (block.type === 'skills') {
            return (
              <SkillsBlock
                key={`${project.id}-skills-${index}`}
                block={block}
              />
            );
          }

          if (block.type === 'text') {
            return (
              <p
                key={`${project.id}-text-${index}`}
                style={{
                  margin: 0,
                  fontSize: '0.9rem',
                  lineHeight: 1.5,
                  color: '#e2e8f0',
                  whiteSpace: 'pre-line',
                }}
              >
                {block.content}
              </p>
            );
          }

          return (
            <MediaBlock
              key={`${project.id}-${block.type}-${index}`}
              block={block}
            />
          );
        })}
      </div>

      {/* Bouton pour revenir choisir un autre projet */}
      <div
        style={{
          paddingTop: '10px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            padding: '7px 12px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#f4f6f8',
            fontSize: '0.82rem',
            cursor: 'pointer',
          }}
        >
          Sélectionner un autre projet
        </button>
      </div>
    </aside>
  );
}