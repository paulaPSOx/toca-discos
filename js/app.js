/* ===== Interface: início, busca, playlists e toca-discos ===== */
const view = $('#view'), nowView = $('#nowView'), searchIn = $('#search');
let q = '';
let onlineResults = [], onlineRequest = null, onlineSearchToken = 0;
const onlineTrackById = new Map();

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PL = (id) => PLAYLISTS.find((p) => p.id === id);
const d33 = (T) => (T.url ? T.dur || 0 : LEN * 60 / (T.bpm * 4));
const found = () => { const s = q.trim().toLowerCase(); return [...CATALOG, ...userFiles].filter((t) => [t.name, t.artist, t.genre || ''].join(' ').toLowerCase().includes(s)); };
const ctxList = (id) => (id === 'busca' ? found() : (PL(id) || PL('todas')).get());

const cover = (c, label, fab) => `<span class="cover" style="--c:${c}"><span class="vinyl"></span><b>${esc(label)}</b>${fab === undefined ? '' : `<span class="fab"${fab ? ` data-playpl="${fab}"` : ''}>${ICON_PLAY}</span>`}</span>`;
const row = (T, i, ctx) => `<div class="trow" role="button" tabindex="0" data-track="${T.id}" data-ctx="${ctx}" data-tid="${T.id}"><span class="n">${i + 1}<span class="eq"><i></i><i></i><i></i></span></span><span class="vinyl thumb" style="--label:${T.color}"></span><span class="txt"><b>${esc(T.name)}</b><i>${esc(T.artist)}</i></span><span class="t">${fmt(d33(T))}</span></div>`;
const trackCard = (t) => `<button class="card" data-track="${t.id}" data-ctx="todas">${cover(t.color, t.name, '')}<h3>${esc(t.name)}</h3><p>${esc(t.artist)}</p></button>`;

/* ----- iTunes: conversão de resultado em faixa e busca por artista ----- */
const itunesTrack = (item) => ({
    id: `itunes-${item.trackId}`, name: item.trackName, artist: item.artistName,
    genre: item.primaryGenreName || 'Música online', color: PALETTE[Number(item.trackId) % PALETTE.length],
    url: item.previewUrl || '', dur: item.trackTimeMillis ? Math.min(30, item.trackTimeMillis / 1000) : 30,
    storeUrl: item.trackViewUrl || item.collectionViewUrl || 'https://www.apple.com/br/itunes/',
    artwork: item.artworkUrl100 || '', source: 'iTunes'
});

let jsonpCount = 0;
function itunesSearch(params) {
    return new Promise((resolve, reject) => {
        const name = `tocaDiscosJsonp${++jsonpCount}`;
        const script = document.createElement('script');
        const done = () => { script.remove(); delete window[name]; window.clearTimeout(timer); };
        const timer = window.setTimeout(() => { done(); reject(new Error('tempo esgotado')); }, 10000);
        window[name] = (data) => { done(); resolve(data.results || []); };
        script.onerror = () => { done(); reject(new Error('falha na rede')); };
        script.src = `https://itunes.apple.com/search?${new URLSearchParams({ ...params, callback: name })}`;
        document.head.append(script);
    });
}

/* ----- Rock ao entrar: prévias de 30s das bandas abaixo; a primeira fica pronta no player ----- */
const ROCK_ARTISTS = ['Linkin Park', 'Skillet', 'Evanescence', 'Guns N\' Roses', 'AC/DC'];
async function loadRock() {
    try {
        const groups = await Promise.all(ROCK_ARTISTS.map((artist) =>
            itunesSearch({ term: artist, attribute: 'artistTerm', country: 'br', media: 'music', entity: 'song', limit: '12' })
                .then((items) => {
                    const seen = new Set();
                    return items.filter((i) => i.previewUrl && i.trackName && !seen.has(i.trackName.toLowerCase()) && seen.add(i.trackName.toLowerCase()))
                        .slice(0, 4).map(itunesTrack);
                })
                .catch(() => [])));
        // intercala as bandas: 1 de cada, depois a 2ª de cada...
        const mixed = [];
        for (let i = 0; i < 4; i++) groups.forEach((g) => { if (g[i]) mixed.push(g[i]); });
        if (!mixed.length) return;
        rockTracks = mixed;
        const untouched = !playing && trackIdx === 0 && tracks.length === CATALOG.length && tracks[0] === CATALOG[0];
        if (untouched) { tracks = rockTracks.slice(); select(0, false); }
        if (!location.hash || location.hash === '#/' || location.hash === '#/lista/rock') route();
    } catch (e) { /* sem internet: o catálogo sintetizado continua disponível */ }
}

