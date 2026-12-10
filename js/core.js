// 公共：阶段状态、开发错误提示、图片加载、音频管理
const STAGES = ['OPENING_TEXT','OPENING_DISSOLVE','INTRO_VIDEO','WAIT_ENTER','INTRO_TEXT','TEXT_DISSOLVE','FLOWER_SHOWCASE','FLOWER_SELECTION','BOUQUET_REVEAL','PERSONALITY_REVEAL','FLOWER_SCANNING','WAVE_TRANSITION','MEDAL_REVEAL','FINAL_PHOTO'];
let _si = -1;
const setStage = n => { // 只允许按顺序前进，重复/越级触发直接拒绝
  const i = STAGES.indexOf(n);
  if (i !== _si + 1) { console.warn('[FZ] 拒绝重复/越级阶段：', n); return false; }
  _si = i; document.body.dataset.stage = n; return true;
};
const dev = m => { console.error('[FZ] ' + m); const d = $('dev'); d.hidden = false; if (!d.textContent.includes(m)) d.append(m + '\n'); };
const missing = (el, src) => { dev('素材加载失败：' + src); const d = document.createElement('div'); d.className = el.className + ' missing'; d.textContent = '缺少素材\n' + src; el.replaceWith(d); };
const mkImg = (src, cls, alt = '') => { const i = new Image(); i.className = cls; i.alt = alt; i.draggable = false; i.onerror = () => missing(i, src); i.src = src; return i; };

const Snd = {
  bgm: null, click: null, ok: true, live: new Set(), ctx: null, clickBuffer: null,
  init() {
    if (this.bgm) return;
    const A = FZ.audio;
    this.bgm = new Audio(A.bgm); this.bgm.loop = true; this.bgm.preload = 'auto'; this.bgm.volume = .85;
    this.bgm.addEventListener('error', () => dev('音乐加载失败：' + A.bgm));
    // Keep one primed media element as an iOS Safari fallback.
    this.click = new Audio(A.click); this.click.preload = 'auto'; this.click.load();
    this.click.addEventListener('error', () => { this.ok = false; dev('音效文件缺失：' + A.click); });
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      try {
        this.ctx = new AC({ latencyHint: 'interactive' });
        fetch(A.click).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
          .then(b => this.ctx.decodeAudioData(b)).then(buf => { this.clickBuffer = buf; })
          .catch(() => {});
      } catch (e) {}
    }
  },
  warm(el) {
    if (!el || el._w || !el.paused) return; el._w = 1; const m = el.muted; el.muted = true;
    const p = el.play();
    if (p) p.then(() => { if (!el._real) { el.pause(); el.currentTime = 0; } el.muted = el._real ? false : m; }).catch(() => { el.muted = m; el._w = 0; });
  },
  unlock() {
    this.warm(this.bgm); this.warm(this.click);
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },
  playClick() {
    if (!this.ok) return;
    // Decoded WebAudio starts immediately and avoids per-click network/decode delay.
    if (this.ctx && this.clickBuffer && this.ctx.state === 'running') {
      try {
        const source = this.ctx.createBufferSource();
        source.buffer = this.clickBuffer; source.connect(this.ctx.destination); source.start(0);
        return;
      } catch (e) {}
    }
    // Fallback: reuse the already-preloaded audio element instead of constructing Audio on every tap.
    if (this.click) {
      try {
        this.click.pause(); this.click.currentTime = 0;
        const p = this.click.play(); if (p) p.catch(() => {});
      } catch (e) {}
    }
  },
  startBgm() {
    const b = this.bgm; if (this.want) return; this.want = true; b._real = 1; b.muted = false; b.loop = true;
    const play = () => { if (b.paused) b.play().catch(() => {}); };
    b.addEventListener('pause', () => setTimeout(play, 50));
    b.addEventListener('ended', () => { b.currentTime = 0; play(); });
    document.addEventListener('visibilitychange', play);
    ['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, play));
    setInterval(play, 1500); play();
  }
};
