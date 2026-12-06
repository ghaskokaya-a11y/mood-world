// node --test tests/   (bağımlılık gerektirmez)
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus, makeEvent } from '../src/events/bus.js';
import { Voting, parseComment } from '../src/voting/voting.js';
import { validateCommand, cleanText } from '../src/security/commands.js';
import { MOODS, CORE_MOODS } from '../src/moods/moods.js';
import { createStage } from '../src/engine/stage.js';
import { GIFTS } from '../src/events/gifts.js';

test('30 mod tanımlı, ilk 5 tam, her modun sözü/sesi/rengi var', () => {
  assert.equal(MOODS.length, 30);
  assert.deepEqual(CORE_MOODS, ['dusunce', 'uyku', 'yalnizlik', 'huzur', 'hayal']);
  for (const m of MOODS) {
    assert.ok(m.quote.tr && m.quote.en && m.name.tr, m.id);
    assert.ok(['sit', 'lie', 'back'].includes(m.pose), m.id);
    assert.ok(Array.isArray(m.env.wallTop) && typeof m.audio.music === 'number', m.id);
  }
  assert.equal(new Set(MOODS.map((m) => m.id)).size, 30);
});

test('tekrarlanan olay ikinci kez işlenmez', () => {
  const bus = new EventBus(); let n = 0; bus.on('MOOD_CHANGE', () => n++);
  const e = makeEvent('MOOD_CHANGE', { id: 'huzur' }, 'manual');
  assert.equal(bus.emit(e).ok, true);
  assert.equal(bus.emit(e).reason, 'duplicate');
  assert.equal(n, 1); assert.equal(bus.stats.duplicate, 1);
});

test('doğrulanmamış "real" olaylar, bayat olaylar ve sahte kaynak reddedilir', () => {
  const bus = new EventBus();
  assert.equal(bus.emit(makeEvent('GIFT_RECEIVED', {}, 'real')).reason, 'unverified-real');
  const old = makeEvent('MOOD_CHANGE', {}, 'manual'); old.ts -= 10 * 60 * 1000;
  assert.equal(bus.emit(old).reason, 'stale');
  const spoof = makeEvent('MOOD_CHANGE', {}, 'test'); spoof.source = 'real';
  assert.equal(bus.emit(spoof).reason, 'source-mismatch');
  assert.equal(bus.emit({ id: 'manual-xxxxxx', type: 'HACK', ts: Date.now(), source: 'manual' }).reason, 'bad-type');
});

test('yorum ayrıştırma (Türkçe karakterler dahil)', () => {
  assert.deepEqual(parseComment('!Düşünce'), { kind: 'mood', mood: 'dusunce' });
  assert.deepEqual(parseComment('!YALNIZLIK'), { kind: 'mood', mood: 'yalnizlik' });
  assert.deepEqual(parseComment('!2'), { kind: 'vote', option: 2 });
  assert.deepEqual(parseComment('!oyla 3'), { kind: 'vote', option: 3 });
  assert.deepEqual(parseComment('!oyla huzur'), { kind: 'voteMood', mood: 'huzur' });
  assert.deepEqual(parseComment('!çay'), { kind: 'interact', what: 'cay' });
  assert.equal(parseComment('merhaba'), null);
});

test('oylama: kişi başı 1 oy, eşitlikte öngörülebilir sonuç, hediye etkisi yok', () => {
  let winner = null;
  const v = new Voting({ interval: 10, duration: 5, onResult: (w) => (winner = w), rand: () => 0.5 });
  v.start('dusunce');
  assert.equal(v.active.options.length, 3);
  assert.ok(!v.active.options.some((o) => o.id === 'dusunce'));
  assert.equal(v.vote('ali', 2), true);
  assert.equal(v.vote('ali', 1), false); // ikinci oy yok
  assert.equal(v.vote('ayse', 2), true);
  assert.equal(v.vote('can', 9), false);
  v.tick(6, 'dusunce');
  assert.equal(winner, v.history[0].options[1].id);
  assert.equal(Voting.prototype.gift, undefined); // oylama modülünün hediye girişi yok
});

