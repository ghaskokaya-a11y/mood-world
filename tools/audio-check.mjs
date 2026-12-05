import { OfflineAudioContext } from 'node-web-audio-api';
import { AudioEngine } from '../src/audio/audio.js';
import { MOOD_BY_ID } from '../src/moods/moods.js';
const ids = process.argv.slice(2);
for (const id of ids) {
  const ctx = new OfflineAudioContext(2, 44100 * 20, 44100);
  const t0 = Date.now();
  const buf = await new AudioEngine().renderOffline(ctx, 20, [{ t: 0, levels: MOOD_BY_ID[id].audio }], [{ t: 10, kind: 'gift' }]);
  const d = buf.getChannelData(0); let peak = 0, sum = 0;
  for (let i = 44100 * 5; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; sum += a * a; }
  console.log(id.padEnd(12), 'peak', peak.toFixed(3), 'rms', Math.sqrt(sum / (d.length - 44100 * 5)).toFixed(4), `${Date.now() - t0}ms`);
}
