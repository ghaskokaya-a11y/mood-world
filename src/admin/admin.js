// Yönetim paneli: komut gönderir, yayın ekranından durum alır.
import { MOODS, SHOW_MOODS, DAY_MOODS, ALL_MOODS, isDayMood } from '../moods/moods.js';
import { GIFTS } from '../events/gifts.js';
import { CHANNELS, CHANNEL_NAMES } from '../audio/audio.js';
import { Transport, resolveRelay } from './transport.js';

const q = new URLSearchParams(location.search);
const { relay, key } = resolveRelay(q);
const transport = new Transport({ role: 'admin', relay, key });
const $ = (s) => document.querySelector(s);
const send = (cmd) => transport.send({ kind: 'cmd', cmd });
let last = null, lastAt = 0, lang = 'tr';

// iframe önizleme ve yayın ekranı linki, röle parametrelerini taşır
const extra = relay ? `&relay=${encodeURIComponent(relay)}&key=${encodeURIComponent(key)}` : '';
$('#pv').src = `index.html?preview=1${extra}`;
$('#openStage').onclick = () => window.open(`index.html?${extra.slice(1)}`, '_blank');

// modlar
const moodsEl = $('#moods');
const byId = Object.fromEntries(ALL_MOODS.map((m) => [m.id, m]));
const ordered = [...SHOW_MOODS.map((id) => byId[id]), ...DAY_MOODS.map((id) => byId[id]), ...MOODS.filter((m) => !SHOW_MOODS.includes(m.id))];
for (const m of ordered) {
  const b = document.createElement('button');
  const dn = DAY_MOODS.indexOf(m.id) + 1, sn = SHOW_MOODS.indexOf(m.id) + 1 || dn;
  b.innerHTML = dn ? `<b style="font-size:20px">☀️${dn}</b> ${m.name.tr}` : sn ? `<b style="font-size:20px">${sn}</b> ${m.name.tr}` : `<b>${m.num}</b>${m.name.tr}`;
  b.dataset.id = m.id; if (sn) b.classList.add('core'); else { b.classList.add('extra'); b.hidden = true; }
  b.onclick = () => send({ op: 'mood', id: m.id });
  moodsEl.append(b);
}

// Mod arama: izleyicinin yorumundaki kelimeyi yazın (Türkçe harf, boşluk, ! ve # fark etmez); Enter ilk eşleşeni seçer
const norm = (t) => String(t).toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]).replace(/[^a-z0-9]/g, '');
const moodMatches = (qq) => { const k = norm(qq); const MOODS = ALL_MOODS; if (!k) return MOODS; const sn = SHOW_MOODS[Number(k) - 1]; if (/^[1-5]$/.test(k) && sn) return MOODS.filter((m) => m.id === sn); return MOODS.filter((m) => String(m.num) === k || m.id.includes(k) || norm(m.name.tr).includes(k) || norm(m.name.en).includes(k)); };
let showAll = false;
const applyMoodFilter = () => { const qv = $('#moodSearch').value; const ok = new Set(moodMatches(qv).map((m) => m.id)); document.querySelectorAll('#moods button').forEach((b) => (b.hidden = !ok.has(b.dataset.id) || (!showAll && !qv && b.classList.contains('extra')))); };
$('#moodSearch').oninput = applyMoodFilter;
$('#moodAll').onclick = () => { showAll = !showAll; $('#moodAll').textContent = showAll ? 'Sadece yayındaki 5 mod' : 'Diğer 25 modu göster'; applyMoodFilter(); };
applyMoodFilter();
$('#moodSearch').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const m = moodMatches(e.target.value)[0]; if (!m) return;
  send({ op: 'mood', id: m.id }); e.target.value = ''; applyMoodFilter();
});

