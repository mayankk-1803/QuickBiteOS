// Lightweight Web Audio API sound synthesizer for POS/KDS/Payment feedback

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundKind = 'new_order' | 'kds_ready' | 'payment' | 'click';

export function playChime(kind: SoundKind, volume = 0.6) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.max(0.05, Math.min(1, volume)) * 0.25;

  const playTone = (freq: number, startOffset: number, duration: number, type: OscillatorType = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(vol, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (kind === 'new_order') {
    // Crisp dual-tone counter bell
    playTone(659.25, 0, 0.16, 'triangle');
    playTone(880, 0.12, 0.24, 'triangle');
  } else if (kind === 'kds_ready') {
    // Warm ascending kitchen chime
    playTone(523.25, 0, 0.14, 'sine');
    playTone(659.25, 0.11, 0.14, 'sine');
    playTone(783.99, 0.22, 0.25, 'sine');
  } else if (kind === 'payment') {
    // Success coin/UPI chime
    playTone(987.77, 0, 0.12, 'sine');
    playTone(1318.51, 0.1, 0.24, 'sine');
  } else {
    playTone(580, 0, 0.06, 'sine');
  }
}
