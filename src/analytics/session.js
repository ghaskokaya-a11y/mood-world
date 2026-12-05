// Oturum istatistikleri — yalnızca toplu sayılar. Kişi bazlı harcama profili TUTULMAZ:
// hediye kayıtlarında kullanıcı adı saklanmaz, sadece tür ve kaynak (real/manual/test) sayılır.
const KEY = 'moodworld.sessions.v1';

export class SessionStats {
  constructor() {
    this.start = Date.now();
    this.moodTime = {}; this.moodChanges = 0; this.currentMood = null; this.moodSince = Date.now();
    this.comments = { real: 0, test: 0 }; this.votes = 0; this.uniqueVoters = new Set();
    this.gifts = { real: {}, manual: {}, test: {} }; this.interactions = {};
    this.errors = 0;
  }
  mood(id) {
    const now = Date.now();
    if (this.currentMood) this.moodTime[this.currentMood] = (this.moodTime[this.currentMood] || 0) + (now - this.moodSince);
    this.currentMood = id; this.moodSince = now; this.moodChanges++;
  }
  comment(source) { this.comments[source === 'real' ? 'real' : 'test']++; }
  vote(userId) { this.votes++; this.uniqueVoters.add(userId); }
  gift(type, source) { const b = this.gifts[source] || this.gifts.test; b[type] = (b[type] || 0) + 1; }
  like(source) { this.likes = (this.likes || 0) + 1; }
  follow(source) { this.follows = (this.follows || 0) + 1; }
  interact(kind) { this.interactions[kind] = (this.interactions[kind] || 0) + 1; }
  summary() {
    const mt = { ...this.moodTime };
    if (this.currentMood) mt[this.currentMood] = (mt[this.currentMood] || 0) + (Date.now() - this.moodSince);
    return {
      start: this.start, minutes: Math.round((Date.now() - this.start) / 60000),
      moodChanges: this.moodChanges, moodSeconds: Object.fromEntries(Object.entries(mt).map(([k, v]) => [k, Math.round(v / 1000)])),
      comments: this.comments, votes: this.votes, uniqueVoters: this.uniqueVoters.size,
      gifts: this.gifts, likes: this.likes || 0, follows: this.follows || 0, interactions: this.interactions, errors: this.errors,
      note: 'Gerçek izleyici sayısı, izlenme süresi, takipçi ve gelir verisi TikTok LIVE Analytics ekranından alınmalıdır; bu uygulama onlara erişemez.',
    };
  }
  save() {
    try {
      const all = JSON.parse(localStorage.getItem(KEY) || '[]');
      all.push({ ...this.summary(), end: Date.now() });
      localStorage.setItem(KEY, JSON.stringify(all.slice(-60)));
    } catch { /* depolama yoksa sessizce geç */ }
  }
  static history() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } }
}