test('oylama dışı öneriler sonraki seçeneklere girer', () => {
  const v = new Voting({ rand: () => 0.1 });
  v.request('hayal'); v.request('hayal'); v.request('uyku');
  v.start('dusunce');
  assert.equal(v.active.options[0].id, 'hayal');
});

test('komut doğrulama beyaz liste + temizleme', () => {
  assert.equal(validateCommand({ op: 'eval', code: 'x' }), null);
  assert.equal(validateCommand({ op: 'mood', id: 'yok' }), null);
  assert.equal(validateCommand({ op: 'gift', type: 'gul', source: 'real' }), null); // panel 'real' üretemez
  assert.deepEqual(validateCommand({ op: 'gift', type: 'gul', source: 'manual', user: ' a‮b ' }), { op: 'gift', type: 'gul', source: 'manual', user: 'ab' });
  assert.equal(cleanText('x'.repeat(100)).length, 24);
  assert.equal(validateCommand({ op: 'vote', action: 'interval', interval: 5 }).interval, 30);
});

test('sahne: tüm modlar ve hediyeler hatasız güncellenir/çizilir', () => {
  const calls = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 100 }) : k.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  const st = createStage();
  for (const m of MOODS) { st.setMood(m.id); for (let i = 0; i < 45; i++) st.update(1 / 30); st.render(calls); }
  for (const g of Object.keys(GIFTS)) { assert.equal(st.gift(g, { source: 'test' }), true); st.update(0.5); st.render(calls); }
  for (const k of ['kedi', 'cay', 'kahve', 'yagmur']) assert.equal(st.interact(k, {}), true);
  assert.equal(st.gift('yok'), false);
});

test('60 dakikalık simülasyon: durum sınırlı kalır (sızıntı yok)', () => {
  const st = createStage(); const ids = MOODS.map((m) => m.id);
  for (let s = 0; s < 3600 * 10; s++) {
    if (s % 600 === 0) st.setMood(ids[(s / 600) % 20]);
    if (s % 200 === 0) st.gift('yildiz', { source: 'test', user: 'u' + s });
    st.update(0.1);
  }
  assert.ok(st.state.transients.length < 5 && st.state.toasts.length <= 3);
  assert.ok(Number.isFinite(st.state.env.rain) && Number.isFinite(st.state.cat.x));
});

test("beğeni ve takip tepkileri; beğeniler baloncuk spam'i üretmez", () => {
  const st = createStage();
  for (let i = 0; i < 50; i++) st.like({ source: 'test' });
  assert.equal(st.state.likes, 50);
  assert.ok(st.state.transients.filter((g) => g.kind === 'likes').length <= 1);
  assert.equal(st.state.toasts.length, 0);
  st.follow({ user: 'Çağrı_Şenol', source: 'test' });
  assert.equal(st.state.toasts.at(-1).text, 'Hoş geldin Çağrı_Şenol!');
  assert.equal(st.state.toasts.at(-1).test, true);
});

test('canlı yayın tepkileri: beğeni/takip yalnızca manual veya test kaynağı alır', async () => {
  const { validateCommand } = await import('../src/security/commands.js');
  assert.equal(validateCommand({ op: 'follow', user: 'Şükrü_Çağlayan', source: 'manual' }).source, 'manual');
  assert.equal(validateCommand({ op: 'follow', user: 'x', source: 'real' }).source, 'test'); // "gerçek" taklit edilemez
  assert.equal(validateCommand({ op: 'like', count: 99, source: 'manual' }).count, 20);
});

test('hediyeler moda uyar: renk, cümle ve tepki; rastgelelik ve büyüklük farkı yok', async () => {
  const { MOOD_GROUP, paletteOf, thanksText } = await import('../src/events/giftMood.js');
  const { MOODS } = await import('../src/moods/moods.js');
  for (const m of MOODS) assert.ok(MOOD_GROUP[m.id], `grup eksik: ${m.id}`);
  assert.notDeepEqual(paletteOf('ilkkar'), paletteOf('cosku'));
  assert.equal(thanksText('huzun', 'tr', 'Ayşe', 1), thanksText('huzun', 'tr', 'Ayşe', 1)); // deterministik
  assert.match(thanksText('cosku', 'tr', '', 0), /dostum/);
  const { createStage } = await import('../src/engine/stage.js');
  const a = createStage({ mood: 'huzun' }), b = createStage({ mood: 'huzun' });
  a.gift('gul', { user: 'x', source: 'manual' }); b.gift('galaksi', { user: 'x', source: 'manual' });
  assert.equal(a.state.toasts.at(-1).text, b.state.toasts.at(-1).text); // ucuz/pahalı aynı sıcaklık
  assert.ok(a.state.overrides.lamp && a.state.overrides.cat); // destek grubu: ışık + kedi
  assert.deepEqual(a.state.transients.at(-1).pal, paletteOf('huzun'));
});

