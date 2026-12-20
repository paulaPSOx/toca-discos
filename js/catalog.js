/* ===== Catálogo: músicas sintetizadas (Web Audio) organizadas em playlists ===== */
const BASES = {
    a: { wave: 'triangle', chords: [[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,56,59,62]], kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
    b: { wave: 'sine',     chords: [[60,64,67,71],[57,60,64,67],[50,53,57,60],[55,59,62,65]], kick: 'x.....x...x.....', snare: '....x.......x..x', hat: '..x...x...x...x.' },
    c: { wave: 'triangle', chords: [[62,65,69,72],[55,59,62,65],[60,64,67,71],[53,57,60,64]], kick: 'x..x..x...x..x..', snare: '................', hat: 'x.x.x.x.x.x.x.x.' }
};
const mk = (id, name, artist, genre, color, b, bpm, shift = 0) =>
    ({ id, name, artist, genre, color, bpm, ...BASES[b], chords: BASES[b].chords.map((c) => c.map((n) => n + shift)) });

const CATALOG = [
    mk('t1', 'Noite em Santos',    'Estúdio Agulha',  'Lo-fi', '#ff9f43', 'a', 74),
    mk('t2', 'Luz de poste',       'Estúdio Agulha',  'Lo-fi', '#ff9f43', 'a', 70, 2),
    mk('t3', 'Último ônibus',      'Duo Sulco',       'Lo-fi', '#ff9f43', 'a', 80, -3),
    mk('t4', 'Domingo de chuva',   'Maré Baixa',      'Chuva', '#4dabf7', 'b', 66),
    mk('t5', 'Vidro embaçado',     'Maré Baixa',      'Chuva', '#4dabf7', 'b', 62, 3),
    mk('t6', 'Guarda-chuva azul',  'Duo Sulco',       'Chuva', '#4dabf7', 'b', 70, -2),
    mk('t7', 'Bossa do vinil',     'Quarteto Rótulo', 'Bossa', '#20c997', 'c', 88),
    mk('t8', 'Café com leite',     'Quarteto Rótulo', 'Bossa', '#20c997', 'c', 92, 2),
    mk('t9', 'Praia vazia',        'Maré Baixa',      'Bossa', '#20c997', 'c', 80, -5)
];
let userFiles = [];
let rockTracks = [];   // prévias de rock carregadas do iTunes ao abrir o app

const PLAYLISTS = [
    { id: 'madrugada', name: 'Lo-fi de madrugada', desc: 'Batidas lentas para varar a noite', color: '#ff9f43', get: () => CATALOG.filter((t) => t.genre === 'Lo-fi') },
    { id: 'chuva',     name: 'Dia de chuva',       desc: 'Acordes suaves e janela embaçada',  color: '#4dabf7', get: () => CATALOG.filter((t) => t.genre === 'Chuva') },
    { id: 'bossa',     name: 'Bossa e café',       desc: 'Para uma tarde sem pressa',         color: '#20c997', get: () => CATALOG.filter((t) => t.genre === 'Bossa') },
    { id: 'rock', name: 'Rock Pesado', desc: 'Linkin Park, Skillet, Evanescence, Guns N’ Roses e AC/DC', color: '#e8453c', get: () => rockTracks },
    { id: 'pop-party-80s', name: 'Pop Party Hits Mix', desc: 'Clássicos pop dançantes dos anos 80', color: '#ff4d8d', get: () => [] },
    { id: 'arquivos',  name: 'Seus arquivos',      desc: 'Músicas que você adicionou do seu computador', color: '#b197fc', get: () => userFiles },
    { id: 'todas',     name: 'Todas as músicas',   desc: 'A biblioteca completa',             color: '#38e1ff', get: () => [...CATALOG, ...userFiles] }
];
