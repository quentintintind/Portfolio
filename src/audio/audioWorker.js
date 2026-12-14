const MIN_FREQ = 20;
const MAX_FREQ = 20000;
const MIN_VIS_OSC_HZ = 1.5;
const MAX_VIS_OSC_HZ = 18.0;

let logEdges = null;
let lastBandCount = 0;

let prevSubEnergy = 0;
let prevSnareEnergy = 0;
let lastKickTime = -Infinity;
let lastSnareTime = -Infinity;

function ensureLogEdges(count) {
  if (logEdges && lastBandCount === count) return logEdges;
  const edges = new Float32Array(count + 1);
  const logMin = Math.log10(MIN_FREQ);
  const logMax = Math.log10(MAX_FREQ);
  for (let i = 0; i <= count; i++) {
    edges[i] = Math.pow(10, logMin + (i / count) * (logMax - logMin));
  }
  logEdges = edges;
  lastBandCount = count;
  return edges;
}

function bandRms(freqData, sampleRate, fLow, fHigh, gain) {
  const nyquist = sampleRate / 2;
  const binCount = freqData.length;
  const startBin = Math.max(0, Math.min(binCount - 1, Math.floor((fLow / nyquist) * binCount)));
  const endBin = Math.max(startBin, Math.min(binCount - 1, Math.ceil((fHigh / nyquist) * binCount)));

  let sumSq = 0;
  let n = 0;
  for (let i = startBin; i <= endBin; i++) {
    const v = freqData[i] / 255;
    sumSq += v * v;
    n += 1;
  }
  if (n === 0) return 0;
  return Math.max(0, Math.min(1, Math.sqrt(sumSq / n) * gain));
}

function mapFreqToVisualOscHz(hz) {
  if (!hz || hz <= 0) return MIN_VIS_OSC_HZ;
  const clamped = Math.max(MIN_FREQ, Math.min(MAX_FREQ, hz));
  const logMin = Math.log10(MIN_FREQ);
  const logMax = Math.log10(MAX_FREQ);
  const t = (Math.log10(clamped) - logMin) / (logMax - logMin);
  return MIN_VIS_OSC_HZ + t * (MAX_VIS_OSC_HZ - MIN_VIS_OSC_HZ);
}

self.onmessage = (event) => {
  const msg = event.data;
  if (!msg || msg.type !== 'analyze') return;

  const {
    audioTime,
    sampleRate,
    bandCount,
    gain,
    cooldownSec,
    freqBuffer,
    timeBuffer,
  } = msg;

  const freqData = new Uint8Array(freqBuffer);
  const timeData = new Uint8Array(timeBuffer);
  const edges = ensureLogEdges(bandCount || 48);
  const nyquist = sampleRate / 2;
  const binCount = freqData.length;

  // Énergie temporelle RMS
  let sumSq = 0;
  for (let i = 0; i < timeData.length; i++) {
    const c = (timeData[i] - 128) / 128;
    sumSq += c * c;
  }
  const rms = Math.max(0, Math.min(1, Math.sqrt(sumSq / Math.max(1, timeData.length)) * 2.2 * gain));

  // Bandes musicales
  const sub = bandRms(freqData, sampleRate, 20, 75, gain);
  const bass = bandRms(freqData, sampleRate, 75, 250, gain);
  const lowMid = bandRms(freqData, sampleRate, 250, 1800, gain);
  const snareBand = bandRms(freqData, sampleRate, 1400, 4800, gain);
  const highMid = bandRms(freqData, sampleRate, 2000, 6000, gain);
  const treble = bandRms(freqData, sampleRate, 6000, 20000, gain);

  // Détection Kick (pic rapide dans le grave + cooldown)
  const kickDelta = sub - prevSubEnergy;
  let kickTrigger = 0;
  if (
    kickDelta > 0.14 &&
    sub > 0.35 &&
    audioTime - lastKickTime >= cooldownSec
  ) {
    lastKickTime = audioTime;
    kickTrigger = Math.min(1, sub + kickDelta * 1.4);
  }
  prevSubEnergy = sub;

  // Détection Snare (transitoire haut-médium + cooldown)
  const snareDelta = snareBand - prevSnareEnergy;
  let snareTrigger = 0;
  if (
    snareDelta > 0.12 &&
    snareBand > 0.25 &&
    audioTime - lastSnareTime >= cooldownSec
  ) {
    lastSnareTime = audioTime;
    snareTrigger = Math.min(1, snareBand + snareDelta * 1.3);
  }
  prevSnareEnergy = snareBand;

  // Couple (fréquence max, amplitude max)
  let maxBin = 0;
  let maxMag = 0;
  const minBin = Math.max(1, Math.floor((MIN_FREQ / nyquist) * binCount));
  const maxAllowedBin = Math.min(binCount - 1, Math.ceil((MAX_FREQ / nyquist) * binCount));
  for (let i = minBin; i <= maxAllowedBin; i++) {
    if (freqData[i] > maxMag) {
      maxMag = freqData[i];
      maxBin = i;
    }
  }
  const peakHz = maxMag > 6 ? (maxBin / binCount) * nyquist : 0;
  const peakAmp = Math.max(0, Math.min(1, (maxMag / 255) * gain));
  const oscHz = peakHz > 0 ? mapFreqToVisualOscHz(peakHz) : MIN_VIS_OSC_HZ;

  // Bandes logarithmiques
  const logBands = new Float32Array(edges.length - 1);
  for (let b = 0; b < logBands.length; b++) {
    const fLow = edges[b];
    const fHigh = edges[b + 1];
    const startBin = Math.max(0, Math.min(binCount - 1, Math.floor((fLow / nyquist) * binCount)));
    const endBin = Math.max(startBin, Math.min(binCount - 1, Math.ceil((fHigh / nyquist) * binCount)));

    let acc = 0;
    let n = 0;
    for (let i = startBin; i <= endBin; i++) {
      acc += freqData[i] / 255;
      n += 1;
    }
    logBands[b] = Math.max(0, Math.min(1, (n > 0 ? acc / n : 0) * gain));
  }

  self.postMessage(
    {
      type: 'analysisResult',
      audioTime,
      bands: { sub, bass, lowMid, highMid, treble, rms },
      transients: { kickTrigger, snareTrigger },
      peak: { hz: peakHz, amp: peakAmp, oscHz },
      logBands: logBands.buffer,
    },
    [logBands.buffer]
  );
};