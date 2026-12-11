import React, { useState } from 'react';
import { PROJECT_PANEL_POS } from '../data/projects.js';

function MediaBlock({ block }) {
  const [failed, setFailed] = useState(false);

  if (failed || !block?.url) {
    return (
      <div
        style={{
          padding: '12px',
          borderRadius: '2px',
          background: '#252b36',
          border: '1px solid #353d4b',
          fontSize: '0.86rem',
          color: '#a9b2c0',
          fontFamily: '"Jersey 25", sans-serif',
        }}
      >
        Média non trouvé
      </div>
    );
  }

  if (block.type === 'image') {
    return (
      <figure
        style={{
          margin: 0,
          border: '1px solid #353d4b',
          background: '#14171c',
          padding: '6px',
          borderRadius: '2px',
        }}
      >
        <img
          src={block.url}
          alt={block.caption || block.alt || ''}
          onError={() => setFailed(true)}
          style={{
            width: '100%',
            borderRadius: '2px',
            display: 'block',
            objectFit: 'cover',
          }}
        />
        {block.caption && (
          <figcaption
            style={{
              marginTop: '6px',
              fontSize: '0.8rem',
              color: '#a9b2c0',
              fontFamily: '"Jersey 25", sans-serif',
            }}
          >
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (block.type === 'video') {
    return (
      <figure
        style={{
          margin: 0,
          border: '1px solid #353d4b',
          background: '#14171c',
          padding: '6px',
          borderRadius: '2px',
        }}
      >
        <video
          src={block.url}
          controls
          onError={() => setFailed(true)}
          style={{
            width: '100%',
            borderRadius: '2px',
            display: 'block',
            background: '#000',
          }}
        />
        {block.caption && (
          <figcaption
            style={{
              marginTop: '6px',
              fontSize: '0.8rem',
              color: '#a9b2c0',
              fontFamily: '"Jersey 25", sans-serif',
            }}
          >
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
        padding: '10px 12px',
        borderRadius: '2px',
        background: '#252b36',
        border: '1px solid #353d4b',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
      }}
    >
      {block.title && (
        <h3
          style={{
            margin: 0,
            fontSize: '0.9rem',
            fontWeight: 400,
            letterSpacing: '0.04em',
            color: '#d96b27',
            textTransform: 'uppercase',
          }}
        >
          {block.title}
        </h3>
      )}
      {block.content && (
        <p
          style={{
            margin: 0,
            fontSize: '0.88rem',
            lineHeight: 1.4,
            color: '#edf0f5',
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
        padding: '10px 12px',
        borderRadius: '2px',
        background: '#252b36',
        border: '1px solid #353d4b',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}
    >
      <h3
        style={{
          margin: 0,
          fontSize: '0.86rem',
          fontWeight: 400,
          color: '#a9b2c0',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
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
              padding: '3px 7px',
              borderRadius: '2px',
              fontSize: '0.8rem',
              lineHeight: 1.2,
              color: '#edf0f5',
              background: '#14171c',
              border: '1px solid #353d4b',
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

  // Extraction de la lettrine sur le titre du projet
  const rawTitle = project.title || '';
  const firstLetter = rawTitle.charAt(0);
  const restOfTitle = rawTitle.slice(1);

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
        padding: '18px',
        background: '#1b2028',
        border: '1px solid #8d96a5',
        borderRadius: '2px',
        color: '#edf0f5',
        fontFamily: '"Jersey 25", sans-serif',
        fontWeight: 400,
        fontStyle: 'normal',
        zIndex: 25,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(6px)',
        pointerEvents: isVisible ? 'auto' : 'none',
        transition: 'opacity 0.35s ease, transform 0.35s ease',
      }}
    >
      {/* En-tête : titre avec lettrine Jacquard 24 Charted et bouton d'action brut */}
      <div
        style={{
          position: 'relative',
          paddingRight: '36px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          borderBottom: '1px solid #353d4b',
          paddingBottom: '10px',
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: '1.25rem',
            lineHeight: 1.2,
            fontWeight: 400,
            color: '#edf0f5',
          }}
        >
          {firstLetter && (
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
          )}
          {restOfTitle}
        </h2>

        {project.description && (
          <p
            style={{
              margin: 0,
              fontSize: '0.88rem',
              lineHeight: 1.4,
              color: '#a9b2c0',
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
            width: '28px',
            height: '28px',
            borderRadius: '2px',
            border: '1px solid #8d96a5',
            background: '#252b36',
            color: '#edf0f5',
            fontSize: '16px',
            lineHeight: 1,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"Jersey 25", sans-serif',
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
          gap: '10px',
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
                  lineHeight: 1.45,
                  color: '#edf0f5',
                  whiteSpace: 'pre-line',
                }}
              >
                {block.content}
              </p>
            );
          }
          if (block.type === 'video') {
            return (
              <figure
                style={{
                  margin: 0,
                  border: '1px solid #353d4b',
                  background: '#14171c',
                  padding: '6px',
                  borderRadius: '2px',
                }}
              >
                <video
                  src={block.url}
                  controls
                  muted
                  playsInline
                  onError={() => setFailed(true)}
                  style={{
                    width: '100%',
                    borderRadius: '2px',
                    display: 'block',
                    background: '#000',
                  }}
                />
                {block.caption && (
                  <figcaption
                    style={{
                      marginTop: '6px',
                      fontSize: '0.8rem',
                      color: '#a9b2c0',
                      fontFamily: '"Jersey 25", sans-serif',
                    }}
                  >
                    {block.caption}
                  </figcaption>
                )}
              </figure>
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

      {/* Bouton bas de panneau */}
      <div
        style={{
          paddingTop: '10px',
          borderTop: '1px solid #353d4b',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            padding: '5px 10px',
            borderRadius: '2px',
            border: '1px solid #8d96a5',
            background: '#252b36',
            color: '#edf0f5',
            fontSize: '0.84rem',
            cursor: 'pointer',
            fontFamily: '"Jersey 25", sans-serif',
          }}
        >
          Sélectionner un autre projet
        </button>
      </div>
    </aside>
  );
}