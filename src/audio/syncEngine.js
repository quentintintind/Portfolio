import { SYNC_CONFIG } from '../data/projects.js';

export function createSyncEngine(bandCount = 48) {
  const state = {
    clockTime: 0,
    lastAudioTime: null,
    isActive: false,
    contextState: 'uninitialized',
    dominantFreq: 0,
    logBands: new Float32Array(bandCount),
    bands: {
      sub: 0,
      bass: 0,
      lowMid: 0,
      highMid: 0,
      treble: 0,
      rms: 0,
      peak: 0,
    },
    transients: {
      kick: 0,
      snare: 0,
    },
    peakFreq: {
      hz: 0,
      amp: 0,
      oscHz: 1.5,
      phase: 0,
    },
  };

  function ingestWorkerFrame(payload, ctxCurrentTime) {
    if (!payload) return;
    const syncedTime = Math.max(
      0,
      (typeof ctxCurrentTime === 'number' ? ctxCurrentTime : payload.audioTime || 0) -
        SYNC_CONFIG.visualLatencyOffsetSec
    );

    const prevTime = state.lastAudioTime ?? syncedTime;
    const dt = Math.min(Math.max(syncedTime - prevTime, 0.001), 0.05);
    state.lastAudioTime = syncedTime;
    state.clockTime = syncedTime;

    if (payload.bands) {
      state.bands.sub = payload.bands.sub ?? 0;
      state.bands.bass = payload.bands.bass ?? 0;
      state.bands.lowMid = payload.bands.lowMid ?? 0;
      state.bands.highMid = payload.bands.highMid ?? 0;
      state.bands.treble = payload.bands.treble ?? 0;
      state.bands.rms = payload.bands.rms ?? 0;
      state.bands.peak = payload.peak?.amp ?? 0;
    }

    if (payload.transients) {
      if (payload.transients.kickTrigger > state.transients.kick) {
        state.transients.kick = payload.transients.kickTrigger;
      }
      if (payload.transients.snareTrigger > state.transients.snare) {
        state.transients.snare = payload.transients.snareTrigger;
      }
    }

    if (payload.peak) {
      const targetHz = payload.peak.hz || 0;
      const targetAmp = payload.peak.amp || 0;
      const targetOsc = payload.peak.oscHz || 1.5;

      const freqAlpha = 1 - Math.exp(-14 * dt);
      const ampAlpha =
        targetAmp > state.peakFreq.amp
          ? 1 - Math.exp(-26 * dt)
          : 1 - Math.exp(-10 * dt);

      state.peakFreq.hz =
        targetHz > 0
          ? state.peakFreq.hz + (targetHz - state.peakFreq.hz) * freqAlpha
          : state.peakFreq.hz * Math.exp(-8 * dt);
      if (state.peakFreq.hz < 5) state.peakFreq.hz = 0;

      state.peakFreq.amp += (targetAmp - state.peakFreq.amp) * ampAlpha;
      state.peakFreq.oscHz += (targetOsc - state.peakFreq.oscHz) * freqAlpha;
      state.dominantFreq = Math.round(state.peakFreq.hz);
    }

    if (payload.logBands instanceof ArrayBuffer) {
      const incoming = new Float32Array(payload.logBands);
      if (state.logBands.length !== incoming.length) {
        state.logBands = new Float32Array(incoming.length);
      }
      state.logBands.set(incoming);
    }
  }

  function stepDecay(dt, isAudioLive, ctxCurrentTime, ctxState) {
    const safeDt = Math.min(Math.max(dt || 0.016, 0.001), 0.05);
    state.isActive = Boolean(isAudioLive);
    state.contextState = ctxState || 'uninitialized';

    if (typeof ctxCurrentTime === 'number') {
      state.clockTime = Math.max(0, ctxCurrentTime - SYNC_CONFIG.visualLatencyOffsetSec);
    }

    // Decay fluide des enveloppes kick, snare et niveaux
    state.transients.kick *= Math.exp(-SYNC_CONFIG.kickDecayPerSec * safeDt);
    state.transients.snare *= Math.exp(-SYNC_CONFIG.snareDecayPerSec * safeDt);

    if (!isAudioLive) {
      const stopDecay = Math.exp(-SYNC_CONFIG.energyDecayPerSec * safeDt);
      state.bands.sub *= stopDecay;
      state.bands.bass *= stopDecay;
      state.bands.lowMid *= stopDecay;
      state.bands.highMid *= stopDecay;
      state.bands.treble *= stopDecay;
      state.bands.rms *= stopDecay;
      state.bands.peak *= stopDecay;
      state.peakFreq.amp *= stopDecay;
      state.peakFreq.hz *= stopDecay;
      if (state.peakFreq.hz < 5) state.peakFreq.hz = 0;
      state.dominantFreq = Math.round(state.peakFreq.hz);
      for (let i = 0; i < state.logBands.length; i++) {
        state.logBands[i] *= stopDecay;
      }
      state.lastAudioTime = null;
      return state;
    }

    // Avancement de phase calé sur la fréquence d'oscillation courante
    if (state.peakFreq.amp > 0.01) {
      state.peakFreq.phase =
        (state.peakFreq.phase + Math.PI * 2 * state.peakFreq.oscHz * safeDt) %
        (Math.PI * 2);
    }

    return state;
  }

  return {
    state,
    ingestWorkerFrame,
    stepDecay,
  };
}