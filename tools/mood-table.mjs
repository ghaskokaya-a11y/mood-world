// docs için 30 mod tablosunu doğrudan koddan üretir (tablo ile uygulama hep aynı kalır).
import { MOODS } from '../src/moods/moods.js';
const POSE = { lie: 'yatıyor', sit: 'oturuyor', back: 'pencereye bakıyor' };
const HOLD = { tea: 'çay yudumluyor', coffee: 'kahve yudumluyor', write: 'yazıyor', book: 'kitap okuyor', self: 'kendine sarılıyor', wave: 'el sallıyor', none: '' };
const FXN = { scribble: 'düşünce karalamaları', stars: 'yıldızlar', clouds: 'bulutlar', fireflies: 'ateş böcekleri', petals: 'yapraklar', wilted: 'solmuş yapraklar', hearts: 'kalpler', leaves: 'sonbahar yaprakları', birds: 'kuşlar/martılar', breath: 'nefes halkası', doodles: 'fikir çizimleri', notes: 'notalar', battery: 'boş pil', sparkle: 'parıltı', confetti: 'konfeti', glow: 'sıcak ışık zerreleri', shooting: 'kayan yıldız', sunbeam: 'güneş huzmesi', books: 'kitap yığını', vinyl: 'plak + fotoğraflar', streetLights: 'sokak lambaları' };
const CH = { rain: 'yağmur', wind: 'rüzgâr', ocean: 'okyanus', fire: 'şömine', night: 'gece', city: 'şehir', clock: 'saat', purr: 'mırıltı', music: 'pad', piano: 'piyano', lofi: 'lo-fi' };
const CAT = { sleep: 'uyuyor', sit: 'yanında oturuyor' };
const rows = MOODS.map((m) => {
  const env = [];
  if (m.env.dream > 0.5) env.push('rüya göğü'); if (m.env.snow > 0.5) env.push('kar'); if (m.env.dawn > 0.5) env.push('şafak');
  if (m.env.rain > 0.6) env.push('sağanak'); else if (m.env.rain > 0.15) env.push('hafif yağmur'); else if (!m.env.snow && !m.env.dream) env.push('yağmursuz');
  if (m.env.lamp > 0.8) env.push('lamba ışığı');
  const fx = Object.entries(m.fx).filter(([, v]) => v > 0).map(([k]) => FXN[k] || k).join(', ') || '—';
  const snd = Object.entries(m.audio).filter(([, v]) => v >= 0.2).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => CH[k]).join(' + ');
  const act = [POSE[m.pose], HOLD[m.hold]].filter(Boolean).join(', ') + (m.animate ? ' (döngülü animasyon)' : '');
  const cat = (CAT[m.cat.want] || m.cat.want) + (m.cat.purr ? ', mırlıyor' : '');
  return `| ${m.num} | **${m.name.tr}**${m.complete ? ' ★' : ''} | ${m.quote.tr} | ${env.join(', ')} | ${act} | ${cat} | ${fx} | ${snd} | \`!${m.id}\` |`;
});
console.log('| # | Mod | Söz (sahnede) | Atmosfer | Karakter | Kedi | Efekt | Baskın sesler | Komut |\n|---|---|---|---|---|---|---|---|---|\n' + rows.join('\n'));
