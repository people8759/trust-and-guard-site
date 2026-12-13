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

const fbody = document.getElementById('fbody');
const fKicker = document.getElementById('fKicker');
const fTitle = document.getElementById('fTitle');
const fCount = document.getElementById('fCount');
const fCards = document.getElementById('fCards');
const fTabs = document.getElementById('fTabs');
const hint = document.getElementById('hint');

const NUMBERS = ['', '', '兩', '三', '四', '五', '六', '七', '八', '九'];
const DEFAULT_FADE = [35.7, 45.2, 53.3];

let tags = [];
let current = null;

function esc(text) {
    return String(text).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
}

function cardHTML(card) {
    const ch = card.ch || 323;
    const iy = card.iy || 224;
    const fade = card.fade || DEFAULT_FADE;
    const vars = `--ch:${ch};--ov:${ch - iy};--fa:${fade[0]};--fb:${fade[1]};--fc:${fade[2]}`;

    const title = card.title
        ? `<h2 class="ch-title"><span class="cn${card.latin ? ' latin' : ''}">${esc(card.title)}</span>${card.en ? `<span class="en">${esc(card.en)}</span>` : ''}</h2>`
        : '';

    const credits = card.credits && card.credits.length
        ? `<div class="ch-credits">${card.credits.map(c => `<p class="ch-credit"><span class="lb">${esc(c.label)}</span><span class="nm">${esc(c.name)}</span></p>`).join('')}</div>`
        : '';

    return `<article class="chapter" style="${vars}">
        <div class="cover">
            <img src="${esc(card.cover)}" alt="" decoding="async">
            <span class="num">${esc(card.num)}</span>
        </div>
        <div class="info">
            <p class="ch-kicker">CHAPTER ${esc(card.num)}</p>
            ${title}
            <p class="ch-desc">${esc(card.synopsis)}</p>
            <div class="ch-actions">
                ${credits}
                <a class="start" href="${esc(card.href)}">開始閱讀<span aria-hidden="true">→</span></a>
            </div>
        </div>
        <span class="corners" aria-hidden="true"></span>
    </article>`;
}

function tabHTML(tag) {
    const letters = [...tag.label].map(c => `<span>${esc(c)}</span>`).join('');
    return `<button class="f-tab" type="button" role="tab" data-id="${esc(tag.id)}" aria-label="${esc(tag.label)}">
        <span class="ti">${esc(tag.index)}</span>
        <span class="td"></span>
        <span class="tt" aria-hidden="true">${letters}</span>
    </button>`;
}

function render(tag, animate) {
    current = tag;
    const count = tag.cards.length;

    fKicker.textContent = tag.kicker;
    fTitle.textContent = tag.label;
    fCount.textContent = `${count} ${count === 1 ? 'STORY' : 'STORIES'}`;
    fCards.innerHTML = tag.cards.map(cardHTML).join('');

    if (count >= 2 && NUMBERS[count]) {
        hint.textContent = `${NUMBERS[count]}個章節可以自由選擇，不需要依序閱讀。`;
        hint.hidden = false;
    } else {
        hint.hidden = true;
    }

    fTabs.querySelectorAll('.f-tab').forEach(tab => {
        const on = tab.dataset.id === tag.id;
        tab.classList.toggle('is-on', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    if (animate) {
        fbody.classList.remove('is-swap');
        void fbody.offsetWidth;
        fbody.classList.add('is-swap');
    }
}

function tagFromHash() {
    const id = location.hash.slice(1);
    return tags.find(t => t.id === id) || tags[0];
}

fTabs.addEventListener('click', e => {
    const tab = e.target.closest('.f-tab');
    if (!tab) return;
    const tag = tags.find(t => t.id === tab.dataset.id);
    if (!tag || tag === current) return;
    history.replaceState(null, '', '#' + tag.id);
    render(tag, true);
});

window.addEventListener('hashchange', () => {
    if (!tags.length) return;
    const tag = tagFromHash();
    if (tag !== current) render(tag, true);
});

fetch('data/stories.json')
    .then(res => res.json())
    .then(data => {
        tags = data.tags;
        fTabs.innerHTML = tags.map(tabHTML).join('');
        render(tagFromHash(), false);
    })
    .catch(() => {
        fCards.innerHTML = '<p class="f-err">載入失敗，請重新整理頁面。</p>';
    });