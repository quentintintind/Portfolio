import React, { useEffect, useRef, useState } from 'react';
import { usePortfolioCanvas } from './hooks/usePortfolioCanvas.js';
import { useAudioPlaylist } from './hooks/useAudioPlaylist.js';
import { HoverTooltip } from './components/HoverTooltip.jsx';
import { ProjectPanel } from './components/ProjectPanel.jsx';
import { AudioPlayerBar } from './components/AudioPlayerBar.jsx';
import { HeroHeader } from './components/HeroHeader.jsx';
import { SelectPromptBanner } from './components/SelectPromptBanner.jsx';

import {
  SCROLL_MIN_X,
  SCROLL_MAX_X,
  SCROLL_SENSITIVITY,
  SCROLL_STEP,
} from './data/projects.js';

export function PortfolioApp() {
  const containerRef = useRef(null);
  const sceneStateRef = useRef(null);

  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
  });

  const [selectedProject, setSelectedProject] = useState(null);
  const selectedIdRef = useRef(null);

  const [scrollFlags, setScrollFlags] = useState({
    canScrollLeft: false,
    canScrollRight: false,
  });

  const [sequenceFlags, setSequenceFlags] = useState({
    isPanelReady: false,
    isPlayerReady: false,
  });

  const audio = useAudioPlaylist(selectedProject,sequenceFlags.isPlayerReady);

  // Synchronise la ref avec l'état React et réinitialise la séquence à chaque sélection/fermeture
  useEffect(() => {
    selectedIdRef.current = selectedProject ? selectedProject.id : null;
    setSequenceFlags({
      isPanelReady: false,
      isPlayerReady: false,
    });
  }, [selectedProject]);

  usePortfolioCanvas({
    containerRef,
    selectedIdRef,
    onSelectProject: setSelectedProject,
    onTooltipChange: setTooltip,
    scrollStateRef: sceneStateRef,
    onScrollStateChange: setScrollFlags,
    onSequenceStateChange: setSequenceFlags,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (selectedIdRef.current !== null || !sceneStateRef.current) return;
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const nextX =
        sceneStateRef.current.scrollTargetX - delta * SCROLL_SENSITIVITY;
      sceneStateRef.current.scrollTargetX = Math.max(
        SCROLL_MIN_X,
        Math.min(SCROLL_MAX_X, nextX)
      );
    };

    el.addEventListener('wheel', handleWheel, { passive: true });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const nudgeScroll = (dir) => {
    if (selectedProject !== null || !sceneStateRef.current) return;
    const nextX = sceneStateRef.current.scrollTargetX + dir * SCROLL_STEP;
    sceneStateRef.current.scrollTargetX = Math.max(
      SCROLL_MIN_X,
      Math.min(SCROLL_MAX_X, nextX)
    );
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: '100vw',
        height: '100vh',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes subtleArrowBlink {
          0%, 100% {
            opacity: 0.22;
            transform: translateY(-50%) scale(1);
          }
          50% {
            opacity: 0.62;
            transform: translateY(-50%) scale(1.06);
          }
        }
        .portfolio-container {
            width: 100vw;
            height: 100vh;
            position: relative;
            overflow: hidden;
            font-family: "Jersey 25", sans-serif;
            font-weight: 400;
            font-style: normal;
          }

          @keyframes subtleArrowBlink {
            0%, 100% {
              opacity: 0.35;
            }
            50% {
              opacity: 0.85;
            }
          }

          .portfolio-scroll-arrow {
            position: fixed;
            top: 50%;
            transform: translateY(-50%);
            z-index: 20;
            width: 38px;
            height: 38px;
            border-radius: 2px;
            border: 1px solid #8d96a5;
            background: #1b2028;
            color: #d96b27;
            font-family: "Jersey 25", sans-serif;
            font-size: 20px;
            line-height: 1;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: subtleArrowBlink 2.2s ease-in-out infinite;
          }

          .portfolio-scroll-arrow--left {
            left: 20px;
          }

          .portfolio-scroll-arrow--right {
            right: 20px;
          }
      `}</style>

      {/* Flèche gauche : visible s'il y a des jewel cases vers la gauche */}
      {!selectedProject && scrollFlags.canScrollLeft && (
        <button
          type="button"
          aria-label="Défiler vers la gauche"
          onClick={() => nudgeScroll(1)}
          className="portfolio-scroll-arrow"
          style={{ left: '20px' }}
        >
          ‹
        </button>
      )}

      {/* Flèche droite : visible s'il y a des jewel cases vers la droite */}
      {!selectedProject && scrollFlags.canScrollRight && (
        <button
          type="button"
          aria-label="Défiler vers la droite"
          onClick={() => nudgeScroll(-1)}
          className="portfolio-scroll-arrow"
          style={{ right: '20px' }}
        >
          ›
        </button>
      )}

      {/* Tooltip au survol */}
      {/* Tooltip au survol */}
      <HoverTooltip
        visible={tooltip.visible}
        x={tooltip.x}
        y={tooltip.y}
        tooltip={tooltip}
        isSelected={Boolean(selectedProject)}
      />

      {/* Titre du portfolio */}
      <HeroHeader visible={!selectedProject} />

      {/* Bandeau clignotant en haut pour inviter à choisir un projet */}
      <SelectPromptBanner visible={!selectedProject} />

      {/* Lecteur audio & playlist lié au projet sélectionné */}
      <AudioPlayerBar
        isReady={sequenceFlags.isPlayerReady}
        currentTrack={audio.currentTrack}
        playlist={audio.playlist}
        currentIndex={audio.currentIndex}
        isPlaying={audio.isPlaying}
        currentTime={audio.currentTime}
        duration={audio.duration}
        volume={audio.volume}
        hasError={audio.hasError}
        onTogglePlay={audio.togglePlay}
        onSeek={audio.seekTo}
        onVolumeChange={audio.setVolume}
        onPlayTrackAt={audio.playTrackAt}
        onNext={audio.nextTrack}
        onPrev={audio.prevTrack}
      />

      {/* Panneau projet au clic */}
      <ProjectPanel
        project={selectedProject}
        isReady={sequenceFlags.isPanelReady}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

export default PortfolioApp;