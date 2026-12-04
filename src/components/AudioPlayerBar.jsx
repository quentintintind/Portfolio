import React from 'react';
import { AUDIO_PLAYER_POS } from '../data/projects.js';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function AudioPlayerBar({
  isReady = true,
  currentTrack,
  playlist,
  currentIndex,
  isPlaying,
  currentTime,
  duration,
  volume,
  hasError,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onPlayTrackAt,
  onNext,
  onPrev,
}) {
  if (!isReady || (!currentTrack && !hasError)) return null;

  const stopEvent = (e) => {
    e.stopPropagation();
  };

  return (
    <div
      data-ui-interactive="true"
      onClick={stopEvent}
      onMouseDown={stopEvent}
      onPointerDown={stopEvent}
      style={{
        position: 'fixed',
        right: AUDIO_PLAYER_POS.right,
        bottom: AUDIO_PLAYER_POS.bottom,
        width: AUDIO_PLAYER_POS.width,
        padding: '16px 18px',
        background: 'rgba(10, 15, 24, 0.88)',
        border: '1px solid rgba(0, 240, 255, 0.32)',
        borderRadius: '14px',
        color: '#f3f6fa',
        backdropFilter: 'blur(12px)',
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '12px',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 600,
              fontSize: '0.98rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {currentTrack ? currentTrack.title : 'Piste audio'}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#00f0ff', opacity: 0.9 }}>
            {currentTrack ? currentTrack.artist : ''}
          </div>
        </div>

        <span
          style={{
            fontSize: '0.78rem',
            opacity: 0.75,
            fontVariantNumeric: 'tabular-nums',
            flexShrink: 0,
          }}
        >
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      {hasError ? (
        <div style={{ fontSize: '0.82rem', color: '#ff7b7b' }}>
          Fichier audio introuvable ou non chargeable.
        </div>
      ) : (
        <>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            onChange={(e) => onSeek(Number(e.target.value))}
            onPointerDown={stopEvent}
            onMouseDown={stopEvent}
            aria-label="Position dans le morceau"
            style={{ width: '100%', accentColor: '#00f0ff', cursor: 'pointer' }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {playlist.length > 1 && (
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Piste précédente"
                  style={btnStyle}
                >
                  ‹‹
                </button>
              )}

              <button
                type="button"
                onClick={onTogglePlay}
                style={{
                  ...btnStyle,
                  padding: '5px 12px',
                  borderColor: 'rgba(0, 240, 255, 0.45)',
                  color: '#00f0ff',
                  fontWeight: 600,
                }}
              >
                {isPlaying ? 'Pause' : 'Lecture'}
              </button>

              {playlist.length > 1 && (
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Piste suivante"
                  style={btnStyle}
                >
                  ››
                </button>
              )}
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.78rem',
                opacity: 0.85,
              }}
            >
              <span>Vol</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                onPointerDown={stopEvent}
                onMouseDown={stopEvent}
                aria-label="Volume"
                style={{ width: '78px', accentColor: '#00f0ff', cursor: 'pointer' }}
              />
            </label>
          </div>
        </>
      )}

      {playlist.length > 1 && (
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            maxHeight: '110px',
            overflowY: 'auto',
          }}
        >
          {playlist.map((track, idx) => {
            const active = idx === currentIndex;
            return (
              <button
                key={`${track.url}-${idx}`}
                type="button"
                onClick={() => onPlayTrackAt(idx)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                  textAlign: 'left',
                  padding: '5px 8px',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  background: active ? 'rgba(0, 240, 255, 0.16)' : 'transparent',
                  color: active ? '#00f0ff' : '#f3f6fa',
                }}
              >
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {idx + 1}. {track.title}
                </span>
                <span style={{ opacity: 0.7, marginLeft: '8px', flexShrink: 0 }}>
                  {track.artist}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const btnStyle = {
  background: 'rgba(255, 255, 255, 0.08)',
  color: '#f3f6fa',
  border: '1px solid rgba(255, 255, 255, 0.18)',
  borderRadius: '8px',
  padding: '4px 9px',
  cursor: 'pointer',
  fontSize: '0.8rem',
};