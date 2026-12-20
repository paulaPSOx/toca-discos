const PALETTE = ['#7b5fc7', '#c2447a', '#d9a441', '#3f8f8a', '#c8553d'];
const LEN = 512;                                   // 32 compassos por música sintetizada

const $ = (s) => document.querySelector(s);
const bgDisc = $('#bgDisc'), record = $('#record'), arm = $('#arm');
const playBtn = $('#play'), vol = $('#vol'), crackleBox = $('#crackle'), seek = $('#seek');
const spinEls = document.querySelectorAll('#thumb, .logo');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';

const mode = { shuffle: false, repeat: 'off' };   // repeat: 'off' | 'all' | 'one'
let tracks = [...CATALOG], trackIdx = 0, rpm = 33.3, playing = false, seeking = false;
const cur = () => tracks[trackIdx];
const rate = () => rpm / 33.3;                      // 45 rpm = mais rápido e mais agudo, como no vinil
const sixteenth = (T) => 60 / (T.bpm * rate()) / 4;
const dur = (T) => (T.url ? T.dur || 0 : LEN * sixteenth(T));
const fmt = (s) => (isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00');

/* arquivos do usuário tocam num <audio>, com velocidade e tom variando juntos */
const el = new Audio();
// Permite que prévias hospedadas em outro domínio sejam processadas pelo Web Audio quando o servidor autoriza CORS.
// Esta configuração precisa existir antes de definir el.src.
el.crossOrigin = 'anonymous';
el.preservesPitch = el.mozPreservesPitch = el.webkitPreservesPitch = false;
el.volume = 0.7;
el.onended = () => {
    if (mode.repeat === 'one') { el.currentTime = 0; playElement(); }
    else next();
};
el.onerror = () => {
    playing = false;
    render();
    console.warn('Não foi possível carregar o áudio desta faixa:', el.error);
};
function playElement() {
    const attempt = el.play();
    if (attempt && typeof attempt.catch === 'function') {
        attempt.catch((error) => {
            playing = false;
            render();
            console.warn('A reprodução do áudio foi bloqueada ou falhou:', error);
        });
    }
}

/* ===== Animação: fundo gira devagar e ganha "boost" a cada ação ===== */
let bgAngle = 0, bgBoost = 0, recAngle = 0, recSpeed = 0, last = performance.now(), armCss = '';
const spinBoost = (extra = 420) => { bgBoost = Math.min(bgBoost + extra, 1200); };

function progress() {
    const T = cur();
    if (T.url) return el.duration ? el.currentTime / el.duration : 0;
    if (!playing || !ctx || !bus) return step / LEN;
    const s = sixteenth(T), f = Math.min(1, Math.max(0, (ctx.currentTime - (nextT - s)) / s));
    return Math.max(0, step - 1 + f) / LEN;
}
const setFill = (input, p) => input.style.setProperty('--p', p * 100 + '%');

function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    const target = playing ? rpm * 6 : 0;
    recSpeed += (target - recSpeed) * (1 - Math.exp(-dt * (playing ? 1.6 : 0.7)));
    bgBoost *= Math.exp(-dt / 1.2);
    if (!reduce) {
        recAngle = (recAngle + recSpeed * dt) % 360;
        bgAngle = (bgAngle + (3.6 + recSpeed * 0.08 + bgBoost) * dt) % 360;
    }
    record.style.transform = `rotate(${recAngle}deg)`;
    spinEls.forEach((e) => { e.style.transform = `rotate(${recAngle}deg)`; });
    bgDisc.style.transform = `translate(-50%, -50%) rotate(${bgAngle}deg)`;

    const p = Math.min(1, progress()), d = dur(cur());
    if (!seeking) { seek.value = p * 1000; setFill(seek, p); $('#cur').textContent = fmt(p * d); }
    $('#dur').textContent = fmt(d);
    const a = playing ? `rotate(${(26 + p * 14).toFixed(1)}deg)` : 'rotate(0deg)';   // agulha caminha para o centro
    if (a !== armCss) { armCss = a; arm.style.transform = a; }
    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ===== Áudio sintetizado ===== */
let ctx, master, bus, crackleGain, noiseBuf, timer, step = 0, nextT = 0;
let eqLowNode, eqMidNode, eqHighNode, analyserNode, mediaElementSource;
Object.defineProperties(window, { eqLowNode: { get: () => eqLowNode }, eqMidNode: { get: () => eqMidNode }, eqHighNode: { get: () => eqHighNode }, analyserNode: { get: () => analyserNode } });
const mtof = (n) => 440 * Math.pow(2, (n - 69) / 12);

function initAudio() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = vol.value;
    eqLowNode = ctx.createBiquadFilter(); eqLowNode.type = 'lowshelf'; eqLowNode.frequency.value = 180;
    eqMidNode = ctx.createBiquadFilter(); eqMidNode.type = 'peaking'; eqMidNode.frequency.value = 1000; eqMidNode.Q.value = 0.8;
    eqHighNode = ctx.createBiquadFilter(); eqHighNode.type = 'highshelf'; eqHighNode.frequency.value = 4500;
    analyserNode = ctx.createAnalyser(); analyserNode.fftSize = 128; analyserNode.smoothingTimeConstant = 0.82;
    master.connect(eqLowNode).connect(eqMidNode).connect(eqHighNode).connect(analyserNode).connect(ctx.destination);
    // Encaminha também os arquivos importados pela mesma cadeia de EQ e visualização.
    if (!mediaElementSource) mediaElementSource = ctx.createMediaElementSource(el);
    el.volume = 1;
    mediaElementSource.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const n = noiseBuf.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    const cb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), c = cb.getChannelData(0);
    for (let i = 0; i < c.length; i++) {
        c[i] = (Math.random() * 2 - 1) * 0.015;
        if (Math.random() < 0.00012) c[i] = (Math.random() * 2 - 1) * (0.3 + Math.random() * 0.6);
    }
    const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter();
    src.buffer = cb; src.loop = true;
    hp.type = 'highpass'; hp.frequency.value = 800;
    crackleGain = ctx.createGain(); crackleGain.gain.value = 0;
    src.connect(hp).connect(crackleGain).connect(master);
    src.start();
}
function updateCrackle() {
    if (crackleGain) crackleGain.gain.setTargetAtTime(playing && crackleBox.checked ? 0.35 : 0, ctx.currentTime, 0.3);
}
function env(g, t, a, d, peak) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function tone(type, f, t, d, peak, cut) {
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = f * rate();
    lp.type = 'lowpass'; lp.frequency.value = cut;
    env(g, t, 0.02, d, peak);
    o.connect(lp).connect(g).connect(bus);
    o.start(t); o.stop(t + d + 0.1);
}
function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130 * rate(), t);
    o.frequency.exponentialRampToValueAtTime(45 * rate(), t + 0.12);
    env(g, t, 0.005, 0.25, 0.9);
    o.connect(g).connect(bus);
    o.start(t); o.stop(t + 0.4);
}
function hit(t, filter, freq, d, peak) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = filter; f.frequency.value = freq;
    env(g, t, 0.003, d, peak);
    s.connect(f).connect(g).connect(bus);
    s.start(t, Math.random()); s.stop(t + d + 0.05);
}
function playStep(s, t, sx) {
    const T = cur(), i = s % 16, ch = T.chords[Math.floor(s / 16) % 4];
    const tt = t + (i % 2 ? sx * 0.12 : 0);                      // swing lo-fi
    if (i === 0) ch.forEach((n) => tone(T.wave, mtof(n), t, sx * 15, 0.09, 1200));
    if (i === 10) ch.slice(1).forEach((n) => tone(T.wave, mtof(n), tt, sx * 3, 0.04, 1400));
    if (i === 0 || i === 8) tone('sine', mtof(ch[0] - 12), t, sx * 6, 0.35, 400);
    if (T.kick[i] === 'x') kick(tt);
    if (T.snare[i] === 'x') hit(tt, 'bandpass', 1800, 0.14, 0.25);
    if (T.hat[i] === 'x') hit(tt, 'highpass', 7000, 0.04, i % 4 === 0 ? 0.14 : 0.08);
}
function tick() {
    const sx = sixteenth(cur()), tr = trackIdx;
    while (nextT < ctx.currentTime + 0.15) {
        playStep(step, nextT, sx);
        nextT += sx;
        if (++step >= LEN) {                                      // fim da faixa: segue para a próxima
            clearInterval(timer);
            setTimeout(() => { if (playing && trackIdx === tr && step >= LEN) next(); }, Math.max(0, (nextT - ctx.currentTime) * 1000));
            return;
        }
    }
}
function startMusic(lead = 1.0) {
    stopMusic();
    if (step >= LEN) step = 0;
    bus = ctx.createGain();
    bus.connect(master);
    nextT = ctx.currentTime + lead;                              // lead: tempo para a agulha pousar
    timer = setInterval(tick, 25);
}
function stopMusic() {
    clearInterval(timer);
    if (bus) {
        const old = bus;
        old.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
        setTimeout(() => old.disconnect(), 1000);
        bus = null;
    }
}