/* ----- telas ----- */
function feature(h) {
    // Destaque principal: Rock Pesado (começa com Linkin Park). Sem internet, usa a Lo-fi sintetizada.
    const f = rockTracks.length ? PL('rock') : PL('madrugada');
    return `<section class="feature" style="--c:${f.color}"><div class="fcopy"><h2>${esc(f.name)}</h2><p>${esc(f.desc)}</p>
        <div class="fact"><button class="pillbtn main" data-playpl="${f.id}">${ICON_PLAY} Ouvir agora</button><button class="pillbtn" data-open="${f.id}">Ver playlist</button></div></div>
        <span class="vinyl fvinyl" style="--label:${f.color}"></span></section>`;
}
function homeView() {
    const h = new Date().getHours(), g = h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const list = [...CATALOG, ...userFiles];
    return `<h1 class="page">${g}</h1>
    ${feature(h)}
    <div class="tiles">${PLAYLISTS.map((p) => `<button class="tile" data-open="${p.id}"><span class="sq" style="--c:${p.color}"></span>${esc(p.name)}</button>`).join('')}
        <button class="tile" data-go="agora"><span class="sq" style="--c:#9b6bff"></span>Toca-discos</button></div>
    <section class="shelf genre-shelf"><h2>Explore por estilo</h2><p class="search-note">Descubra músicas no catálogo online.</p><div class="chips genre-chips">${[['Pop','pop music'],['Rock','rock music'],['Gospel','gospel music'],['Eletrônica','electronic dance music']].map(([label,term]) => `<button class="chip genre-chip" data-genre="${term}">${label}</button>`).join('')}</div></section>
    <section class="shelf"><h2>Para ouvir agora</h2><div class="rail">${list.map(trackCard).join('')}</div></section>
    <section class="shelf"><h2>Playlists</h2><div class="rail">${PLAYLISTS.map((p) => `<button class="card" data-open="${p.id}">${cover(p.color, p.name, p.id)}<h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p></button>`).join('')}</div></section>`;
}
function playlistView(id) {
    const p = PL(id), l = p.get();
    if (id === 'pop-party-80s') return `<header class="hero" style="--c:${p.color}">${cover(p.color, p.name)}<div><h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p><p class="pills"><span>Década de 1980</span><span>Pop · Dance · Synth-pop</span></p></div></header><section class="search-section online-section"><h2>Clássicos dos anos 80</h2><p class="search-note">Uma seleção de sucessos pop da década. As prévias dependem da disponibilidade no catálogo online.</p><div id="onlineResults" aria-live="polite"><p class="empty compact-empty">Carregando os hits dos anos 80…</p></div></section>`;
    if (id === 'rock' && !l.length) return `<header class="hero" style="--c:${p.color}">${cover(p.color, p.name)}<div><h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p></div></header><p class="empty">Carregando as prévias de rock… Se nada aparecer, verifique sua conexão e recarregue a página.</p>`;
    return `<header class="hero" style="--c:${p.color}">${cover(p.color, p.name)}<div><h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p><p class="pills"><span>${l.length} músicas</span><span>${Math.round(l.reduce((a, t) => a + d33(t), 0) / 60)} min</span></p></div></header>
    ${l.length ? `<button class="bigplay" data-playpl="${id}" aria-label="Tocar playlist">${ICON_PLAY}</button>${l.map((t, i) => row(t, i, id)).join('')}`
               : '<p class="empty">Você ainda não adicionou músicas. Use o botão “Adicionar músicas”, no alto da página, para tocar seus próprios arquivos.</p>'}`;
}
function searchView() {
    if (!q.trim()) return `<h1 class="page">Buscar</h1><div class="genres">${PLAYLISTS.slice(0, 3).map((p) => `<button class="genre" style="--c:${p.color}" data-open="${p.id}">${esc(p.name)}</button>`).join('')}</div>`;
    const l = found();
    return `<h1 class="page">Resultados</h1>
        <section class="search-section"><h2>Na sua biblioteca</h2>${l.length ? l.map((t, i) => row(t, i, 'busca')).join('') : `<p class="empty compact-empty">Nenhuma música local encontrada para “${esc(q)}”.</p>`}</section>
        <section class="search-section online-section"><h2>Pesquisar no catálogo online</h2><p class="search-note">Resultados do iTunes Store. As prévias disponíveis são trechos promocionais.</p><div id="onlineResults" aria-live="polite"><p class="empty compact-empty">Pesquisando músicas…</p></div></section>`;
}

