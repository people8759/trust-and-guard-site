const MIN_R = 0.6;
const MAX_R = 2;
const FULL_SUM = 2.04;

const pad2 = n => String(n).padStart(2, '0');
const pad3 = n => String(n).padStart(3, '0');
const bigSrc = n => 'images/gallery/' + pad3(n) + '.jpg';
const thumbSrc = n => 'images/gallery/t/' + pad3(n) + '.jpg';
const sheetBig = n => 'images/worlds/' + n + '.jpg';
const sheetThumb = n => 'images/worlds/t/' + n + '.jpg';

const viewIntro = document.getElementById('viewIntro');
const viewWorlds = document.getElementById('viewWorlds');
const viewAlbums = document.getElementById('viewAlbums');
const viewAlbum = document.getElementById('viewAlbum');
const goAlbums = document.getElementById('goAlbums');
const goWorlds = document.getElementById('goWorlds');
const statAlbums = document.getElementById('statAlbums');
const statPhotos = document.getElementById('statPhotos');
const statSheets = document.getElementById('statSheets');
const albumsEl = document.getElementById('albums');
const gridEl = document.getElementById('grid');
const albumKicker = document.getElementById('albumKicker');
const albumKicker2 = document.getElementById('albumKicker2');
const albumTitle = document.getElementById('albumTitle');
const albumCount = document.getElementById('albumCount');

const viewer = document.getElementById('viewer');
const vKicker = document.getElementById('vKicker');
const vTitle = document.getElementById('vTitle');
const vStage = document.getElementById('vStage');
const vFit = document.getElementById('vFit');
const vImg = document.getElementById('vImg');
const vCredit = document.getElementById('vCredit');
const vArtist = document.getElementById('vArtist');
const vCur = document.getElementById('vCur');
const vTot = document.getElementById('vTot');
const vStrip = document.getElementById('vStrip');
const vStripIn = document.getElementById('vStripIn');

const sheetEl = document.getElementById('sheet');
const sKicker = document.getElementById('sKicker');
const sTitle = document.getElementById('sTitle');
const sStage = document.getElementById('sStage');
const sScroll = document.getElementById('sScroll');
const sImg = document.getElementById('sImg');
const sZoom = document.getElementById('sZoom');
const sZoomIcon = document.getElementById('sZoomIcon');
const sZoomText = document.getElementById('sZoomText');
const sCur = document.getElementById('sCur');
const sTot = document.getElementById('sTot');
const sStripIn = document.getElementById('sStripIn');

let sheets = [];
let sIndex = 0;
let sheetOpen = false;
let zoomed = false;
let sThumbs = [];

let albums = [];
let curAlbum = null;
let curIndex = 0;
let viewerOpen = false;
let viewerFor = null;
let thumbs = [];

const VIEWS = { intro: viewIntro, worlds: viewWorlds, albums: viewAlbums, album: viewAlbum };
const DEPTH = { intro: 0, worlds: 1, albums: 1, album: 2 };
const scrolls = {};
let curView = 'intro';

if (/^#(albums|worlds|a\d)/.test(location.hash)) {
    viewIntro.hidden = true;
    curView = null;
}

function el(tag, cls, text){
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
}

function makeImg(src, onLoad){
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.addEventListener('load', () => onLoad(img));
    img.src = src;
    return img;
}

function renderAlbums(){
    albumsEl.innerHTML = '';
    let group = null;
    let box = null;
    albums.forEach(a => {
        if (a.group !== group) {
            if (group !== null) albumsEl.appendChild(el('div', 'alb-line'));
            box = el('div', 'alb-group');
            albumsEl.appendChild(box);
            group = a.group;
        }
        box.appendChild(makeAlbum(a));
    });
}

