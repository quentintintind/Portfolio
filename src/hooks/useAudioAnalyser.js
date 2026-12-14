import { useCallback, useEffect, useRef, useState } from 'react';
import { SYNC_CONFIG } from '../data/projects.js';
import { createSyncEngine } from '../audio/syncEngine.js';

export function useAudioAnalyser(
  audioElement,
  {
    fftSize = 4096,
    bandCount = 48,
    initialSmoothing = 0.72,
    initialGain = 1.15,
  } = {}
) {
  const [smoothing, setSmoothingState] = useState(initialSmoothing);
  const [gain, setGainState] = useState(initialGain);

  const smoothingRef = useRef(initialSmoothing);
  const gainRef = useRef(initialGain);

  const ctxRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const connectedAudioElRef = useRef(null);
  const freqDataRef = useRef(null);
  const timeDataRef = useRef(null);
  const workerRef = useRef(null);
  const workerBusyRef = useRef(false);
  const rafIdRef = useRef(null);
  const lastFrameTimeRef = useRef(null);

  const syncEngineRef = useRef(null);
  if (!syncEngineRef.current) {
    syncEngineRef.current = createSyncEngine(bandCount);
  }
  const analysisRef = useRef(syncEngineRef.current.state);

  useEffect(() => {
    const worker = new Worker(
      new URL('../audio/audioWorker.js', import.meta.url),
      { type: 'module' }
    );
    workerRef.current = worker;

    worker.onmessage = (e) => {
      workerBusyRef.current = false;
      const ctx = ctxRef.current;
      syncEngineRef.current?.ingestWorkerFrame(
        e.data,
        ctx ? ctx.currentTime : undefined
      );
    };

    worker.onerror = () => {
      workerBusyRef.current = false;
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
      workerBusyRef.current = false;
    };
  }, []);

  const setSmoothing = useCallback((val) => {
    const clamped = Math.max(0, Math.min(0.96, Number(val) || 0));
    smoothingRef.current = clamped;
    setSmoothingState(clamped);
    if (analyserRef.current) {
      analyserRef.current.smoothingTimeConstant = clamped;
    }
  }, []);

  const setGain = useCallback((val) => {
    const clamped = Math.max(0.1, Math.min(4, Number(val) || 1));
    gainRef.current = clamped;
    setGainState(clamped);
  }, []);

  const ensureAnalyserConnected = useCallback(async () => {
    if (!audioElement) return null;

    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return null;

    if (!ctxRef.current) {
      ctxRef.current = new AudioContextCtor();
    }
    const ctx = ctxRef.current;

    if (!analyserRef.current) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = fftSize;
      analyser.smoothingTimeConstant = smoothingRef.current;
      analyserRef.current = analyser;

      freqDataRef.current = new Uint8Array(analyser.frequencyBinCount);
      timeDataRef.current = new Uint8Array(analyser.fftSize);
    }

    if (connectedAudioElRef.current !== audioElement) {
      try {
        if (sourceRef.current) {
          sourceRef.current.disconnect();
        }
        const source = ctx.createMediaElementSource(audioElement);
        source.connect(analyserRef.current);
        analyserRef.current.connect(ctx.destination);
        sourceRef.current = source;
        connectedAudioElRef.current = audioElement;
      } catch {
        // Déjà connecté
      }
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // En attente d'un geste utilisateur
      }
    }

    return analyserRef.current;
  }, [audioElement, fftSize]);

  useEffect(() => {
    if (!audioElement) return;
    const onPlay = () => ensureAnalyserConnected();
    audioElement.addEventListener('play', onPlay);
    audioElement.addEventListener('playing', onPlay);
    return () => {
      audioElement.removeEventListener('play', onPlay);
      audioElement.removeEventListener('playing', onPlay);
    };
  }, [audioElement, ensureAnalyserConnected]);

  useEffect(() => {
    const tick = (now) => {
      rafIdRef.current = requestAnimationFrame(tick);

      const prevNow = lastFrameTimeRef.current ?? now;
      lastFrameTimeRef.current = now;
      const dt = Math.min(Math.max((now - prevNow) / 1000, 0.001), 0.05);

      const analyser = analyserRef.current;
      const ctx = ctxRef.current;
      const freqData = freqDataRef.current;
      const timeData = timeDataRef.current;
      const worker = workerRef.current;
      const engine = syncEngineRef.current;

      const isPlayingAudio =
        Boolean(audioElement) &&
        !audioElement.paused &&
        !audioElement.ended &&
        audioElement.readyState >= 2 &&
        audioElement.currentTime > 0;

      const isAudioLive = Boolean(
        analyser && ctx && ctx.state === 'running' && isPlayingAudio
      );

      if (engine) {
        engine.stepDecay(
          dt,
          isAudioLive,
          ctx ? ctx.currentTime : undefined,
          ctx ? ctx.state : 'uninitialized'
        );
        analysisRef.current = engine.state;
      }

      if (
        isAudioLive &&
        analyser &&
        ctx &&
        freqData &&
        timeData &&
        worker &&
        !workerBusyRef.current
      ) {
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        const freqCopy = new Uint8Array(freqData);
        const timeCopy = new Uint8Array(timeData);

        workerBusyRef.current = true;
        worker.postMessage(
          {
            type: 'analyze',
            audioTime: ctx.currentTime,
            sampleRate: ctx.sampleRate,
            bandCount,
            gain: gainRef.current,
            cooldownSec: SYNC_CONFIG.transientCooldownSec,
            freqBuffer: freqCopy.buffer,
            timeBuffer: timeCopy.buffer,
          },
          [freqCopy.buffer, timeCopy.buffer]
        );
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [audioElement, bandCount]);

  useEffect(() => {
    return () => {
      if (ctxRef.current && typeof ctxRef.current.close === 'function') {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return {
    analysisRef,
    ensureAnalyserConnected,
    smoothing,
    setSmoothing,
    gain,
    setGain,
  };
}