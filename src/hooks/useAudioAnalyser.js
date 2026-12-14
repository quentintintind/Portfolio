import { useCallback, useEffect, useRef, useState } from 'react';

const MIN_FREQ = 20;
const MAX_FREQ = 20000;
const MIN_VIS_OSC_HZ = 1.5;
const MAX_VIS_OSC_HZ = 18.0;

export function createEmptyAnalysis(bandCount = 48) {
  return {
    logBands: new Float32Array(bandCount),
    freqCenters: new Float32Array(bandCount),
    bands: {
      sub: 0,
      bass: 0,
      lowMid: 0,
      highMid: 0,
      treble: 0,
      rms: 0,
      peak: 0,
    },
    peakFreq: {
      hz: 0,
      amp: 0,
      oscHz: MIN_VIS_OSC_HZ,
      phase: 0,
    },
    meta: {
      sampleRate: 44100,
      fftSize: 4096,
      binCount: 2048,
      contextState: 'uninitialized',
      dominantFreq: 0,
      isActive: false,
    },
  };
}

function computeBandEnergy(byteData, sampleRate, fftSize, lowHz, highHz, gain) {
  const nyquist = sampleRate / 2;
  const binCount = byteData.length;
  const startBin = Math.max(
    0,
    Math.min(binCount - 1, Math.floor(((lowHz / nyquist) * fftSize) / 2))
  );
  const endBin = Math.max(
    startBin,
    Math.min(binCount - 1, Math.ceil(((highHz / nyquist) * fftSize) / 2))
  );

  let sumSq = 0;
  let count = 0;

  for (let i = startBin; i <= endBin; i++) {
    const norm = byteData[i] / 255;
    sumSq += norm * norm;
    count += 1;
  }

  if (count === 0) return 0;
  const rms = Math.sqrt(sumSq / count);
  return Math.max(0, Math.min(1, rms * gain));
}

function mapFreqToVisualOscHz(hz) {
  if (!hz || hz <= 0) return MIN_VIS_OSC_HZ;
  const clamped = Math.max(MIN_FREQ, Math.min(MAX_FREQ, hz));
  const logMin = Math.log10(MIN_FREQ);
  const logMax = Math.log10(MAX_FREQ);
  const t = (Math.log10(clamped) - logMin) / (logMax - logMin);
  return MIN_VIS_OSC_HZ + t * (MAX_VIS_OSC_HZ - MIN_VIS_OSC_HZ);
}