function makeAlbum(a){
    const btn = el('button', 'alb');
    btn.type = 'button';
    btn.setAttribute('aria-label', a.title + '，' + a.images.length + ' 張');

    const cover = el('span', 'alb-cover');
    cover.appendChild(el('i', 'b2'));
    cover.appendChild(el('i', 'b1'));
    const front = el('span', 'front');
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.objectPosition = a.focus || '50% 50%';
    img.src = thumbSrc(a.cover);
    front.appendChild(img);
    cover.appendChild(front);
    btn.appendChild(cover);

    const info = el('span', 'alb-info');
    info.appendChild(el('span', 'alb-idx', 'ALBUM ' + pad2(a.id)));
    info.appendChild(el('span', 'alb-ttl', a.title));
    const cnt = el('span', 'alb-cnt');
    cnt.appendChild(el('b', '', String(a.images.length)));
    cnt.appendChild(el('em', '', 'PHOTOS'));
    info.appendChild(cnt);
    btn.appendChild(info);

    btn.addEventListener('click', () => go('#a' + a.id));
    return btn;
}

function groupRows(list){
    const rows = [];
    let cur = [];
    let sum = 0;
    list.forEach((im, i) => {
        const r = Math.min(MAX_R, Math.max(MIN_R, im.w / im.h));
        cur.push({ im, i, r });
        sum += r;
        if (cur.length === 3 || sum >= FULL_SUM) {
            rows.push({ items: cur, full: true });
            cur = [];
            sum = 0;
        }
    });
    if (cur.length) rows.push({ items: cur, full: false });
    return rows;
}

function renderAlbum(a){
    curAlbum = a;
    const tag = 'ALBUM ' + pad2(a.id);
    albumKicker.textContent = tag;
    albumKicker2.textContent = tag;
    albumTitle.textContent = a.title;
    albumCount.textContent = String(a.images.length);

    gridEl.innerHTML = '';
    groupRows(a.images).forEach(row => {
        const rowEl = el('div', row.full ? 'g-row' : 'g-row part');
        row.items.forEach(({ im, i, r }) => {
            const tile = el('button', 'g-tile');
            tile.type = 'button';
            tile.style.setProperty('--r', r.toFixed(4));
            tile.setAttribute('aria-label', '第 ' + (i + 1) + ' 張');
            const img = new Image();
            img.alt = '';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.addEventListener('load', () => img.classList.add('on'));
            img.src = thumbSrc(im.n);
            tile.appendChild(img);
            tile.addEventListener('click', () => go('#a' + a.id + '/' + (i + 1)));
            rowEl.appendChild(tile);
        });
        gridEl.appendChild(rowEl);
    });
}

