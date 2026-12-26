// Calm sounds made by the browser itself (Web Audio), so no music files are needed.
export const SOUNDS = [
  { value: 'river', label: 'Mountain river', icon: '🏔️' },
  { value: 'rain', label: 'Evening rain', icon: '🌧️' },
  { value: 'bowl', label: 'Singing bowl', icon: '🔔' },
];

// White noise: random numbers. Filters turn it into water or rain.
function noise(context) {
  const seconds = 4;
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function filter(context, type, frequency) {
  const node = context.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  return node;
}

// Slowly changes a value up and down, like waves.
function wave(context, target, speed, depth) {
  const slow = context.createOscillator();
  const amount = context.createGain();
  slow.frequency.value = speed;
  amount.gain.value = depth;
  slow.connect(amount).connect(target);
  slow.start();
}

// Connects a sound to "output". Used by the player below.
export function buildSound(context, name, output) {
  if (name === 'river') {
    const low = filter(context, 'lowpass', 650);
    const source = noise(context);
    source.connect(low).connect(output);
    wave(context, low.frequency, 0.13, 250);
    source.start();
  } else if (name === 'rain') {
    const quiet = context.createGain();
    quiet.gain.value = 0.35;
    const source = noise(context);
    source.connect(filter(context, 'highpass', 900)).connect(filter(context, 'lowpass', 6000)).connect(quiet).connect(output);
    wave(context, quiet.gain, 0.08, 0.08);
    source.start();
  } else {
    [[216, 0.3], [324, 0.13], [432.7, 0.1]].forEach(([frequency, volume], index) => {
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.frequency.value = frequency;
      gain.gain.value = volume;
      tone.connect(gain).connect(output);
      wave(context, gain.gain, 0.1 + index * 0.04, volume * 0.6);
      tone.start();
    });
  }
}

// Starts a sound and returns { setVolume, stop }.
export function playSound(name, volume) {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  buildSound(context, name, master);
  const setVolume = (value, seconds = 0.2) => master.gain.linearRampToValueAtTime(value, context.currentTime + seconds);
  setVolume(volume, 1.5); // begin softly
  return { setVolume, stop: () => context.close() };
}