function searchOnline(term) {
    const host = $('#onlineResults');
    if (!host || !term.trim()) return;
    if (onlineRequest) {
        onlineRequest.script?.remove();
        if (onlineRequest.callbackName) delete window[onlineRequest.callbackName];
        window.clearTimeout(onlineRequest.timeout);
    }
    const token = ++onlineSearchToken;
    host.innerHTML = '<p class="empty compact-empty">Buscando no catálogo online…</p>';
    window.clearTimeout(window.__onlineSearchDelay);
    window.__onlineSearchDelay = window.setTimeout(() => {
        const callbackName = `tocaDiscosSearch${token}`;
        const params = new URLSearchParams({ term, country: 'br', media: 'music', entity: 'song', limit: '18', lang: 'pt_br', callback: callbackName });
        const script = document.createElement('script');
        const request = { script, callbackName, timeout: null };
        onlineRequest = request;
        const cleanup = () => {
            script.remove();
            delete window[callbackName];
            window.clearTimeout(request.timeout);
            if (onlineRequest === request) onlineRequest = null;
        };
        window[callbackName] = (data) => {
            cleanup();
            if (token !== onlineSearchToken || !$('#onlineResults')) return;
            onlineResults = (data.results || []).filter((item) => item.trackName && item.artistName);
            onlineTrackById.clear();
            onlineResults.forEach((item) => onlineTrackById.set(String(item.trackId), itunesTrack(item)));
            host.innerHTML = onlineResults.length ? `<div class="online-list">${onlineResults.map((item) => {
                const id = String(item.trackId), track = onlineTrackById.get(id);
                const art = item.artworkUrl100 ? `<img src="${esc(item.artworkUrl100)}" alt="Capa de ${esc(item.trackName)}" loading="lazy">` : `<span class="online-placeholder">♫</span>`;
                return `<article class="online-track"><div class="online-art">${art}</div><div class="online-meta"><b>${esc(track.name)}</b><span>${esc(track.artist)}</span><small>${esc(item.collectionName || 'Single')} · iTunes</small></div><div class="online-actions">${track.url ? `<button class="online-play" type="button" data-online-track="${id}" aria-label="Ouvir prévia de ${esc(track.name)}">${ICON_PLAY}</button>` : '<span class="no-preview">Sem prévia</span>'}<a href="${esc(track.storeUrl)}" target="_blank" rel="noopener noreferrer" class="store-link">Abrir no iTunes</a></div></article>`;
            }).join('')}</div><p class="itunes-credit">Prévia fornecida pelo iTunes. As prévias são reproduzidas por streaming e não são armazenadas.</p>` : `<p class="empty compact-empty">Nenhuma música encontrada no catálogo online para “${esc(term)}”.</p>`;
        };
        script.onerror = () => {
            cleanup();
            if (token === onlineSearchToken && $('#onlineResults')) host.innerHTML = '<p class="empty compact-empty">Não foi possível carregar os resultados online. Verifique sua conexão e tente novamente.</p>';
        };
        request.timeout = window.setTimeout(() => {
            cleanup();
            if (token === onlineSearchToken && $('#onlineResults')) host.innerHTML = '<p class="empty compact-empty">A pesquisa online demorou demais. Tente novamente.</p>';
        }, 12000);
        script.src = `https://itunes.apple.com/search?${params}`;
        document.head.append(script);
    }, 500);
}

