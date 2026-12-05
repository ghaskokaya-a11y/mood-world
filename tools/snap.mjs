// Her modun bir karesini PNG olarak çıkarır (görsel kontrol için).
import { createCanvas } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import { createStage } from '../src/engine/stage.js';
import { MOODS } from '../src/moods/moods.js';
const out = process.argv[2]; const ids = (process.argv[3] || MOODS.map(m=>m.id).join(',')).split(',');
for (const id of ids) {
  const st = createStage({ mood: id });
  st.state.fixedClock = '02:17';
  for (let i = 0; i < 30 * 9; i++) st.update(1 / 30);
  const c = createCanvas(1080, 1920); const ctx = c.getContext('2d');
  st.render(ctx);
  const small = createCanvas(540, 960); small.getContext('2d').drawImage(c, 0, 0, 540, 960);
  writeFileSync(`${out}/${id}.png`, small.toBuffer('image/png'));
}
console.log('ok');
