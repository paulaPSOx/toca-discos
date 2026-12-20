/* ===== Biblioteca do Toca-discos: arquivos importados, playlists, favoritos, histórico, ajustes e PWA ===== */
(() => {
    'use strict';
    const $ = (s, r = document) => r.querySelector(s);
    let customPlaylists = [], favorites = new Set(), history = [];
    let timerId = null, editingPlaylistId = null, visualizerFrame = 0;

    const toast = (message) => {
        let el = $('#appToast');
        if (!el) { el = document.createElement('div'); el.id = 'appToast'; el.className = 'app-toast'; el.setAttribute('role', 'status'); document.body.append(el); }
        el.textContent = message; el.classList.add('show');
        clearTimeout(el._timer); el._timer = setTimeout(() => el.classList.remove('show'), 2600);
    };
    // Diálogo de confirmação no mesmo estilo do app (no lugar da caixa nativa do navegador).
    const askConfirm = (message) => new Promise((resolve) => {
        const dialog = $('#confirmDialog'), ok = $('#confirmOk'), cancel = $('#confirmCancel');
        let settled = false;
        const finish = (answer) => {
            if (settled) return;
            settled = true;
            ok.onclick = cancel.onclick = dialog.oncancel = null;
            if (dialog.open) dialog.close();
            resolve(answer);
        };
        $('#confirmMessage').textContent = message;
        ok.onclick = () => finish(true);
        cancel.onclick = () => finish(false);
        dialog.oncancel = () => finish(false);          // tecla Esc
        dialog.showModal();
        cancel.focus();
    });
    const allTracks = () => [...CATALOG, ...userFiles];
    const trackById = id => allTracks().find(t => t.id === id);
    const safeText = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const persistCustomPlaylists = () => TocaDB.saveSettings('customPlaylists', customPlaylists);
    const persistFavorites = () => TocaDB.saveSettings('favorites', [...favorites]);
    const persistHistory = () => TocaDB.saveSettings('history', history.slice(0, 50));

    function registerPlaylist(p) {
        if (PLAYLISTS.some(x => x.id === p.id)) return;
        PLAYLISTS.push({ id: p.id, name: p.name, desc: p.desc, color: p.color || '#9b6bff', get: () => p.trackIds.map(trackById).filter(Boolean) });
    }
    function addCustomPlaylist(name, desc, trackIds = []) {
        const p = { id: 'custom-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)), name, desc, color: ['#9b6bff','#38e1ff','#ff9f43','#20c997'][customPlaylists.length % 4], trackIds };
        customPlaylists.push(p); registerPlaylist(p); persistCustomPlaylists(); return p;
    }
    function decorateLibrary() {
        const target = $('#view');
        if (!target || target.dataset.enhanced === '1') return;
        target.dataset.enhanced = '1';
        const shelf = document.createElement('section');
        shelf.className = 'shelf extra-shelf';
        shelf.innerHTML = `<div class="shelf-heading"><h2>Seu espaço musical</h2><span class="shelf-actions"><button data-extra="favorites">♥ Favoritas</button><button data-extra="history">◷ Histórico</button><button data-extra="edit-playlists">Gerenciar playlists</button></span></div>
            <div class="collection-grid" id="extraCollections">
                <button class="collection-card" data-extra="favorites"><strong>♥</strong><span>Favoritas</span><small>${favorites.size} músicas</small></button>
                <button class="collection-card" data-extra="history"><strong>◷</strong><span>Ouvidas recentemente</span><small>${history.length} registros</small></button>
                <button class="collection-card" data-extra="edit-playlists"><strong>＋</strong><span>Suas playlists</span><small>${customPlaylists.length} criadas</small></button>
            </div>`;
        target.append(shelf);
    }
    const observer = new MutationObserver(() => {
        const v = $('#view');
        if (v && !v.hidden && v.innerHTML && !v.querySelector('.extra-shelf')) decorateLibrary();
        decorateTrackRows();
        decorateQueueRows();
    });
    observer.observe($('#view'), { childList: true, subtree: true });
    const queueObserver = new MutationObserver(decorateQueueRows);
    queueObserver.observe($('#queue'), { childList: true });
    function decorateTrackRows() {
        document.querySelectorAll('.trow[data-track]').forEach(row => {
            if (row.querySelector('.row-actions')) return;
            const id = row.dataset.track;
            const fav = favorites.has(id);
            const actions = document.createElement('span'); actions.className = 'row-actions';
            actions.innerHTML = `<button type="button" data-fav="${safeText(id)}" aria-label="${fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}" title="Favoritar">${fav ? '♥' : '♡'}</button><button type="button" data-add-playlist="${safeText(id)}" aria-label="Adicionar a playlist" title="Adicionar a playlist">＋</button><button type="button" data-edit-track="${safeText(id)}" aria-label="Editar informações" title="Editar informações">✎</button><button type="button" data-remove-track="${safeText(id)}" aria-label="Remover música" title="Remover música">×</button>`;
            row.append(actions);
        });
    }
    function decorateQueueRows() {
        document.querySelectorAll('#queue .trow[data-qi]').forEach(row => {
            if (row.querySelector('.queue-actions')) return;
            row.draggable = true;
            const actions = document.createElement('span'); actions.className = 'queue-actions';
            actions.innerHTML = `<button type="button" data-queue-up="${row.dataset.qi}" aria-label="Mover para cima">↑</button><button type="button" data-queue-remove="${row.dataset.qi}" aria-label="Remover da fila">×</button>`;
            row.append(actions);
        });
    }
    function showTrackCollection(kind) {
        const list = kind === 'favorites' ? [...favorites].map(trackById).filter(Boolean) : history.map(trackById).filter(Boolean);
        tracks = list.length ? list : [...CATALOG];
        if (!list.length) toast(kind === 'favorites' ? 'Você ainda não favoritou músicas.' : 'Seu histórico está vazio.');
        else { select(0, false); location.hash = '#/agora'; }
    }
    function renderPlaylistManager() {
        const old = $('#playlistManager'); if (old) old.remove();
        const panel = document.createElement('section'); panel.id = 'playlistManager'; panel.className = 'playlist-manager';
        panel.innerHTML = `<div class="shelf-heading"><h2>Suas playlists</h2><button id="closePlaylistManager" class="subtle-btn">Fechar</button></div>`;
        if (!customPlaylists.length) panel.insertAdjacentHTML('beforeend','<p class="empty">Você ainda não criou playlists personalizadas.</p>');
        customPlaylists.forEach(p => {
            const line = document.createElement('div'); line.className = 'manager-row';
            line.innerHTML = `<div><b>${safeText(p.name)}</b><small>${safeText(p.desc || 'Sem descrição')} · ${p.trackIds.length} músicas</small></div><div><button data-play-custom="${p.id}">Ouvir</button><button data-edit-playlist="${p.id}">Editar</button><button data-delete-playlist="${p.id}" class="danger-text">Excluir</button></div>`;
            panel.append(line);
        });
        $('#view').append(panel);
    }
    function openPlaylistForm(p = null) {
        editingPlaylistId = p?.id || null;
        $('#playlistDialogTitle').textContent = p ? 'Editar playlist' : 'Nova playlist';
        $('#playlistName').value = p?.name || '';
        $('#playlistDescription').value = p?.desc || '';
        $('#playlistDialog').showModal();
        $('#playlistName').focus();
    }
    function updatePlaylistDialog() {
        const p = customPlaylists.find(x => x.id === editingPlaylistId);
        if (p) { p.name = $('#playlistName').value.trim(); p.desc = $('#playlistDescription').value.trim(); persistCustomPlaylists(); }
        else addCustomPlaylist($('#playlistName').value.trim(), $('#playlistDescription').value.trim());
        $('#playlistDialog').close(); route(); toast('Playlist salva.');
    }

    // Persistência de áudio: arquivos são armazenados como Blob no IndexedDB.
    async function restoreAudio() {
        try {
            const saved = await TocaDB.getAll('audio');
            saved.forEach(item => {
                if (userFiles.some(t => t.id === item.id)) return;
                const url = URL.createObjectURL(item.blob);
                userFiles.push({ id: item.id, name: item.name, artist: item.artist || 'Seu arquivo', genre: 'Seus arquivos', color: item.color || '#b197fc', url, dur: item.dur || 0, fileName: item.fileName });
            });
        } catch (e) { console.warn('Biblioteca local não pôde ser restaurada:', e); }
        route();
    }
    // Importação persistente: o mesmo identificador é usado na interface e no IndexedDB.
    $('#files').addEventListener('change', async e => {
        e.stopImmediatePropagation();
        const files = [...e.target.files];
        for (const file of files) {
            const id = 'u' + Date.now() + Math.random().toString(36).slice(2, 8);
            const url = URL.createObjectURL(file);
            const color = PALETTE[userFiles.length % PALETTE.length];
            const item = { id, name: file.name.replace(/\.[^.]+$/, ''), artist: 'Seu arquivo', fileName: file.name, blob: file, color };
            userFiles.push({ id, name: item.name, artist: item.artist, genre: 'Seus arquivos', color, url, fileName: file.name });
            try { await TocaDB.put('audio', item); }
            catch { toast('Não foi possível guardar este arquivo. Verifique o espaço disponível.'); }
            const probe = new Audio(url);
            probe.onloadedmetadata = async () => {
                const track = userFiles.find(t => t.id === id);
                if (track) track.dur = probe.duration;
                try { await TocaDB.put('audio', { ...item, dur: probe.duration }); } catch {}
                if ($('#nowView').hidden) route();
            };
        }
        e.target.value = '';
        location.hash = '#/lista/arquivos';
        route();
        if (files.length) toast(`${files.length} música(s) adicionada(s) à biblioteca.`);
    }, true);

    document.addEventListener('keydown', e => {
        if (e.target.matches('input,textarea,select,[contenteditable="true"]')) return;
        if (e.code === 'ArrowRight' && e.altKey) { next(); return; }
        if (e.code === 'ArrowLeft' && e.altKey) { prev(); return; }
        if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey) { vol.value = Number(vol.value) === 0 ? 0.7 : 0; vol.dispatchEvent(new Event('input')); return; }
        const row = e.target.closest('.trow[role="button"]');
        if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); row.click(); }
    });
    let draggedQueueIndex = null;
    document.addEventListener('dragstart', e => {
        const row = e.target.closest('#queue .trow[data-qi]');
        if (!row) return;
        draggedQueueIndex = Number(row.dataset.qi);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(draggedQueueIndex));
        row.classList.add('is-dragging');
    });
    document.addEventListener('dragover', e => {
        const row = e.target.closest('#queue .trow[data-qi]');
        if (row) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }
    });
    document.addEventListener('drop', e => {
        const row = e.target.closest('#queue .trow[data-qi]');
        if (!row || draggedQueueIndex === null) return;
        e.preventDefault();
        const target = Number(row.dataset.qi), from = draggedQueueIndex;
        if (from > trackIdx && target > trackIdx && from !== target) {
            const [moved] = tracks.splice(from, 1); tracks.splice(target, 0, moved);
            render(); decorateQueueRows(); toast('Fila reorganizada.');
        }
        draggedQueueIndex = null;
    });
    document.addEventListener('dragend', e => {
        e.target.closest('#queue .trow')?.classList.remove('is-dragging');
        draggedQueueIndex = null;
    });
    document.addEventListener('click', async e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.id === 'newPlaylist') { openPlaylistForm(); return; }
        if (b.id === 'settingsBtn') { $('#settingsDialog').showModal(); return; }
        if (b.dataset.fav) {
            const id = b.dataset.fav; favorites.has(id) ? favorites.delete(id) : favorites.add(id);
            await persistFavorites(); b.textContent = favorites.has(id) ? '♥' : '♡'; b.setAttribute('aria-label', favorites.has(id) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'); toast(favorites.has(id) ? 'Adicionada às favoritas.' : 'Removida das favoritas.'); return;
        }
        if (b.dataset.removeTrack) {
            const id = b.dataset.removeTrack, t = userFiles.find(x => x.id === id);
            if (!t) { toast('As faixas do catálogo original não podem ser removidas.'); return; }
            if (!(await askConfirm(`Remover "${t.name}" da biblioteca?`))) return;
            if (cur()?.id === id) { setPlaying(false); }
            URL.revokeObjectURL(t.url); userFiles = userFiles.filter(x => x.id !== id);
            await TocaDB.remove('audio', id); favorites.delete(id); await persistFavorites(); route(); toast('Música removida.'); return;
        }
        if (b.dataset.addPlaylist) {
            if (!customPlaylists.length) { toast('Crie uma playlist primeiro.'); openPlaylistForm(); return; }
            const options = customPlaylists.map((p,i) => `${i+1}. ${p.name}`).join('\\n');
            const choice = Number(prompt(`Adicionar a qual playlist?\\n${options}\\nDigite o número:`));
            const p = customPlaylists[choice-1];
            if (!p) return;
            if (!p.trackIds.includes(b.dataset.addPlaylist)) p.trackIds.push(b.dataset.addPlaylist);
            await persistCustomPlaylists(); toast(`Adicionada à playlist ${p.name}.`); return;
        }
        if (b.dataset.editTrack) {
            const t = trackById(b.dataset.editTrack); if (!t) return;
            const name = prompt('Nome da música:', t.name); if (name === null || !name.trim()) return;
            const artist = prompt('Artista:', t.artist); if (artist === null) return;
            t.name = name.trim(); t.artist = artist.trim() || 'Artista desconhecido';
            const saved = await TocaDB.getAll('audio'); const item = saved.find(x => x.id === t.id);
            if (item) await TocaDB.put('audio', { ...item, name: t.name, artist: t.artist });
            route(); toast('Informações atualizadas.'); return;
        }
        if (b.dataset.extra === 'favorites' || b.dataset.extra === 'history') { showTrackCollection(b.dataset.extra); return; }
        if (b.dataset.extra === 'edit-playlists') { renderPlaylistManager(); return; }
        if (b.id === 'closePlaylistManager') { $('#playlistManager')?.remove(); return; }
        if (b.dataset.deletePlaylist) {
            if (!(await askConfirm('Excluir esta playlist? As músicas originais não serão apagadas.'))) return;
            customPlaylists = customPlaylists.filter(p => p.id !== b.dataset.deletePlaylist);
            const i = PLAYLISTS.findIndex(p => p.id === b.dataset.deletePlaylist); if (i >= 0) PLAYLISTS.splice(i, 1);
            await persistCustomPlaylists(); renderPlaylistManager(); toast('Playlist excluída.'); return;
        }
        if (b.dataset.playCustom) {
            const p = customPlaylists.find(x => x.id === b.dataset.playCustom);
            const list = p ? p.trackIds.map(trackById).filter(Boolean) : [];
            if (list.length) { tracks = list; select(0, true); location.hash = '#/agora'; }
            else toast('Adicione músicas à playlist antes de reproduzir.');
            return;
        }
        if (b.dataset.editPlaylist) { openPlaylistForm(customPlaylists.find(p => p.id === b.dataset.editPlaylist)); return; }
        if (b.id === 'shuffleBtn') {
            mode.shuffle = !mode.shuffle; b.classList.toggle('on', mode.shuffle); b.setAttribute('aria-pressed', String(mode.shuffle)); TocaDB.saveSettings('shuffle', mode.shuffle); toast(mode.shuffle ? 'Ordem aleatória ativada.' : 'Ordem original ativada.'); return;
        }
        if (b.id === 'repeatBtn') {
            mode.repeat = mode.repeat === 'off' ? 'all' : mode.repeat === 'all' ? 'one' : 'off';
            b.classList.toggle('on', mode.repeat !== 'off'); b.textContent = mode.repeat === 'one' ? '↻ 1' : '↻ Repetir';
            b.setAttribute('aria-pressed', String(mode.repeat !== 'off')); TocaDB.saveSettings('repeat', mode.repeat); toast('Repetição: ' + ({off:'desativada',all:'playlist',one:'uma música'}[mode.repeat])); return;
        }
        if (b.dataset.queueRemove !== undefined) {
            const index = Number(b.dataset.queueRemove);
            if (index > trackIdx && index < tracks.length) { tracks.splice(index, 1); render(); toast('Faixa removida da fila.'); } return;
        }
        if (b.dataset.queueUp !== undefined) {
            const index = Number(b.dataset.queueUp);
            if (index > trackIdx + 1 && index < tracks.length) {
                [tracks[index-1], tracks[index]] = [tracks[index], tracks[index-1]];
                render(); decorateQueueRows();
            } return;
        }
    });

    $('#playlistForm').addEventListener('submit', e => { e.preventDefault(); if ($('#playlistName').value.trim()) updatePlaylistDialog(); });
    $('#playlistManager')?.addEventListener('submit', e => e.preventDefault());
    $('#settingsDialog').addEventListener('click', e => { if (e.target === $('#settingsDialog')) $('#settingsDialog').close(); });
    $('#playlistDialog').addEventListener('click', e => { if (e.target === $('#playlistDialog')) $('#playlistDialog').close(); });

    // Histórico atualizado quando uma faixa é selecionada.
    const originalSelect = select;
    window.addEventListener('hashchange', () => setTimeout(decorateLibrary, 0));
    // Capture track selections through delegated click and persist current track periodically.
    document.addEventListener('click', e => {
        const row = e.target.closest('[data-track]');
        if (row) {
            const id = row.dataset.track;
            history = [id, ...history.filter(x => x !== id)].slice(0, 50);
            persistHistory();
        }
    });

    document.querySelectorAll('[data-theme]').forEach(btn => btn.addEventListener('click', () => TocaDB.saveSettings('theme', btn.dataset.theme)));
    // Equalizador: filtros da cadeia Web Audio do player.
    [['eqLow','eqLowNode'],['eqMid','eqMidNode'],['eqHigh','eqHighNode']].forEach(([input, node]) => {
        $('#' + input).addEventListener('input', e => {
            if (window[node]) window[node].gain.value = Number(e.target.value);
            TocaDB.saveSettings(input, Number(e.target.value));
        });
    });
    $('#startTimer').onclick = () => {
        const minutes = Math.max(1, Math.min(240, Number($('#timerMinutes').value) || 1));
        clearTimeout(timerId);
        $('#timerStatus').textContent = `A reprodução será interrompida em ${minutes} minuto(s).`;
        timerId = setTimeout(() => { setPlaying(false); $('#timerStatus').textContent = 'Temporizador concluído. Reprodução pausada.'; }, minutes * 60000);
        TocaDB.saveSettings('timerMinutes', minutes);
    };
    $('#cancelTimer').onclick = () => { clearTimeout(timerId); timerId = null; $('#timerStatus').textContent = 'Temporizador cancelado.'; };
    $('#exportData').onclick = async () => {
        const audio = await TocaDB.getAll('audio');
        const payload = { exportedAt: new Date().toISOString(), favorites: [...favorites], history, playlists: customPlaylists, audioFiles: audio.map(x => ({ id:x.id, name:x.name, artist:x.artist, fileName:x.fileName })) };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'toca-discos-biblioteca.json'; a.click(); URL.revokeObjectURL(url);
        toast('Arquivo de dados exportado. Os áudios não são incluídos no JSON.');
    };
    $('#clearData').onclick = async () => {
        if (!(await askConfirm('Isso apagará músicas importadas, playlists, favoritos e histórico deste navegador. Continuar?'))) return;
        await TocaDB.clearAll();
        userFiles.forEach(t => { if (t.url) URL.revokeObjectURL(t.url); }); userFiles = [];
        favorites.clear(); history = []; customPlaylists = [];
        try { localStorage.removeItem('tema'); } catch {}
        for (let i = PLAYLISTS.length - 1; i >= 0; i--) if (PLAYLISTS[i].id.startsWith('custom-')) PLAYLISTS.splice(i,1);
        setPlaying(false); route(); toast('Dados locais apagados. O catálogo original foi preservado.');
        $('#settingsDialog').close();
    };

    // Visualizador: usa o AnalyserNode já conectado ao áudio sintetizado.
    function drawVisualizer() {
        const canvas = $('#visualizer'), c = canvas.getContext('2d');
        const draw = () => {
            visualizerFrame = requestAnimationFrame(draw);
            const w = canvas.width, h = canvas.height;
            c.clearRect(0,0,w,h);
            if (window.analyserNode) {
                const data = new Uint8Array(window.analyserNode.frequencyBinCount);
                window.analyserNode.getByteFrequencyData(data);
                const gap = 4, barW = (w - gap * data.length) / data.length;
                data.forEach((v,i) => {
                    const bh = Math.max(2, v / 255 * h);
                    const grad = c.createLinearGradient(0,h,0,h-bh);
                    grad.addColorStop(0, getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#38e1ff');
                    grad.addColorStop(1, getComputedStyle(document.documentElement).getPropertyValue('--accent2').trim() || '#9b6bff');
                    c.fillStyle = grad; c.fillRect(i*(barW+gap),h-bh,barW,bh);
                });
            } else {
                c.fillStyle = 'rgba(150,150,180,.35)';
                for(let i=0;i<48;i++) c.fillRect(i*15+2,48-Math.sin(i*.45)*4,7,4);
            }
        };
        draw();
    }

    async function init() {
        try {
            await TocaDB.open();
            customPlaylists = await TocaDB.loadSettings('customPlaylists', []);
            favorites = new Set(await TocaDB.loadSettings('favorites', []));
            history = await TocaDB.loadSettings('history', []);
            customPlaylists.forEach(registerPlaylist);
            mode.shuffle = await TocaDB.loadSettings('shuffle', false);
            mode.repeat = await TocaDB.loadSettings('repeat', 'off');
            const theme = await TocaDB.loadSettings('theme', null);
            if (theme) setTheme(theme);
            for (const [input,key] of [['eqLow','eqLow'],['eqMid','eqMid'],['eqHigh','eqHigh']]) {
                const value = await TocaDB.loadSettings(key, 0); $('#'+input).value = value;
            }
            $('#shuffleBtn').classList.toggle('on', mode.shuffle);
            $('#shuffleBtn').setAttribute('aria-pressed', String(mode.shuffle));
            $('#repeatBtn').classList.toggle('on', mode.repeat !== 'off');
            $('#repeatBtn').textContent = mode.repeat === 'one' ? '↻ 1' : '↻ Repetir';
            $('#repeatBtn').setAttribute('aria-pressed', String(mode.repeat !== 'off'));
            await restoreAudio();
        } catch (e) {
            console.warn('Recursos locais avançados indisponíveis:', e);
            toast('Alguns recursos de armazenamento exigem navegador moderno e execução em localhost ou HTTPS.');
        }
        decorateLibrary(); decorateTrackRows(); drawVisualizer();
        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
            navigator.serviceWorker.register('./sw.js').catch(err => console.warn('PWA indisponível:', err));
        }
    }
    init();
})();