function route() {
    const [, r, a] = location.hash.split('/');
    const now = r === 'agora';
    nowView.hidden = !now; view.hidden = now;
    document.querySelectorAll('[data-nav]').forEach((n) => n.classList.toggle('on', n.dataset.nav === (r || 'inicio')));
    if (!now) view.innerHTML = r === 'busca' ? searchView() : r === 'lista' && PL(a) ? playlistView(a) : homeView();
    if (r === 'busca' && q.trim()) searchOnline(q.trim());
    if (r === 'lista' && a === 'pop-party-80s') searchOnline('1980s pop hits 80s');
    $('.content').scrollTop = 0;
    render();
}

function render() {
    const T = cur();
    document.body.classList.toggle('is-playing', playing);
    document.documentElement.style.setProperty('--label', T.color);
    record.dataset.t = T.name;
    $('#thumb').style.setProperty('--label', T.color);
    $('#title').textContent = $('#barTitle').textContent = T.name;
    $('#artist').textContent = $('#barArtist').textContent = T.artist;
    playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    playBtn.setAttribute('aria-label', playing ? 'Pausar' : 'Tocar');
    document.querySelectorAll('#speeds .chip').forEach((b) => b.classList.toggle('on', +b.dataset.rpm === rpm));
    const nxt = tracks.slice(trackIdx + 1, trackIdx + 5);
    $('#queueWrap').hidden = !nxt.length;
    $('#queue').innerHTML = nxt.map((t, i) => `<div class="trow" role="button" tabindex="0" data-qi="${trackIdx + 1 + i}"><span class="n">${i + 1}</span><span class="vinyl thumb" style="--label:${t.color}"></span><span class="txt"><b>${esc(t.name)}</b><i>${esc(t.artist)}</i></span><span class="t">${fmt(d33(t))}</span></div>`).join('');
    document.querySelectorAll('[data-tid]').forEach((e) => e.classList.toggle('on', e.dataset.tid === T.id));
    syncMediaSession(T);
}

/* ----- Media Session: título, capa e botões na tela de bloqueio e nas teclas de mídia ----- */
function syncMediaSession(T) {
    if (!('mediaSession' in navigator)) return;
    const art = T.artwork ? T.artwork.replace('100x100', '512x512') : new URL('icons/icon-512.png', location.href).href;
    navigator.mediaSession.metadata = new MediaMetadata({
        title: T.name, artist: T.artist, album: 'Toca-discos',
        artwork: [{ src: art, sizes: '512x512', type: T.artwork ? 'image/jpeg' : 'image/png' }]
    });
    navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
}
if ('mediaSession' in navigator) {
    const actions = {
        play: () => setPlaying(true), pause: () => setPlaying(false),
        previoustrack: () => prev(), nexttrack: () => next(),
        seekto: (d) => { const T = cur(); if (d.seekTime != null && dur(T)) seekTo(d.seekTime / dur(T)); }
    };
    Object.entries(actions).forEach(([name, fn]) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch (e) { /* ação não suportada */ } });
}

/* ----- ações ----- */
function playIn(list, i) { tracks = list.slice(); select(i, true); }

