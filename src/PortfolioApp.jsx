import React, { useEffect, useRef, useState } from 'react';
import { usePortfolioCanvas } from './hooks/usePortfolioCanvas.js';
import { useAudioPlaylist } from './hooks/useAudioPlaylist.js';
import { useAudioAnalyser } from './hooks/useAudioAnalyser.js';
import { HoverTooltip } from './components/HoverTooltip.jsx';
import { ProjectPanel } from './components/ProjectPanel.jsx';
import { AudioPlayerBar } from './components/AudioPlayerBar.jsx';
import { AudioDebugPanel } from './components/AudioDebugPanel.jsx';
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

  const [isDebugOpen, setIsDebugOpen] = useState(false);

  const [scrollFlags, setScrollFlags] = useState({
    canScrollLeft: false,
    canScrollRight: false,
  });

  const [sequenceFlags, setSequenceFlags] = useState({
    isPanelReady: false,
    isPlayerReady: false,
  });

  const audioAnalyserRefHolder = useRef(null);

  const audio = useAudioPlaylist(
    selectedProject,
    sequenceFlags.isPlayerReady,
    0.75,
    () => {
      audioAnalyserRefHolder.current?.();
    }
  );

  const analyser = useAudioAnalyser(audio.audioElement, {
    fftSize: 4096,
    bandCount: 48,
    initialSmoothing: 0.72,
    initialGain: 1.15,
  });

  audioAnalyserRefHolder.current = analyser.ensureAnalyserConnected;

  useEffect(() => {
    if (sceneStateRef.current) {
      sceneStateRef.current.audioAnalysis = analyser.analysisRef;
    }
  }, [analyser.analysisRef, selectedProject]);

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
    audioAnalysisRef: analyser.analysisRef,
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
        backgroundColor: '#0e1116',
      }}
    >
      <style>{`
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

        @keyframes subtleArrowBlink {
          0%, 100% {
            opacity: 0.35;
          }
          50% {
            opacity: 0.85;
          }
        }
      `}</style>
      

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

      <HoverTooltip
        visible={tooltip.visible}
        x={tooltip.x}
        y={tooltip.y}
        tooltip={tooltip}
        isSelected={Boolean(selectedProject)}
      />

      <HeroHeader visible={!selectedProject} />

      <SelectPromptBanner visible={!selectedProject} />

      <AudioDebugPanel
        isOpen={isDebugOpen}
        onToggleOpen={() => setIsDebugOpen((prev) => !prev)}
        analysisRef={analyser.analysisRef}
        smoothing={analyser.smoothing}
        onSmoothingChange={analyser.setSmoothing}
        gain={analyser.gain}
        onGainChange={analyser.setGain}
      />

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

      <ProjectPanel
        project={selectedProject}
        isReady={sequenceFlags.isPanelReady}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

export default PortfolioApp;