function parseHash(){
    if (location.hash === '#albums') return { view: 'albums', album: null, pos: 0, sheet: 0 };
    const w = location.hash.match(/^#worlds(?:\/(\d+))?$/);
    if (w) {
        let sheet = w[1] ? Number(w[1]) : 0;
        if (sheet < 1 || sheet > sheets.length) sheet = 0;
        return { view: 'worlds', album: null, pos: 0, sheet };
    }
    const m = location.hash.match(/^#a(\d+)(?:\/(\d+))?$/);
    if (!m) return { view: 'intro', album: null, pos: 0, sheet: 0 };
    const album = albums.find(x => x.id === Number(m[1]));
    if (!album) return { view: 'intro', album: null, pos: 0, sheet: 0 };
    let pos = m[2] ? Number(m[2]) : 0;
    if (pos < 1 || pos > album.images.length) pos = 0;
    return { view: 'album', album, pos, sheet: 0 };
}

function showView(name){
    if (name === curView) return;
    const prev = curView;
    const up = prev !== null && DEPTH[name] < DEPTH[prev];
    if (prev !== null) {
        scrolls[prev] = window.scrollY;
        VIEWS[prev].hidden = true;
    }
    VIEWS[name].hidden = false;
    curView = name;
    window.scrollTo(0, up ? (scrolls[name] || 0) : 0);
}

function route(){
    const { view, album, pos, sheet } = parseHash();
    if (!sheet) closeSheetUI();
    if (view !== 'album') {
        closeViewerUI();
        showView(view);
        if (sheet) openSheet(sheet - 1);
        return;
    }
    const changed = curAlbum !== album;
    if (changed) renderAlbum(album);
    const was = curView;
    showView('album');
    if (changed && was === 'album') window.scrollTo(0, 0);
    if (pos) openViewer(pos - 1);
    else closeViewerUI();
}

function go(hash){
    history.pushState({ g: 1 }, '', hash);
    route();
}

function up(target){
    if (history.state && history.state.g) {
        history.back();
        return;
    }
    history.replaceState(null, '', target ? '#' + target : location.pathname + location.search);
    route();
}

function closeViewer(){
    if (history.state && history.state.g) {
        history.back();
        return;
    }
    history.replaceState(null, '', '#a' + curAlbum.id);
    route();
}

function closeSheet(){
    if (history.state && history.state.g) {
        history.back();
        return;
    }
    history.replaceState(null, '', '#worlds');
    route();
}

function updateMore(){
    sStage.classList.toggle('more', sScroll.scrollTop + sScroll.clientHeight < sScroll.scrollHeight - 6);
}

function setZoom(on, fx, fy){
    if (fx === undefined) {
        if (on === zoomed) return;
        fx = (sScroll.scrollLeft + sScroll.clientWidth / 2) / sScroll.scrollWidth;
        fy = (sScroll.scrollTop + sScroll.clientHeight / 2) / sScroll.scrollHeight;
    }
    zoomed = on;
    sStage.classList.toggle('zoom', on);
    sZoomIcon.textContent = on ? '−' : '+';
    sZoomText.textContent = on ? '縮小' : '放大';
    sZoom.setAttribute('aria-label', on ? '縮小' : '放大');
    sScroll.scrollLeft = fx * sScroll.scrollWidth - sScroll.clientWidth / 2;
    sScroll.scrollTop = fy * sScroll.scrollHeight - sScroll.clientHeight / 2;
    updateMore();
}

function buildSheetStrip(){
    sStripIn.innerHTML = '';
    sThumbs = sheets.map((s, i) => {
        const btn = el('button', 'v-thumb sh');
        btn.type = 'button';
        btn.setAttribute('aria-label', s.title);
        const img = new Image();
        img.alt = '';
        img.loading = 'lazy';
        const c = s.crop || { w: 100, l: 0, t: 0 };
        img.style.setProperty('--w', c.w + '%');
        img.style.setProperty('--l', c.l + '%');
        img.style.setProperty('--t', c.t + '%');
        img.src = sheetThumb(s.id);
        btn.appendChild(img);
        btn.addEventListener('click', () => goSheet(i));
        sStripIn.appendChild(btn);
        return btn;
    });
}

function showSheet(){
    const s = sheets[sIndex];
    sKicker.textContent = s.kicker;
    sTitle.textContent = s.title;
    sCur.textContent = pad2(sIndex + 1);
    sTot.textContent = '/ ' + pad2(sheets.length);
    sThumbs.forEach((t, i) => t.classList.toggle('on', i === sIndex));

    if (zoomed) setZoom(false);
    sScroll.scrollTo(0, 0);
    sImg.classList.remove('on');
    sImg.onload = () => {
        sImg.classList.add('on');
        updateMore();
    };
    sImg.alt = s.title;
    sImg.width = s.w;
    sImg.height = s.h;
    sImg.src = sheetThumb(s.id);
    updateMore();

    const id = s.id;
    makeImg(sheetBig(id), () => {
        if (sheets[sIndex].id === id) sImg.src = sheetBig(id);
    });
}

function openSheet(i){
    sIndex = i;
    if (!sheetOpen) {
        sheetOpen = true;
        sheetEl.hidden = false;
        document.body.classList.add('viewing');
    }
    showSheet();
}

function closeSheetUI(){
    if (!sheetOpen) return;
    sheetOpen = false;
    sheetEl.hidden = true;
    document.body.classList.remove('viewing');
}

function goSheet(i){
    const next = (i + sheets.length) % sheets.length;
    history.replaceState(history.state, '', '#worlds/' + (next + 1));
    sIndex = next;
    showSheet();
}

function layoutFit(){
    const im = curAlbum.images[curIndex];
    const s = Math.min(vStage.clientWidth / im.w, vStage.clientHeight / im.h);
    vFit.style.width = Math.round(im.w * s) + 'px';
    vFit.style.height = Math.round(im.h * s) + 'px';
}

function buildStrip(){
    vStripIn.innerHTML = '';
    thumbs = curAlbum.images.map((im, i) => {
        const btn = el('button', 'v-thumb');
        btn.type = 'button';
        btn.setAttribute('aria-label', '第 ' + (i + 1) + ' 張');
        const img = new Image();
        img.alt = '';
        img.loading = 'lazy';
        img.src = thumbSrc(im.n);
        btn.appendChild(img);
        btn.addEventListener('click', () => goPhoto(i));
        vStripIn.appendChild(btn);
        return btn;
    });
}

function markStrip(instant){
    thumbs.forEach((t, i) => t.classList.toggle('on', i === curIndex));
    const t = thumbs[curIndex];
    if (!t) return;
    const tr = t.getBoundingClientRect();
    const sr = vStrip.getBoundingClientRect();
    vStrip.scrollBy({ left: tr.left - sr.left - (sr.width - tr.width) / 2, behavior: instant ? 'auto' : 'smooth' });
}

function showPhoto(){
    const im = curAlbum.images[curIndex];
    vCur.textContent = pad2(curIndex + 1);
    layoutFit();
    if (im.artist) {
        vArtist.textContent = im.artist;
        vCredit.hidden = false;
    } else {
        vCredit.hidden = true;
    }

    vImg.classList.remove('on');
    vImg.onload = () => vImg.classList.add('on');
    vImg.src = thumbSrc(im.n);

    const n = im.n;
    makeImg(bigSrc(n), () => {
        if (curAlbum.images[curIndex].n === n) vImg.src = bigSrc(n);
    });

    const len = curAlbum.images.length;
    [curIndex + 1, curIndex - 1].forEach(k => makeImg(bigSrc(curAlbum.images[(k + len) % len].n), () => {}));
}

function openViewer(i){
    curIndex = i;
    const rebuild = !viewerOpen || viewerFor !== curAlbum;
    if (rebuild) {
        viewerOpen = true;
        viewerFor = curAlbum;
        viewer.hidden = false;
        document.body.classList.add('viewing');
        vKicker.textContent = 'ALBUM ' + pad2(curAlbum.id);
        vTitle.textContent = curAlbum.title;
        vTot.textContent = '/ ' + curAlbum.images.length;
        buildStrip();
    }
    showPhoto();
    markStrip(rebuild);
}

function closeViewerUI(){
    if (!viewerOpen) return;
    viewerOpen = false;
    viewer.hidden = true;
    document.body.classList.remove('viewing');
}

function goPhoto(i){
    const len = curAlbum.images.length;
    const next = (i + len) % len;
    history.replaceState(history.state, '', '#a' + curAlbum.id + '/' + (next + 1));
    curIndex = next;
    showPhoto();
    markStrip(false);
}

document.getElementById('vClose').addEventListener('click', closeViewer);
document.getElementById('vPrev').addEventListener('click', () => goPhoto(curIndex - 1));
document.getElementById('vNext').addEventListener('click', () => goPhoto(curIndex + 1));

document.querySelectorAll('[data-act]').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        up(link.dataset.act === 'albums' ? 'albums' : '');
    });
});

