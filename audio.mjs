const profiles = {
  puzzle: { root:392, color:'pluck', intro:[[0,0,.15],[.10,3,.15],[.22,7,.21],[.36,12,.28]] },
  match: { root:466.16, color:'bell', intro:[[0,0,.28],[0,7,.28],[.19,4,.28],[.19,12,.32]] },
  quiz: { root:523.25, color:'mallet', intro:[[0,0,.14],[.11,7,.15],[.23,12,.25]] },
  estimate: { root:349.23, color:'pluck', intro:[[0,12,.14],[.10,7,.16],[.23,0,.24]] },
  vote: { root:440, color:'mallet', intro:[[0,0,.13],[.14,0,.13],[.23,4,.17],[.37,9,.24]] },
  predict: { root:415.3, color:'bell', intro:[[0,0,.16],[.12,3,.16],[.24,7,.18],[.4,5,.23]] },
  bluff: { root:369.99, color:'mallet', intro:[[0,0,.14],[.1,3,.13],[.22,6,.19],[.38,10,.28]] },
  xo: { root:493.88, color:'pluck', intro:[[0,0,.11],[.11,7,.12],[.22,0,.11],[.33,12,.22]] },
  connect4: { root:440, color:'bell', intro:[[0,0,.13],[.11,4,.14],[.22,7,.15],[.33,12,.25]] },
  story: { root:349.23, color:'bell', intro:[[0,0,.14],[.13,3,.16],[.26,8,.14],[.39,5,.25]] },
  code: { root:293.66, color:'mallet', intro:[[0,0,.12],[.11,5,.13],[.22,2,.12],[.34,9,.24]] },
  memory: { root:587.33, color:'bell', intro:[[0,0,.18],[.12,4,.18],[.24,7,.18],[.36,11,.25]] },
  sketch: { root:329.63, color:'pluck', intro:[[0,0,.16],[.12,7,.18],[.24,3,.16],[.36,10,.24]] },
  order: { root:493.88, color:'bell', intro:[[0,0,.13],[.10,2,.15],[.20,5,.17],[.31,9,.25]] }
};
const events = {
  ready: [[0,0,.11],[.09,4,.15]],
  choice: [[0,7,.11],[.065,12,.15]],
  miss: [[0,1,.105],[.10,-3,.19]],
  result: [[0,7,.13],[.15,2,.13],[.30,0,.22]],
  win: [[0,0,.14],[.11,4,.14],[.22,7,.16],[.34,12,.25],[.47,7,.34],[.47,16,.34]],
  message: [[0,7,.12],[.10,12,.17]],
  countdown: [[0,5,.09],[.10,5,.13]],
  reminder: [[0,7,.14],[.16,5,.16],[.34,9,.24]],
  undo: [[0,5,.10],[.07,0,.11]],
  sticker: [[0,12,.09],[.08,4,.10],[.16,16,.19]]
};
const harmonics = {
  pluck: [[1,1],[2,.44],[3,.15],[4,.08]],
  bell: [[1,1],[2,.22],[2.6,.18],[4.1,.1]],
  mallet: [[1,1],[2,.34],[3,.17],[5,.045]]
};
const offsets = [-2,0,2,3,5];

function pitchOffset(context) {
  const text = (context?.topic ?? '') + (context?.prompt ?? context?.title ?? '');
  let hash = 0;
  for (const letter of text) hash = (hash * 31 + letter.codePointAt(0)) >>> 0;
  return offsets[hash % offsets.length];
}

export function renderCue(event, context, sampleRate = 24000) {
  const profile = profiles[context?.kind] ?? profiles.puzzle;
  const notes = event === 'round' ? profile.intro
    : event === 'order' ? [[0,((context?.step ?? 1) - 1) * 3,.13]]
    : events[event];
  if (!notes) return new Float32Array();
  const length = Math.max(...notes.map(([start,,duration]) => start + duration));
  const audio = new Float32Array(Math.ceil(length * sampleRate));
  const offset = pitchOffset(context);
  for (const [start, tone, duration] of notes) {
    const first = Math.round(start * sampleRate);
    const count = Math.min(Math.round(duration * sampleRate), audio.length - first);
    const frequency = profile.root * 2 ** ((tone + offset) / 12);
    for (let index = 0; index < count; index++) {
      const time = index / sampleRate;
      const attack = Math.min(time / .006, 1);
      const release = Math.min((duration - time) / .045, 1);
      const envelope = attack * release * Math.exp(-2.8 * time / duration);
      let sample = 0;
      for (const [ratio, amount] of harmonics[profile.color]) {
        sample += Math.sin(2 * Math.PI * frequency * ratio * time) * amount;
      }
      audio[first + index] += sample * envelope;
    }
  }
  let peak = 0;
  for (const sample of audio) peak = Math.max(peak, Math.abs(sample));
  if (peak > 0) for (let i = 0; i < audio.length; i++) audio[i] *= .72 / peak;
  return audio;
}

export function cueWav(samples, sampleRate = 24000) {
  const data = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(data);
  const label = (at, text) => [...text].forEach((letter, i) => view.setUint8(at + i, letter.charCodeAt(0)));
  label(0, 'RIFF');
  view.setUint32(4, data.byteLength - 8, true);
  label(8, 'WAVE');
  label(12, 'fmt ');
  view.setUint32(16,16,true);
  view.setUint16(20,1,true);
  view.setUint16(22,1,true);
  view.setUint32(24,sampleRate,true);
  view.setUint32(28,sampleRate*2,true);
  view.setUint16(32,2,true);
  view.setUint16(34,16,true);
  label(36,'data');
  view.setUint32(40,samples.length*2,true);
  samples.forEach((sample,index)=>view.setInt16(44+index*2,Math.round(sample*32767),true));
  return data;
}