function resetSnapshotToZero(snap) {
  snap.bands.sub = 0;
  snap.bands.bass = 0;
  snap.bands.lowMid = 0;
  snap.bands.highMid = 0;
  snap.bands.treble = 0;
  snap.bands.rms = 0;
  snap.bands.peak = 0;
  snap.peakFreq.hz = 0;
  snap.peakFreq.amp = 0;
  snap.peakFreq.oscHz = MIN_VIS_OSC_HZ;
  snap.peakFreq.phase = 0;
  snap.meta.dominantFreq = 0;
  snap.logBands.fill(0);
}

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
  const rafIdRef = useRef(null);
  const lastFrameTimeRef = useRef(null);

  const analysisRef = useRef(createEmptyAnalysis(bandCount));

  const logEdgesRef = useRef(null);
  const ensureLogEdges = useCallback((count) => {
    if (logEdgesRef.current && logEdgesRef.current.length === count + 1) {
      return logEdgesRef.current;
    }
    const edges = new Float32Array(count + 1);
    const logMin = Math.log10(MIN_FREQ);
    const logMax = Math.log10(MAX_FREQ);

    for (let i = 0; i <= count; i++) {
      const t = i / count;
      edges[i] = Math.pow(10, logMin + t * (logMax - logMin));
    }

    const centers = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      centers[i] = Math.sqrt(edges[i] * edges[i + 1]);
    }

    if (analysisRef.current.logBands.length !== count) {
      analysisRef.current.logBands = new Float32Array(count);
    }
    analysisRef.current.freqCenters = centers;
    logEdgesRef.current = edges;
    return edges;
  }, []);

  useEffect(() => {
    ensureLogEdges(bandCount);
  }, [bandCount, ensureLogEdges]);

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

    const AudioContextCtor =
      window.AudioContext || window.webkitAudioContext;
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
        // Ignore si déjà connecté ailleurs
      }
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Attendre un geste utilisateur supplémentaire si bloqué
      }
    }

    return analyserRef.current;
  }, [audioElement, fftSize]);

  useEffect(() => {
    if (!audioElement) return;

    const handleUserGestureOrPlay = () => {
      ensureAnalyserConnected();
    };

    audioElement.addEventListener('play', handleUserGestureOrPlay);
    audioElement.addEventListener('playing', handleUserGestureOrPlay);

    return () => {
      audioElement.removeEventListener('play', handleUserGestureOrPlay);
      audioElement.removeEventListener('playing', handleUserGestureOrPlay);
    };
  }, [audioElement, ensureAnalyserConnected]);

  useEffect(() => {
    const edges = ensureLogEdges(bandCount);

    const tick = (now) => {
      rafIdRef.current = requestAnimationFrame(tick);

      const prevNow = lastFrameTimeRef.current ?? now;
      lastFrameTimeRef.current = now;
      const delta = Math.min(Math.max((now - prevNow) / 1000, 0.001), 0.05);

      const analyser = analyserRef.current;
      const ctx = ctxRef.current;
      const freqData = freqDataRef.current;
      const timeData = timeDataRef.current;
      const snap = analysisRef.current;
      const currentGain = gainRef.current;

      const isPlayingAudio =
        Boolean(audioElement) &&
        !audioElement.paused &&
        !audioElement.ended &&
        audioElement.readyState >= 2 &&
        audioElement.currentTime > 0;

      snap.meta.contextState = ctx ? ctx.state : 'uninitialized';
      const isAudioLive = Boolean(
        analyser && ctx && ctx.state === 'running' && isPlayingAudio
      );
      snap.meta.isActive = isAudioLive;

      if (!analyser || !ctx || !freqData || !timeData || !isAudioLive) {
        resetSnapshotToZero(snap);
        return;
      }

      snap.meta.sampleRate = ctx.sampleRate;
      snap.meta.fftSize = analyser.fftSize;
      snap.meta.binCount = analyser.frequencyBinCount;

      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);

      let sumSq = 0;
      let peakVal = 0;
      for (let i = 0; i < timeData.length; i++) {
        const centered = (timeData[i] - 128) / 128;
        const abs = Math.abs(centered);
        sumSq += centered * centered;
        if (abs > peakVal) peakVal = abs;
      }
      const rawRms = Math.sqrt(sumSq / timeData.length);

      snap.bands.rms = Math.max(0, Math.min(1, rawRms * 2.2 * currentGain));
      snap.bands.peak = Math.max(0, Math.min(1, peakVal * 1.4 * currentGain));

      const nyquist = ctx.sampleRate / 2;
      const binCount = freqData.length;

      snap.bands.sub = computeBandEnergy(freqData, ctx.sampleRate, analyser.fftSize, 20, 65, currentGain);
      snap.bands.bass = computeBandEnergy(freqData, ctx.sampleRate, analyser.fftSize, 65, 250, currentGain);
      snap.bands.lowMid = computeBandEnergy(freqData, ctx.sampleRate, analyser.fftSize, 250, 2000, currentGain);
      snap.bands.highMid = computeBandEnergy(freqData, ctx.sampleRate, analyser.fftSize, 2000, 6000, currentGain);
      snap.bands.treble = computeBandEnergy(freqData, ctx.sampleRate, analyser.fftSize, 6000, 20000, currentGain);

      let maxBin = 0;
      let maxMag = 0;
      const minBin = Math.max(1, Math.floor((MIN_FREQ / nyquist) * binCount));
      const maxAllowedBin = Math.min(
        binCount - 1,
        Math.ceil((MAX_FREQ / nyquist) * binCount)
      );

      for (let i = minBin; i <= maxAllowedBin; i++) {
        if (freqData[i] > maxMag) {
          maxMag = freqData[i];
          maxBin = i;
        }
      }

      const rawPeakHz = maxMag > 6 ? (maxBin / binCount) * nyquist : 0;
      const rawPeakAmp = Math.max(0, Math.min(1, (maxMag / 255) * currentGain));

      const freqLerp = 1 - Math.exp(-14 * delta);
      const ampLerp =
        rawPeakAmp > snap.peakFreq.amp
          ? 1 - Math.exp(-26 * delta)
          : 1 - Math.exp(-10 * delta);

      const smoothedHz =
        rawPeakHz > 0
          ? snap.peakFreq.hz > 0
            ? snap.peakFreq.hz + (rawPeakHz - snap.peakFreq.hz) * freqLerp
            : rawPeakHz
          : snap.peakFreq.hz * Math.exp(-8 * delta);

      const finalHz = smoothedHz < 5 ? 0 : smoothedHz;
      const finalAmp = snap.peakFreq.amp + (rawPeakAmp - snap.peakFreq.amp) * ampLerp;
      const targetOscHz = finalHz > 0 ? mapFreqToVisualOscHz(finalHz) : MIN_VIS_OSC_HZ;
      const nextOscHz =
        snap.peakFreq.oscHz + (targetOscHz - snap.peakFreq.oscHz) * freqLerp;

      snap.peakFreq.hz = finalHz;
      snap.peakFreq.amp = finalAmp;
      snap.peakFreq.oscHz = nextOscHz;
      snap.peakFreq.phase =
        (snap.peakFreq.phase + Math.PI * 2 * nextOscHz * delta) % (Math.PI * 2);

      snap.meta.dominantFreq = finalHz > 0 ? Math.round(finalHz) : 0;

      for (let b = 0; b < bandCount; b++) {
        const fLow = edges[b];
        const fHigh = edges[b + 1];

        const startBin = Math.max(
          0,
          Math.min(binCount - 1, Math.floor((fLow / nyquist) * binCount))
        );
        const endBin = Math.max(
          startBin,
          Math.min(binCount - 1, Math.ceil((fHigh / nyquist) * binCount))
        );

        let acc = 0;
        let n = 0;
        for (let i = startBin; i <= endBin; i++) {
          acc += freqData[i] / 255;
          n += 1;
        }

        const avg = n > 0 ? acc / n : 0;
        snap.logBands[b] = Math.max(0, Math.min(1, avg * currentGain));
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [audioElement, bandCount, ensureLogEdges]);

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