/* ---------- ☀️ Öğlen yayını (DAY MODE) ---------- */
import { DAY_MOODS, MOOD_BY_ID, isDayMood, setOf, periodAt, SHOW_MOODS } from '../src/moods/moods.js';

test('öğlen: 5 gündüz modu tanımlı, gece listesi (30) değişmedi', () => {
  assert.deepEqual(DAY_MOODS, ['kafe', 'okyanus', 'zen', 'calisma', 'bulut']);
  assert.equal(MOODS.length, 30);
  for (const id of DAY_MOODS) {
    const m = MOOD_BY_ID[id];
    assert.ok(m.day && m.scene === id && m.pose === 'sit' && m.name.tr && m.quote.tr, id);
    assert.equal(m.audio.rain, 0, id + ' gündüz yağmursuz');
    assert.ok(Object.entries(m.audio).every(([k, v]) => k === '_key' || (v >= 0 && v <= 1)), id);
    assert.ok(m.audio.music + m.audio.piano + m.audio.lofi > 0.6, id + ' müzik önde');
  }
  assert.equal(setOf('zen'), DAY_MOODS); assert.equal(setOf('ilkkar'), SHOW_MOODS);
  // gece modu seviyeleri yeni kanalları sıfırlar (gündüzden geceye geçince su/kuş susar)
  assert.equal(MOOD_BY_ID.ilkkar.audio.water, 0); assert.equal(MOOD_BY_ID.ilkkar.audio.birds, 0);
});

test('öğlen: Türkiye saatine göre 12.00–17.00 gündüz (cihaz saat diliminden bağımsız)', () => {
  const at = (utc) => periodAt(new Date(utc));
  assert.equal(at('2026-12-06T08:59:00Z'), 'night'); // TR 11:59
  assert.equal(at('2026-12-06T09:00:00Z'), 'day');   // TR 12:00
  assert.equal(at('2026-12-06T13:59:00Z'), 'day');   // TR 16:59
  assert.equal(at('2026-12-06T14:00:00Z'), 'night'); // TR 17:00
  assert.equal(at('2026-07-01T10:30:00Z'), 'day');   // yaz: TR yine UTC+3
});

test('öğlen: sahneler, geçiş perdesi, hediye ve yorum tepkileri hatasız çizilir', () => {
  const calls = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 100 }) : k.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  const st = createStage({ mood: 'ilkkar' });
  st.setMood('kafe'); assert.ok(st.state.sceneSwap);
  for (let i = 0; i < 20; i++) { st.update(1 / 30); st.render(calls); }
  assert.equal(st.state.sceneId, 'kafe');
  for (const id of DAY_MOODS) {
    st.setMood(id); for (let i = 0; i < 45; i++) { st.update(1 / 30); st.render(calls); }
    assert.equal(st.state.sceneId, id);
    st.gift('kelebek', { source: 'test', user: 'u' });
    assert.ok(st.state.transients.some((g) => g.kind === 'dayGift' && g.scene === id));
    assert.equal(st.interact('selam', { user: 'Elif' }), true);
    for (let i = 0; i < 30; i++) { st.update(1 / 10); st.render(calls); }
  }
  st.setMood('dusunce'); for (let i = 0; i < 45; i++) st.update(1 / 30);
  assert.equal(st.state.sceneId, 'room'); assert.ok(!isDayMood(st.state.moodId));
  assert.ok(validateCommand({ op: 'period', mode: 'day' }) && !validateCommand({ op: 'period', mode: 'x' }));
  assert.equal(parseComment('!selam')?.what, 'selam');
});