// Hızlı mod: sağ sütunda 1–5 büyük buton + klavye 1–5 (bir yazı kutusundayken çalışmaz)
// Hızlı butonlar o anki döneme göre (gece 5 / öğlen 5) yeniden kurulur
let quickSet = null;
const curSet = () => (last && isDayMood(last.mood) ? DAY_MOODS : SHOW_MOODS);
function buildQuick() {
  const set = curSet(); if (set === quickSet) return; quickSet = set;
  const day = set === DAY_MOODS;
  $('#quickTitle').textContent = day ? '☀️ Öğlen modu (izleyici 1–5 yazınca)' : '🌙 Mod (izleyici 1–5 yazınca)';
  $('#quickMoods').innerHTML = '';
  set.forEach((id, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<b style="font-size:22px">${i + 1}</b>`; b.title = byId[id].name.tr; b.dataset.id = id; b.style.padding = '6px 0';
    b.onclick = () => send({ op: 'mood', id });
    $('#quickMoods').append(b);
  });
}
buildQuick();
document.querySelectorAll('[data-period]').forEach((b) => (b.onclick = () => send({ op: 'period', mode: b.dataset.period })));
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  const n = '12345'.indexOf(e.key);
  if (n >= 0) { send({ op: 'mood', id: curSet()[n] }); e.preventDefault(); }
});

// hediyeler
for (const [type, g] of Object.entries(GIFTS)) {
  const a = document.createElement('button'); a.textContent = g.label.tr;
  a.onclick = () => send({ op: 'gift', type, source: 'manual', user: $('#giftUser').value });
  $('#giftsManual').append(a);
  const t = document.createElement('button'); t.textContent = 'Test: ' + g.label.tr; t.className = 'small';
  t.onclick = () => send({ op: 'gift', type, source: 'test', user: 'test_izleyici' });
  $('#giftsTest').append(t);
}

// etkileşim + yorum testi
document.querySelectorAll('[data-int]').forEach((b) => (b.onclick = () => send({ op: 'interact', what: b.dataset.int })));
$('#cSend').onclick = () => { send({ op: 'comment', source: 'test', user: $('#cUser').value || 'test_izleyici', text: $('#cText').value }); $('#cText').value = ''; };
$('#cText').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#cSend').click(); });
$('#cBurst').onclick = () => { for (let i = 0; i < 10; i++) send({ op: 'comment', source: 'test', user: `test_${Math.random().toString(36).slice(2, 7)}`, text: `!${1 + Math.floor(Math.random() * 3)}` }); };

// oylama
document.querySelectorAll('[data-vote]').forEach((b) => (b.onclick = () => send({ op: 'vote', action: b.dataset.vote })));
$('#voteToggle').onclick = () => send({ op: 'vote', action: last?.voteEnabled ? 'disable' : 'enable' });
$('#voteEvery').oninput = (e) => { $('#voteEveryLbl').textContent = e.target.value + ' sn'; };
$('#voteEvery').onchange = (e) => send({ op: 'vote', action: 'interval', interval: Number(e.target.value) });

// ses
// Hazır karışım: hafif müzik önde, yağmur kısık (yayın ekranı bu ayarı cihazında saklar)
const setMix = (m) => { for (const [ch, v] of Object.entries(m)) { send({ op: 'chvol', ch, v }); const r = document.querySelector(`[data-vol="${ch}"]`); if (r) r.value = v; } };
$('#mixSoft').onclick = () => setMix({ rain: 0.3, music: 1.5, piano: 1.5, lofi: 1.5 });
$('#mixReset').onclick = () => setMix(Object.fromEntries(CHANNELS.filter((c) => c !== 'sfx').map((c) => [c, 1])));
$('#vol').oninput = (e) => send({ op: 'volume', v: Number(e.target.value) });
// kanal başına aç/kapat + seviye
for (const ch of CHANNELS) {
  const box = document.createElement('div');
  box.innerHTML = `<label><input type="checkbox" checked data-ch="${ch}"> ${CHANNEL_NAMES[ch]}</label><input type="range" min="0" max="1.5" step="0.05" value="1" data-vol="${ch}" aria-label="${CHANNEL_NAMES[ch]} seviyesi">`;
  box.querySelector('[data-ch]').onchange = (e) => send({ op: 'audio', ch, on: e.target.checked });
  box.querySelector('[data-vol]').onchange = (e) => send({ op: 'chvol', ch, v: Number(e.target.value) });
  $('#audioCh').append(box);
}
$('#likeBtn').onclick = () => send({ op: 'like', count: 5, source: 'test' });
$('#followBtn').onclick = () => send({ op: 'follow', user: $('#cUser').value || 'yeni_takipci', source: 'test' });
// canlı yayın: yayıncının gördüğü gerçek olaya elle tepki (TEST etiketi yok)
$('#liveLike').onclick = () => send({ op: 'like', count: 5, source: 'manual' });
$('#liveFollow').onclick = () => { send({ op: 'follow', user: $('#liveUser').value, source: 'manual' }); $('#liveUser').value = ''; };
$('#liveUser').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#liveFollow').click(); });
document.querySelectorAll('[data-live-int]').forEach((b) => (b.onclick = () => send({ op: 'interact', what: b.dataset.liveInt })));
$('#rain').onchange = (e) => send({ op: 'rain', v: Number(e.target.value) });

// otomatik döngü
const autoSend = (patch) => send({ op: 'auto', on: last?.auto?.on ?? true, minutes: Number($('#autoMin').value), pool: last?.auto?.pool ?? 'core', ...patch });
$('#autoToggle').onclick = () => autoSend({ on: !(last?.auto?.on) });
$('#autoMin').oninput = (e) => { $('#autoMinLbl').textContent = e.target.value + ' dk'; };
$('#autoMin').onchange = () => autoSend({});
$('#autoPool').onclick = () => autoSend({ pool: last?.auto?.pool === 'all' ? 'core' : 'all' });

// topluluk hedefi (ücretsiz)
let goalKind = 'like';
$('#goalKind').onclick = () => { goalKind = goalKind === 'like' ? 'follow' : 'like'; $('#goalKind').textContent = goalKind === 'like' ? 'Tür: ❤️ Beğeni' : 'Tür: ➕ Takip'; };
const num = (s) => Number(String(s).replace(/[^0-9]/g, '')) || 0;
$('#goalSet').onclick = () => send({ op: 'goal', action: 'set', kind: goalKind, target: num($('#goalTarget').value) || 100 });
$('#goalClear').onclick = () => send({ op: 'goal', action: 'clear' });
document.querySelectorAll('[data-goal-add]').forEach((b) => (b.onclick = () => send({ op: 'goal', action: 'add', n: Number(b.dataset.goalAdd) })));
$('#goalCurBtn').onclick = () => { send({ op: 'goal', action: 'cur', v: num($('#goalCur').value) }); $('#goalCur').value = ''; };

// ekran
const uiState = { show: true, hints: true, logo: true, gifts: true };
document.querySelectorAll('[data-ui]').forEach((b) => (b.onclick = () => {
  uiState[b.dataset.ui] = !uiState[b.dataset.ui]; b.classList.toggle('on', uiState[b.dataset.ui]);
  send({ op: 'ui', key: b.dataset.ui, value: uiState[b.dataset.ui] });
}));
$('#topPad').onchange = (e) => send({ op: 'ui', key: 'topPad', value: Number(e.target.value) });
$('#langBtn').onclick = () => { lang = lang === 'tr' ? 'en' : 'tr'; $('#langBtn').textContent = 'Dil: ' + lang.toUpperCase(); send({ op: 'lang', v: lang }); };
// confirm() bazı gömülü görünümlerde engellenir: iki dokunuşla onay
let pauseArm = 0;
$('#pauseBtn').onclick = () => {
  const on = !last?.paused;
  if (on && Date.now() - pauseArm > 3000) { pauseArm = Date.now(); $('#pauseBtn').textContent = 'Emin misin? 3 sn içinde tekrar bas'; return; }
  pauseArm = 0; send({ op: 'pause', on });
};
$('#exportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify(last?.stats ?? {}, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `moodworld-oturum-${new Date().toISOString().slice(0, 16)}.json`; a.click();
};

// durum
const moodName = Object.fromEntries(ALL_MOODS.map((m) => [m.id, m.name.tr]));
transport.onMessage((msg) => {
  if (msg.kind !== 'status' || msg.from !== 'stage') return;
  last = msg; lastAt = Date.now(); render();
});
transport.onStatus = () => render();
setInterval(() => { if (Date.now() - lastAt > 3000) render(); }, 1000);
send({ op: 'ping' });

// Eşleşme bekleyen telefonlar (anahtarsız açılan yayın ekranı kod gösterir; burada onaylanır)
if (relay) setInterval(() => {
  fetch(`${relay}/pair/list`, { headers: { 'x-mood-key': key }, cache: 'no-store' }).then((r) => r.json()).then((list) => {
    const box = $('#pairBox'); box.hidden = !list.length;
    box.innerHTML = list.map((p) => `<div style="margin-bottom:6px">📱 Eşleşme isteği <b style="font-size:20px;color:var(--gold)">${p.code}</b><br><small>${p.ip}</small></div><button data-pair="${p.code}" style="width:100%">Onayla (kod telefondakiyle aynıysa)</button>`).join('');
    box.querySelectorAll('[data-pair]').forEach((b) => (b.onclick = () => fetch(`${relay}/pair/approve?code=${b.dataset.pair}`, { method: 'POST', headers: { 'x-mood-key': key } })));
  }).catch(() => {});
}, 3000);

// Röleyle açıldıysa: iPhone'a yazılacak adresi göster
if (relay) {
  fetch(`${relay}/info`, { headers: { 'x-mood-key': key } }).then((r) => r.json()).then((i) => {
    const el = $('#phoneUrl'); if (!el || !i.ips?.length) return;
    el.hidden = false;
    // Ana ekran adresi: anahtarı taşır, İlk Kar ile açılır (iOS "Ana Ekrana Ekle" bu adresi kaydeder)
    const urls = i.ips.map((ip) => `http://${ip}:${i.port}/?ana=1&mood=ilkkar&relay=self&key=${encodeURIComponent(key)}`);
    el.querySelector('code').textContent = urls.join('\n');
    if (globalThis.qrcode) { const qr = qrcode(0, 'M'); qr.addData(urls[0]); qr.make(); $('#phoneQr').innerHTML = qr.createImgTag(5, 0); }
  }).catch(() => {});
}

