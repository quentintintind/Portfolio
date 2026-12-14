import React, { useEffect, useRef, useState } from 'react';

const LOG_TICKS = [30, 100, 300, 1000, 3000, 10000, 20000];
const MIN_FREQ = 20;
const MAX_FREQ = 20000;
const PEAK_HISTORY_LEN = 120;

function freqToLogX(freq, width) {
  const minLog = Math.log10(MIN_FREQ);
  const maxLog = Math.log10(MAX_FREQ);
  const clamped = Math.max(MIN_FREQ, Math.min(MAX_FREQ, freq));
  const t = (Math.log10(clamped) - minLog) / (maxLog - minLog);
  return t * width;
}

function formatFreq(hz) {
  if (!hz || hz <= 0) return '—';
  if (hz >= 1000) return `${(hz / 1000).toFixed(2)} kHz`;
  return `${Math.round(hz)} Hz`;
}

export function AudioDebugPanel({
  isOpen,
  onToggleOpen,
  analysisRef,
  smoothing,
  onSmoothingChange,
  gain,
  onGainChange,
}) {
  const canvasRef = useRef(null);
  const peakCanvasRef = useRef(null);
  const peakHistoryRef = useRef({
    hz: new Float32Array(PEAK_HISTORY_LEN),
    amp: new Float32Array(PEAK_HISTORY_LEN),
    sine: new Float32Array(PEAK_HISTORY_LEN),
  });

  const [bandReadout, setBandReadout] = useState({
    sub: 0,
    bass: 0,
    lowMid: 0,
    highMid: 0,
    treble: 0,
    rms: 0,
    peakHz: 0,
    peakAmp: 0,
    oscHz: 1.5,
    sineVal: 0,
    contextState: 'uninitialized',
    isActive: false,
  });

  const stopEvent = (e) => {
    e.stopPropagation();
  };

  useEffect(() => {
    if (!isOpen) return;

    let rafId;
    let lastUiSync = 0;

    const renderLoop = (now) => {
      rafId = requestAnimationFrame(renderLoop);

      const canvas = canvasRef.current;
      const peakCanvas = peakCanvasRef.current;
      const snap = analysisRef?.current;
      if (!canvas || !snap) return;

      const isActive = Boolean(snap.isActive);
      const contextState = snap.contextState || 'uninitialized';
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // 1. Visualizer logarithmique 20Hz -> 20kHz
      const cssWidth = canvas.clientWidth || 340;
      const cssHeight = canvas.clientHeight || 116;

      if (
        canvas.width !== Math.floor(cssWidth * dpr) ||
        canvas.height !== Math.floor(cssHeight * dpr)
      ) {
        canvas.width = Math.floor(cssWidth * dpr);
        canvas.height = Math.floor(cssHeight * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.scale(dpr, dpr);

        ctx.fillStyle = '#14171c';
        ctx.fillRect(0, 0, cssWidth, cssHeight);

        ctx.strokeStyle = '#252b36';
        ctx.lineWidth = 1;
        for (const hRatio of [0.25, 0.5, 0.75]) {
          const y = Math.round(cssHeight * hRatio) + 0.5;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(cssWidth, y);
          ctx.stroke();
        }

        ctx.font = '10px "Jersey 25", sans-serif';
        ctx.textAlign = 'center';
        for (const f of LOG_TICKS) {
          const x = Math.round(freqToLogX(f, cssWidth)) + 0.5;
          ctx.strokeStyle = '#2a313e';
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, cssHeight - 14);
          ctx.stroke();

          ctx.fillStyle = '#7e8899';
          const label = f >= 1000 ? `${f / 1000}k` : `${f}`;
          ctx.fillText(label, x, cssHeight - 3);
        }

        const plotHeight = cssHeight - 16;
        const logBands = isActive ? snap.logBands : null;
        const count = logBands ? logBands.length : 0;

        if (count > 0) {
          const logMin = Math.log10(MIN_FREQ);
          const logMax = Math.log10(MAX_FREQ);

          for (let i = 0; i < count; i++) {
            const t0 = i / count;
            const t1 = (i + 1) / count;
            const x0 = t0 * cssWidth;
            const x1 = t1 * cssWidth;
            const barW = Math.max(1.5, x1 - x0 - 1.5);
            const val = Math.max(0, Math.min(1, logBands[i] || 0));
            const barH = val * plotHeight;
            const y = plotHeight - barH;

            const ratio =
              (logMin + (t0 + t1) * 0.5 * (logMax - logMin) - logMin) /
              (logMax - logMin);
            ctx.fillStyle =
              ratio < 0.35
                ? '#d96b27'
                : ratio < 0.72
                ? '#e8934a'
                : '#edf0f5';
            ctx.fillRect(x0 + 0.75, y, barW, barH);
          }

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          for (let i = 0; i < count; i++) {
            const centerT = (i + 0.5) / count;
            const x = centerT * cssWidth;
            const val = Math.max(0, Math.min(1, logBands[i] || 0));
            const y = plotHeight - val * plotHeight;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }

        const peakHz = isActive ? snap.peakFreq?.hz || 0 : 0;
        const peakAmp = isActive ? snap.peakFreq?.amp || 0 : 0;
        if (isActive && peakHz > 0) {
          const px = freqToLogX(peakHz, cssWidth);
          const py = plotHeight - Math.max(0, Math.min(1, peakAmp)) * plotHeight;

          ctx.strokeStyle = '#ff3b30';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px, 0);
          ctx.lineTo(px, plotHeight);
          ctx.stroke();

          ctx.fillStyle = '#ff3b30';
          ctx.beginPath();
          ctx.arc(px, py, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // 2. Plot historique (Max Freq + Max Amp + Sinus modulé)
      const hist = peakHistoryRef.current;
      const curHz = isActive ? snap.peakFreq?.hz || 0 : 0;
      const curAmp = isActive ? snap.peakFreq?.amp || 0 : 0;
      const curPhase = isActive ? snap.peakFreq?.phase || 0 : 0;
      const curSine = isActive ? Math.sin(curPhase) * curAmp : 0;

      hist.hz.copyWithin(0, 1);
      hist.amp.copyWithin(0, 1);
      hist.sine.copyWithin(0, 1);
      hist.hz[PEAK_HISTORY_LEN - 1] = curHz;
      hist.amp[PEAK_HISTORY_LEN - 1] = curAmp;
      hist.sine[PEAK_HISTORY_LEN - 1] = curSine;

      if (peakCanvas) {
        const pW = peakCanvas.clientWidth || 340;
        const pH = peakCanvas.clientHeight || 68;
        if (
          peakCanvas.width !== Math.floor(pW * dpr) ||
          peakCanvas.height !== Math.floor(pH * dpr)
        ) {
          peakCanvas.width = Math.floor(pW * dpr);
          peakCanvas.height = Math.floor(pH * dpr);
        }

        const pCtx = peakCanvas.getContext('2d');
        if (pCtx) {
          pCtx.save();
          pCtx.scale(dpr, dpr);

          pCtx.fillStyle = '#14171c';
          pCtx.fillRect(0, 0, pW, pH);

          const midY = Math.round(pH * 0.5) + 0.5;
          pCtx.strokeStyle = '#252b36';
          pCtx.lineWidth = 1;
          pCtx.beginPath();
          pCtx.moveTo(0, midY);
          pCtx.lineTo(pW, midY);
          pCtx.stroke();

          pCtx.strokeStyle = '#d96b27';
          pCtx.lineWidth = 1.4;
          pCtx.beginPath();
          for (let i = 0; i < PEAK_HISTORY_LEN; i++) {
            const x = (i / (PEAK_HISTORY_LEN - 1)) * pW;
            const y = pH - 4 - Math.max(0, Math.min(1, hist.amp[i])) * (pH - 8);
            if (i === 0) pCtx.moveTo(x, y);
            else pCtx.lineTo(x, y);
          }
          pCtx.stroke();

          const logMin = Math.log10(MIN_FREQ);
          const logMax = Math.log10(MAX_FREQ);
          pCtx.strokeStyle = '#6ec1ff';
          pCtx.lineWidth = 1.25;
          pCtx.beginPath();
          for (let i = 0; i < PEAK_HISTORY_LEN; i++) {
            const x = (i / (PEAK_HISTORY_LEN - 1)) * pW;
            const hVal = hist.hz[i];
            const normLog =
              hVal > 0
                ? Math.max(
                    0,
                    Math.min(
                      1,
                      (Math.log10(Math.max(MIN_FREQ, Math.min(MAX_FREQ, hVal))) -
                        logMin) /
                        (logMax - logMin)
                    )
                  )
                : 0;
            const y = pH - 4 - normLog * (pH - 8);
            if (i === 0) pCtx.moveTo(x, y);
            else pCtx.lineTo(x, y);
          }
          pCtx.stroke();

          pCtx.strokeStyle = '#edf0f5';
          pCtx.lineWidth = 1.1;
          pCtx.beginPath();
          for (let i = 0; i < PEAK_HISTORY_LEN; i++) {
            const x = (i / (PEAK_HISTORY_LEN - 1)) * pW;
            const y = midY - hist.sine[i] * (pH * 0.42);
            if (i === 0) pCtx.moveTo(x, y);
            else pCtx.lineTo(x, y);
          }
          pCtx.stroke();

          pCtx.restore();
        }
      }

      if (now - lastUiSync > 80) {
        lastUiSync = now;
        setBandReadout({
          sub: isActive ? snap.bands?.sub || 0 : 0,
          bass: isActive ? snap.bands?.bass || 0 : 0,
          lowMid: isActive ? snap.bands?.lowMid || 0 : 0,
          highMid: isActive ? snap.bands?.highMid || 0 : 0,
          treble: isActive ? snap.bands?.treble || 0 : 0,
          rms: isActive ? snap.bands?.rms || 0 : 0,
          kick: isActive ? snap.transients?.kick || 0 : 0,
          snare: isActive ? snap.transients?.snare || 0 : 0,
          peakHz: isActive ? snap.peakFreq?.hz || 0 : 0,
          peakAmp: isActive ? snap.peakFreq?.amp || 0 : 0,
          oscHz: isActive ? snap.peakFreq?.oscHz || 1.5 : 1.5,
          sineVal: curSine,
          contextState,
          isActive,
        });
      }
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, analysisRef]);

  return (
    <>
      <button
        type="button"
        data-ui-interactive="true"
        onClick={(e) => {
          e.stopPropagation();
          onToggleOpen?.();
        }}
        style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 35,
          padding: '6px 10px',
          borderRadius: '2px',
          border: isOpen ? '1px solid #d96b27' : '1px solid #8d96a5',
          background: isOpen ? '#282423' : '#1b2028',
          color: isOpen ? '#d96b27' : '#edf0f5',
          fontFamily: '"Jersey 25", sans-serif',
          fontSize: '0.84rem',
          letterSpacing: '0.05em',
          cursor: 'pointer',
        }}
      >
        {isOpen ? '× Fermer EQ Debug' : 'EQ / Log Debug'}
      </button>

      {isOpen && (
        <aside
          data-ui-interactive="true"
          onClick={stopEvent}
          onMouseDown={stopEvent}
          onPointerDown={stopEvent}
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '275px',
            width: 'min(370px, calc(100vw - 48px))',
            maxHeight: 'calc(100vh - 300px)',
            overflowY: 'auto',
            padding: '14px 16px',
            background: '#1b2028',
            border: '1px solid #8d96a5',
            borderRadius: '2px',
            color: '#edf0f5',
            fontFamily: '"Jersey 25", sans-serif',
            fontWeight: 400,
            zIndex: 32,
            display: 'flex',
            flexDirection: 'column',
            gap: '9px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              borderBottom: '1px solid #353d4b',
              paddingBottom: '6px',
            }}
          >
            <span style={{ fontSize: '0.94rem', color: '#d96b27' }}>
              LOG SPECTRUM &amp; PEAK OSCILLATOR
            </span>
            <span style={{ fontSize: '0.78rem', color: '#a9b2c0' }}>
              {bandReadout.isActive ? 'LIVE' : 'IDLE'} ·{' '}
              {formatFreq(bandReadout.peakHz)} (
              {Math.round((bandReadout.peakAmp || 0) * 100)}%)
            </span>
          </div>

          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              height: '116px',
              display: 'block',
              border: '1px solid #353d4b',
              borderRadius: '2px',
            }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.74rem',
                color: '#a9b2c0',
              }}
            >
              <span>
                <span style={{ color: '#6ec1ff' }}>■ Freq max</span> ·{' '}
                <span style={{ color: '#d96b27' }}>■ Amp max</span> ·{' '}
                <span style={{ color: '#edf0f5' }}>— Sin modulé</span>
              </span>
              <span>Osc: {bandReadout.oscHz.toFixed(1)} Hz</span>
            </div>
            <canvas
              ref={peakCanvasRef}
              style={{
                width: '100%',
                height: '68px',
                display: 'block',
                border: '1px solid #353d4b',
                borderRadius: '2px',
              }}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '6px',
              fontSize: '0.78rem',
            }}
          >
            {[
              ['SUB (20-65)', bandReadout.sub],
              ['BASS (65-250)', bandReadout.bass],
              ['LOW-MID', bandReadout.lowMid],
              ['HIGH-MID', bandReadout.highMid],
              ['TREBLE', bandReadout.treble],
              ['RMS LEVEL', bandReadout.rms],
            ].map(([label, val]) => (
              <div
                key={label}
                style={{
                  background: '#14171c',
                  border: '1px solid #353d4b',
                  borderRadius: '2px',
                  padding: '5px 7px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '3px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: '#a9b2c0',
                  }}
                >
                  <span>{label}</span>
                  <span style={{ color: '#edf0f5' }}>
                    {Math.round((val || 0) * 100)}%
                  </span>
                </div>
                <div
                  style={{
                    height: '4px',
                    background: '#252b36',
                    borderRadius: '1px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min(100, Math.round((val || 0) * 100))}%`,
                      height: '100%',
                      background: '#d96b27',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
              borderTop: '1px solid #353d4b',
              paddingTop: '8px',
              fontSize: '0.8rem',
              color: '#a9b2c0',
            }}
          >
            <label
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              <span>Smoothing : {smoothing.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={0.95}
                step={0.01}
                value={smoothing}
                onChange={(e) => onSmoothingChange?.(Number(e.target.value))}
                style={{ accentColor: '#d96b27', cursor: 'pointer' }}
              />
            </label>

            <label
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              <span>Gain : {gain.toFixed(2)}x</span>
              <input
                type="range"
                min={0.2}
                max={3}
                step={0.05}
                value={gain}
                onChange={(e) => onGainChange?.(Number(e.target.value))}
                style={{ accentColor: '#d96b27', cursor: 'pointer' }}
              />
            </label>
          </div>

          <div
            style={{
              fontSize: '0.74rem',
              color: '#7e8899',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>AudioContext: {bandReadout.contextState}</span>
            <span>Peak + Log 20Hz–20kHz</span>
          </div>
        </aside>
      )}
    </>
  );
}