/* ===== Controles do player ===== */
function setPlaying(on) {
    initAudio(); ctx.resume();
    playing = on;
    if (cur().url) { on ? playElement() : el.pause(); } else { on ? startMusic() : stopMusic(); }
    updateCrackle(); spinBoost(); render();
}
function select(i, autoplay) {
    stopMusic(); el.pause();
    trackIdx = i; step = 0;
    const T = cur();
    if (T.url) { el.src = T.url; el.playbackRate = rate(); }
    playing = autoplay;
    if (autoplay) { initAudio(); ctx.resume(); T.url ? playElement() : startMusic(); }
    updateCrackle(); spinBoost(600); render();
}
function next() {
    if (!tracks.length) return;
    if (mode.repeat === 'one') { select(trackIdx, true); return; }
    if (mode.shuffle && tracks.length > 1) {
        let candidate = trackIdx;
        while (candidate === trackIdx) candidate = Math.floor(Math.random() * tracks.length);
        select(candidate, playing); return;
    }
    if (trackIdx >= tracks.length - 1 && mode.repeat !== 'all') {
        setPlaying(false); return;
    }
    select((trackIdx + 1) % tracks.length, playing);
}
function prev() {
    if (progress() * dur(cur()) > 3) seekTo(0);
    else select((trackIdx - 1 + tracks.length) % tracks.length, playing);
}
function seekTo(p) {
    const T = cur();
    if (T.url) { if (el.duration) el.currentTime = p * el.duration; }
    else { step = Math.min(LEN - 16, Math.floor(p * LEN / 16) * 16); if (playing) startMusic(0.1); }
}

