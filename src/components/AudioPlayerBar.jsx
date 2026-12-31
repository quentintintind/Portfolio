import React, { useState } from 'react';
import { AUDIO_PLAYER_POS } from '../data/projects.js';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function AudioPlayerBar({
  isReady = true,
  defaultCompact = true,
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
  const [isCompact, setIsCompact] = useState(defaultCompact);

  if (!isReady || (!currentTrack && !hasError)) return null;

  const stopEvent = (e) => {
    e.stopPropagation();
  };

  const trackTitle = currentTrack ? currentTrack.title : 'Piste audio';
  const trackArtist = currentTrack ? currentTrack.artist : '';

  if (isCompact) {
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
          maxWidth: '280px',
          padding: '6px 10px',
          background: '#1b2028',
          border: '1px solid #8d96a5',
          borderRadius: '2px',
          color: '#edf0f5',
          fontFamily: '"Jersey 25", sans-serif',
          fontWeight: 400,
          fontStyle: 'normal',
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: '0.82rem',
              lineHeight: 1.1,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {trackTitle}
          </div>
          {trackArtist && (
            <div
              style={{
                fontSize: '0.72rem',
                lineHeight: 1.1,
                color: '#d96b27',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {trackArtist}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Lecture'}
            style={{
              ...compactBtnStyle,
              borderColor: '#d96b27',
              color: '#d96b27',
            }}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>

          {playlist.length > 1 && (
            <button
              type="button"
              onClick={onNext}
              aria-label="Piste suivante"
              style={compactBtnStyle}
            >
              ››
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsCompact(false)}
            aria-label="Agrandir le lecteur"
            title="Mode complet"
            style={compactBtnStyle}
          >
            ▴
          </button>
        </div>
      </div>
    );
  }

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
        padding: '14px 16px',
        background: '#1b2028',
        border: '1px solid #8d96a5',
        borderRadius: '2px',
        color: '#edf0f5',
        fontFamily: '"Jersey 25", sans-serif',
        fontWeight: 400,
        fontStyle: 'normal',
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
          alignItems: 'flex-start',
          gap: '10px',
          borderBottom: '1px solid #353d4b',
          paddingBottom: '6px',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 400,
              fontSize: '1rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {trackTitle}
          </div>
          <div style={{ fontSize: '0.84rem', color: '#d96b27' }}>
            {trackArtist}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <span
            style={{
              fontSize: '0.8rem',
              color: '#a9b2c0',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={() => setIsCompact(true)}
            aria-label="Réduire le lecteur"
            title="Mode réduit"
            style={compactBtnStyle}
          >
            ▾
          </button>
        </div>
      </div>

      {hasError ? (
        <div style={{ fontSize: '0.85rem', color: '#d65a5a' }}>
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
            style={{ width: '100%', accentColor: '#d96b27', cursor: 'pointer' }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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
                  borderColor: '#d96b27',
                  color: '#d96b27',
                  fontWeight: 400,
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
                fontSize: '0.8rem',
                color: '#a9b2c0',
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
                style={{ width: '78px', accentColor: '#d96b27', cursor: 'pointer' }}
              />
            </label>
          </div>
        </>
      )}

      {playlist.length > 1 && (
        <div
          style={{
            borderTop: '1px solid #353d4b',
            paddingTop: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '3px',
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
                  borderRadius: '2px',
                  border: active ? '1px solid #d96b27' : '1px solid transparent',
                  cursor: 'pointer',
                  fontFamily: '"Jersey 25", sans-serif',
                  fontSize: '0.82rem',
                  background: active ? '#282423' : 'transparent',
                  color: active ? '#d96b27' : '#edf0f5',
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
                <span style={{ color: '#a9b2c0', marginLeft: '8px', flexShrink: 0 }}>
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
  background: '#252b36',
  color: '#edf0f5',
  border: '1px solid #8d96a5',
  borderRadius: '2px',
  padding: '4px 9px',
  cursor: 'pointer',
  fontFamily: '"Jersey 25", sans-serif',
  fontSize: '0.82rem',
};

const compactBtnStyle = {
  ...btnStyle,
  padding: '2px 6px',
  fontSize: '0.75rem',
  lineHeight: 1.1,
};