document.addEventListener('click', (e) => {
    const t = e.target;
    const online = t.closest('[data-online-track]');
    if (online) {
        const track = onlineTrackById.get(online.dataset.onlineTrack);
        if (track && track.url) { tracks = [track]; select(0, true); location.hash = '#/agora'; }
        return;
    }
    if (t.closest('.row-actions, .queue-actions')) return;
    const pp = t.closest('[data-playpl]');
    if (pp) { e.preventDefault(); const l = PL(pp.dataset.playpl).get(); if (l.length) playIn(l, 0); return; }
    const tr = t.closest('[data-track]');
    if (tr) {
        const l = ctxList(tr.dataset.ctx), i = l.findIndex((x) => x.id === tr.dataset.track);
        if (i >= 0) (l[i] === cur() ? setPlaying(!playing) : playIn(l, i));
        return;
    }
    const qi = t.closest('[data-qi]');
    if (qi) { select(+qi.dataset.qi, true); return; }
    const op = t.closest('[data-open]');
    if (op) { location.hash = '#/lista/' + op.dataset.open; return; }
    const go = t.closest('[data-go]');
    if (go) { location.hash = '#/' + go.dataset.go; return; }
    const genre = t.closest('[data-genre]');
    if (genre) { q = genre.dataset.genre; searchIn.value = q; location.hash = '#/busca'; if (location.hash === '#/busca') route(); }
});
window.addEventListener('hashchange', route);
searchIn.oninput = () => { q = searchIn.value; location.hash === '#/busca' ? route() : (location.hash = '#/busca'); };

playBtn.onclick = () => setPlaying(!playing);
$('#prev').onclick = prev;
$('#next').onclick = next;
document.querySelectorAll('#speeds .chip').forEach((b) => {
    b.onclick = () => { rpm = +b.dataset.rpm; el.playbackRate = rate(); spinBoost(); render(); };
});
seek.oninput = () => { seeking = true; setFill(seek, seek.value / 1000); $('#cur').textContent = fmt(seek.value / 1000 * dur(cur())); };
seek.onchange = () => { seekTo(seek.value / 1000); seeking = false; };
vol.oninput = () => { if (master) master.gain.value = vol.value; el.volume = 1; setFill(vol, vol.value); };
crackleBox.onchange = updateCrackle;
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); setPlaying(!playing); }
});

$('#files').onchange = (e) => {
    [...e.target.files].forEach((f, k) => {
        const url = URL.createObjectURL(f);
        const T = { id: 'u' + Date.now() + k, name: f.name.replace(/\.[^.]+$/, ''), artist: 'Seu arquivo', genre: 'Seus arquivos', color: PALETTE[userFiles.length % PALETTE.length], url };
        userFiles.push(T);
        const a = new Audio(url);
        a.onloadedmetadata = () => { T.dur = a.duration; if (nowView.hidden) route(); };
    });
    e.target.value = '';
    location.hash === '#/lista/arquivos' ? route() : (location.hash = '#/lista/arquivos');
};

setFill(vol, vol.value);
route();
loadRock();

/* ----- tema de cores (fica salvo no navegador) ----- */
const THEMES = { claro: ['#4f6fff', '#9b6bff'], oceano: ['#38e1ff', '#9b6bff'], sol: ['#ffb04d', '#ff4d8d'], floresta: ['#4ade80', '#22d3ee'], uva: ['#c084fc', '#f472b6'] };
function setTheme(n) {
    const t = THEMES[n] || THEMES.oceano, s = document.documentElement.style;
    s.setProperty('--accent', t[0]); s.setProperty('--accent2', t[1]);
    document.querySelectorAll('[data-theme]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.theme === n));
    document.body.classList.toggle('light-theme', n === 'claro');
    try { localStorage.setItem('tema', n); } catch (e) { /* sem armazenamento */ }
}
document.querySelectorAll('[data-theme]').forEach((b) => { b.onclick = () => setTheme(b.dataset.theme); });
let savedTheme = 'oceano';
try { savedTheme = localStorage.getItem('tema') || savedTheme; } catch (e) { /* sem armazenamento */ }
setTheme(savedTheme);