goAlbums.addEventListener('click', () => go('#albums'));
goWorlds.addEventListener('click', () => go('#worlds'));

document.querySelectorAll('[data-sheet]').forEach(btn => {
    btn.addEventListener('click', () => go('#worlds/' + btn.dataset.sheet));
});

document.getElementById('sClose').addEventListener('click', closeSheet);
document.getElementById('sPrev').addEventListener('click', () => goSheet(sIndex - 1));
document.getElementById('sNext').addEventListener('click', () => goSheet(sIndex + 1));
sZoom.addEventListener('click', () => setZoom(!zoomed));
sScroll.addEventListener('scroll', updateMore, { passive: true });

document.addEventListener('keydown', e => {
    if (sheetOpen) {
        if (e.key === 'Escape') closeSheet();
        else if (e.key === 'ArrowLeft') goSheet(sIndex - 1);
        else if (e.key === 'ArrowRight') goSheet(sIndex + 1);
        return;
    }
    if (!viewerOpen) return;
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'ArrowLeft') goPhoto(curIndex - 1);
    else if (e.key === 'ArrowRight') goPhoto(curIndex + 1);
});

let tapTime = 0;
let tapX = 0;
let tapY = 0;
let downX = 0;
let downY = 0;
sScroll.addEventListener('pointerdown', e => {
    downX = e.clientX;
    downY = e.clientY;
});
sScroll.addEventListener('pointerup', e => {
    const dx = e.clientX - downX;
    const dy = e.clientY - downY;
    if (!zoomed && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        tapTime = 0;
        goSheet(sIndex + (dx < 0 ? 1 : -1));
        return;
    }
    if (Math.hypot(dx, dy) > 10) return;
    if (e.timeStamp - tapTime < 320 && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 30) {
        tapTime = 0;
        const r = sImg.getBoundingClientRect();
        setZoom(!zoomed, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    } else {
        tapTime = e.timeStamp;
        tapX = e.clientX;
        tapY = e.clientY;
    }
});

let swipeX = 0;
let swipeY = 0;
let swipeId = null;
vStage.addEventListener('pointerdown', e => {
    swipeX = e.clientX;
    swipeY = e.clientY;
    swipeId = e.pointerId;
});
vStage.addEventListener('pointerup', e => {
    if (e.pointerId !== swipeId) return;
    swipeId = null;
    const dx = e.clientX - swipeX;
    const dy = e.clientY - swipeY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) goPhoto(curIndex + (dx < 0 ? 1 : -1));
});
vStage.addEventListener('pointercancel', () => { swipeId = null; });