function render() {
  const alive = last && Date.now() - lastAt < 3000;
  const conn = $('#conn');
  conn.className = 'pill ' + (alive ? 'ok' : 'bad');
  const link = relay ? (transport.status === 'relay-connected' ? 'Wi-Fi rölesi bağlı' : 'röle: yeniden bağlanıyor…') : 'aynı cihaz';
  conn.textContent = alive ? `yayın ekranı bağlı · ${link}${last?.connection === 'relay-connected' || !relay ? '' : ' · ekran yeniden bağlanıyor'}` : `yayın ekranı bulunamadı · ${link}`;
  if (!last) return;
  buildQuick();
  document.querySelectorAll('[data-period]').forEach((b) => b.classList.toggle('on', b.dataset.period === (last.periodMode || 'auto')));
  if (last.trHour != null) { const h = Math.floor(last.trHour), mi = Math.round((last.trHour - h) * 60) % 60; $('#periodNote').textContent = `Şu an: ${last.period === 'day' ? '☀️ öğlen' : '🌙 gece'} · TR saati ${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')} · ${last.periodMode === 'auto' ? 'otomatik (12.00–17.00 gündüz)' : 'elle sabit'}`; }
  document.querySelectorAll('#moods button, #quickMoods button').forEach((b) => b.classList.toggle('on', b.dataset.id === last.mood));
  $('#voteToggle').textContent = 'Otomatik oylama: ' + (last.voteEnabled ? 'açık' : 'kapalı');
  $('#voteToggle').classList.toggle('on', last.voteEnabled);
  const v = last.vote;
  $('#voteView').textContent = v
    ? `${v.closed ? 'SONUÇ' : 'AKTİF'} · kalan ${Math.ceil(v.remaining)} sn\n` + v.options.map((o, i) => `!${i + 1} ${moodName[o.id]}: ${o.count}`).join('\n')
    : `Sıradaki oylama: ${last.voteEnabled ? last.nextVote + ' sn' : 'kapalı'}`;
  $('#autoToggle').textContent = 'Otomatik atmosfer döngüsü: ' + (last.auto?.on ? 'açık' : 'kapalı');
  $('#autoToggle').classList.toggle('on', !!last.auto?.on);
  $('#autoPool').textContent = 'Döngü: ' + (last.auto?.pool === 'all' ? `tüm ${MOODS.length} mod` : 'yayındaki 5 mod');
  document.querySelectorAll('#audioCh [data-ch]').forEach((b) => { b.checked = last.audioEnabled?.[b.dataset.ch] ?? true; });
  $('#pauseBtn').textContent = last.paused ? '▶ YAYINA DÖN' : '⏸ ACİL DURDUR';
  const s = last.stats, bs = last.bus;
  $('#stats').innerHTML = [
    ['Mod', moodName[last.mood]], ['FPS', last.fps], ['Ses', last.audioStarted ? 'açık' : 'dokunuş bekliyor'],
    ['Süre', s.minutes + ' dk'], ['Oy (toplam)', s.votes], ['Farklı oy veren', s.uniqueVoters],
    ['Beğeni (panel+test)', s.likes], ['Takip (panel+test)', s.follows],
    ['Yorum (test)', s.comments.test], ['Yorum (gerçek)', s.comments.real],
    ['Olay: manuel', bs.bySource.manual], ['Olay: test', bs.bySource.test], ['Olay: otomatik', bs.bySource.auto], ['Olay: gerçek', bs.bySource.real],
    ['Tekrar engellenen', bs.duplicate], ['Reddedilen', bs.rejected],
  ].map(([k, v]) => `<div>${k}<b>${v ?? '—'}</b></div>`).join('');
  $('#realNote').textContent = `Gerçek TikTok olay bağlayıcısı: ${last.realConnector}. "Gerçek" kaynaklı olaylar doğrulanamadığı için reddedilir.`;
  $('#errs').textContent = last.errors?.length ? last.errors.map((e) => `${new Date(e.ts).toLocaleTimeString('tr-TR')}  ${e.m}`).join('\n') : 'Hata yok.';
}
