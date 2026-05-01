// Web Audio API Synth Engine for UI Sounds
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const playTone = (freq, type, duration, vol=0.1) => {
  if(audioCtx.state === 'suspended') audioCtx.resume();
  
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  
  // Envelope
  gain.gain.setValueAtTime(0, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(vol, audioCtx.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
};

window.AudioUI = {
  click: () => {
    playTone(600, 'sine', 0.1, 0.05);
  },
  hover: () => {
    playTone(800, 'sine', 0.05, 0.02);
  },
  success: () => {
    playTone(440, 'sine', 0.1, 0.08);
    setTimeout(() => playTone(660, 'sine', 0.2, 0.08), 100);
    setTimeout(() => playTone(880, 'sine', 0.4, 0.08), 200);
  },
  message: () => {
    playTone(500, 'triangle', 0.1, 0.05);
    setTimeout(() => playTone(700, 'triangle', 0.15, 0.05), 100);
  }
};

// Podpięcie dźwięków pod interfejs
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('mouseenter', AudioUI.hover);
    btn.addEventListener('click', AudioUI.click);
  });
});