window.addEventListener('resize', () => {
    if (viewerOpen) layoutFit();
    if (sheetOpen) updateMore();
});
window.addEventListener('popstate', route);

const worldsData = fetch('data/worlds.json')
    .then(res => res.json())
    .catch(() => ({ sheets: [] }));

Promise.all([fetch('data/gallery.json').then(res => res.json()), worldsData])
    .then(([data, worlds]) => {
        albums = data.albums;
        sheets = worlds.sheets;
        statAlbums.textContent = String(albums.length);
        statPhotos.textContent = String(albums.reduce((sum, a) => sum + a.images.length, 0));
        if (sheets.length) statSheets.textContent = String(sheets.length);
        renderAlbums();
        buildSheetStrip();
        route();
    })
    .catch(() => {
        albumsEl.appendChild(el('p', 'alb-error', '相簿讀取失敗，請重新整理頁面再試一次。'));
    });

const bgm = document.getElementById('bgm');
bgm.volume = 0.5;

if (window.parent === window && localStorage.getItem('bgmOn') === '1') {
    bgm.currentTime = parseFloat(localStorage.getItem('bgmTime')) || 0;

    const resume = () => {
        bgm.play().catch(() => {});
        window.removeEventListener('pointerdown', resume);
        window.removeEventListener('keydown', resume);
    };

    bgm.play().catch(() => {
        window.addEventListener('pointerdown', resume);
        window.addEventListener('keydown', resume);
    });
}

window.addEventListener('pagehide', () => {
    if (!bgm.paused) localStorage.setItem('bgmTime', bgm.currentTime);
});

if (window.parent !== window) {
    document.querySelectorAll('a[href="index.html"]').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            parent.postMessage('close-page', location.origin);
        });
    });
}