import React from 'react';
import { PROJECTS } from '../data/projects.js';

function resolveHoveredProject(project, tooltip) {
  if (project && (project.title || project.description || project.skills)) {
    return project;
  }

  const candidate = tooltip?.project || tooltip?.data || tooltip?.item || null;
  if (candidate && (candidate.title || candidate.description || candidate.skills)) {
    return candidate;
  }

  const rawId = tooltip?.projectId ?? tooltip?.id ?? candidate?.id ?? null;
  if (rawId != null) {
    const byId = PROJECTS.find((p) => String(p.id) === String(rawId));
    if (byId) return byId;
  }

  const rawTitle =
    tooltip?.title ??
    tooltip?.name ??
    tooltip?.label ??
    tooltip?.text ??
    candidate?.title ??
    candidate?.name ??
    null;

  if (typeof rawTitle === 'string' && rawTitle.trim()) {
    const needle = rawTitle.trim().toLowerCase();
    const byTitle = PROJECTS.find(
      (p) =>
        p.title.toLowerCase() === needle ||
        p.title.toLowerCase().includes(needle)
    );
    if (byTitle) return byTitle;
  }

  return null;
}

export function HoverTooltip({
  visible,
  x,
  y,
  project = null,
  tooltip = null,
  isSelected = false,
  hasSelection = false,
  selectedProject = null,
  disabled = false,
}) {
  const isLocked = Boolean(
    disabled || isSelected || hasSelection || selectedProject
  );

  if (!visible || isLocked) return null;

  const resolvedProject = resolveHoveredProject(project, tooltip);
  const topSkills = Array.isArray(resolvedProject?.skills)
    ? resolvedProject.skills.slice(0, 2)
    : [];

  const descSource =
    resolvedProject?.shortDescription || resolvedProject?.description || '';
  const shortDesc =
    descSource.length > 105
      ? `${descSource.slice(0, 102).trimEnd()}…`
      : descSource;

  return (
    <div
      style={{
        position: 'fixed',
        left: x + 14,
        top: y + 14,
        maxWidth: '280px',
        pointerEvents: 'none',
        background: '#1b2028',
        color: '#edf0f5',
        border: '1px solid #8d96a5',
        borderRadius: '2px',
        padding: '7px 10px',
        fontSize: '13px',
        lineHeight: 1.3,
        fontFamily: '"Jersey 25", sans-serif',
        fontWeight: 400,
        fontStyle: 'normal',
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        {resolvedProject?.title ? (
          <span style={{ fontSize: '14px', color: '#edf0f5' }}>
            {resolvedProject.title}
          </span>
        ) : null}
        <span
          style={{
            color: '#d96b27',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            marginLeft: resolvedProject?.title ? 0 : undefined,
          }}
        >
          › ouvrir ?
        </span>
      </div>

      {topSkills.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {topSkills.map((skill, idx) => (
            <span
              key={`${skill}-${idx}`}
              style={{
                padding: '1px 5px',
                borderRadius: '2px',
                fontSize: '11px',
                color: '#d96b27',
                background: '#252b36',
                border: '1px solid #353d4b',
              }}
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {shortDesc && (
        <p
          style={{
            margin: 0,
            fontSize: '12px',
            lineHeight: 1.32,
            color: '#a9b2c0',
          }}
        >
          {shortDesc}
        </p>
      )}
    </div>
  );
}