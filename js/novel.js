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

const hero = document.getElementById('nvHero');
const heroImg = document.getElementById('nvImg');
const back = document.getElementById('nvBack');
const kicker = document.getElementById('nvKicker');
const nameEl = document.getElementById('nvName');
const titleEl = document.getElementById('nvTitle');
const creditsEl = document.getElementById('nvCredits');
const bodyEl = document.getElementById('nvBody');

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function rule(isSection) {
    const wrap = el('div', 'nv-rule' + (isSection ? ' is-section' : ''));
    wrap.appendChild(document.createElement('i'));
    return wrap;
}

function render(novel) {
    const kickerText = 'CHAPTER ' + novel.chapter;

    document.title = (novel.title || kickerText) + ' | Trust and Guard';
    back.href = 'story.html#' + novel.tag;

    heroImg.src = novel.hero;
    hero.style.setProperty('--shade', novel.shade);
    kicker.textContent = kickerText;

    if (novel.title) {
        nameEl.textContent = novel.title;
        nameEl.classList.toggle('latin', !!novel.latin);
        nameEl.hidden = false;

        titleEl.appendChild(el('h1', 't' + (novel.latin ? ' latin' : ''), novel.title));
        if (novel.en) titleEl.appendChild(el('span', 'e', novel.en));
        titleEl.hidden = false;
    }

    if (novel.credits && novel.credits.length) {
        novel.credits.forEach(c => {
            const item = el('p', 'nv-credit');
            item.appendChild(el('span', 'lb', c.label));
            item.appendChild(el('span', 'nm', c.name));
            creditsEl.appendChild(item);
        });
        creditsEl.hidden = false;
    }

    if (novel.epigraph) {
        bodyEl.classList.add('has-epigraph');
        const epi = el('div', 'nv-epigraph');
        epi.appendChild(el('p', 'q', novel.epigraph.text));
        if (novel.epigraph.credit) epi.appendChild(el('p', 'c', novel.epigraph.credit));
        bodyEl.appendChild(epi);
        bodyEl.appendChild(rule(false));
    }

    novel.body.forEach(text => {
        bodyEl.appendChild(text === '***' ? rule(true) : el('p', 'nv-p', text));
    });

    if (novel.closing) bodyEl.appendChild(el('p', 'nv-closing', novel.closing));

    const end = el('div', 'nv-end');
    end.appendChild(document.createElement('i'));
    end.appendChild(el('span', '', 'END'));
    end.appendChild(document.createElement('i'));
    bodyEl.appendChild(end);
}

const id = new URLSearchParams(location.search).get('id');

fetch('data/novels.json')
    .then(res => res.json())
    .then(all => {
        if (!all[id]) throw new Error('missing');
        render(all[id]);
    })
    .catch(() => {
        bodyEl.appendChild(el('p', 'nv-closing', '找不到這篇文章，請回到故事頁重新選擇。'));
    });