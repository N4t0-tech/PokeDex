const POKEMON_COUNT = 151;

const TYPE_COLORS = {
    normal: '#A8A77A', fire: '#EE8130', water: '#6390F0',
    electric: '#F7D02C', grass: '#7AC74C', ice: '#96D9D6',
    fighting: '#C22E28', poison: '#A33EA1', ground: '#E2BF65',
    flying: '#A98FF3', psychic: '#F95587', bug: '#A6B91A',
    rock: '#B6A136', ghost: '#735797', dragon: '#6F35FC',
    dark: '#705746', steel: '#B7B7CE', fairy: '#D685AD',
};

const R = [
    { id: 'common', label: 'Común', stars: 1, color: '#8d6e63', glow: 'rgba(141,110,99,0.4)', bg: 'linear-gradient(135deg,#a1887f,#6d4c41)' },
    { id: 'rare', label: 'Raro', stars: 2, color: '#9e9e9e', glow: 'rgba(158,158,158,0.5)', bg: 'linear-gradient(135deg,#bdbdbd,#757575)' },
    { id: 'ultra', label: 'Ultra Raro', stars: 3, color: '#ffb300', glow: 'rgba(255,179,0,0.6)', bg: 'linear-gradient(135deg,#ffd54f,#ff8f00)' },
    { id: 'secret', label: 'Secreto', stars: 5, color: '#ff4081', glow: 'rgba(255,64,129,0.7)', bg: 'linear-gradient(135deg,#ff80ab,#d500f9)' },
];

const R_ORDER = { secret: 0, ultra: 1, rare: 2, common: 3 };
const $ = id => document.getElementById(id);

let pulling = false;
let pulls = +localStorage.getItem('pulls') || 0;
let col = JSON.parse(localStorage.getItem('col') || '{}');

function calcR(exp) {
    return exp >= 250 ? R[3] : exp >= 160 ? R[2] : exp >= 80 ? R[1] : R[0];
}

async function fetchPkmn(id) {
    const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const d = await r.json();
    const s = await (await fetch(d.species.url)).json();
    return {
        id: d.id, name: d.name,
        image: d.sprites.other['official-artwork'].front_default || d.sprites.front_default,
        types: d.types.map(t => t.type.name),
        exp: d.base_experience || 0,
        genus: (s.genera.find(g => g.language.name === 'es') || s.genera.find(g => g.language.name === 'en') || {}).genus || '',
    };
}

function typeBadge(t) {
    return `<span class="type-badge" style="background:${TYPE_COLORS[t]||'#999'}">${t}</span>`;
}

function cardHTML(p, r, opts = {}) {
    const s = '★'.repeat(r.stars);
    const t = p.types.map(typeBadge).join(' ');
    const n = opts.newBadge ? '<span class="badge bg-warning text-dark new-badge">NUEVO</span>' : '';
    const sz = opts.small ? '0.85rem' : '1rem';
    return `<div class="col">
        <div class="card card-collection h-100 bg-black bg-opacity-50 text-white position-relative"
             style="border-color:${r.color};box-shadow:0 0 15px ${r.glow}">
            ${n}
            <div style="background:${r.bg};padding:2px 0"><div class="rarity-stars text-center" style="color:${r.color}">${s}</div></div>
            <img src="${p.image}" class="card-img-top" alt="${p.name}">
            <div class="card-body text-center p-2">
                <h6 class="card-title mb-1" style="text-transform:capitalize;font-size:${sz}">#${p.id} ${p.name}</h6>
                ${opts.genus ? `<small class="text-secondary d-block mb-1">${p.genus}</small>` : ''}
                <div class="mb-1">${t}</div>
                <span class="badge" style="background:${r.color}">${r.label}</span>
            </div>
        </div>
    </div>`;
}

function flipCardHTML(p, r) {
    const t = p.types.map(typeBadge).join(' ');
    return `<div class="card-flip-container">
        <div class="card-flip-inner" id="fi">
            <div class="card-flip-front">
                <div class="pokeball-icon">⚡</div>
                <div class="pull-text">¿QUIÉN SERÁ?</div>
            </div>
            <div class="card-flip-back" style="--rarity-bg:${r.bg};--rarity-color:${r.color};--rarity-glow:${r.glow}">
                <img src="${p.image}" alt="${p.name}">
                <div class="card-body text-white">
                    <div class="card-title">#${p.id} ${p.name}</div>
                    <div class="card-text">${t}</div>
                    <div class="card-text"><span class="badge" style="background:${r.color}">${'★'.repeat(r.stars)} ${r.label}</span></div>
                    <div class="card-text"><small>${p.genus}</small></div>
                </div>
            </div>
        </div>
    </div>`;
}

function save() {
    localStorage.setItem('col', JSON.stringify(col));
    localStorage.setItem('pulls', pulls);
}

function stats() {
    const ids = Object.keys(col);
    const n = ids.length;
    $('collectionCount').textContent = n;
    $('subtitleCount').textContent = `(${n}/${POKEMON_COUNT})`;
    $('collectionProgress').style.width = `${Math.round(n/POKEMON_COUNT*100)}%`;
    $('pullCount').textContent = `Tiros: ${pulls}`;
    $('uniqueCount').textContent = `Únicos: ${n}`;
}

function render() {
    const ids = Object.keys(col);
    if (!ids.length) { $('collectionGrid').innerHTML = ''; $('emptyCollection').classList.remove('d-none'); stats(); return; }
    $('emptyCollection').classList.add('d-none');
    $('collectionGrid').innerHTML = ids
        .map(id => ({ p: col[id], r: calcR(col[id].exp) }))
        .sort((a, b) => R_ORDER[a.r.id] - R_ORDER[b.r.id])
        .map(({ p, r }) => cardHTML(p, r, { genus: true }))
        .join('');
    stats();
}

function showModal() { $('gachaModal').classList.remove('d-none'); $('gachaLoading').classList.remove('d-none'); $('gachaSingle').classList.add('d-none'); $('gachaMulti').classList.add('d-none'); $('gachaCloseBtn').classList.add('d-none'); }

function hideModal() { $('gachaModal').classList.add('d-none'); $('gachaLoading').classList.add('d-none'); $('gachaSingle').classList.add('d-none'); $('gachaMulti').classList.add('d-none'); $('gachaCloseBtn').classList.add('d-none'); $('multiGrid').innerHTML = ''; }

function errMsg() { $('gachaLoading').innerHTML = '<div class="text-center"><p class="fs-3">😵</p><p>Error... ¡intenta de nuevo!</p></div>'; $('gachaCloseBtn').classList.remove('d-none'); }

function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

async function pull(n) {
    if (pulling) return;
    pulling = true;
    $('pull1Btn').disabled = $('pull10Btn').disabled = true;
    showModal();

    try {
        const ids = Array.from({ length: n }, () => Math.floor(Math.random() * POKEMON_COUNT) + 1);
        const pkms = await Promise.all(ids.map(fetchPkmn));

        if (n === 1) {
            const p = pkms[0], r = calcR(p.exp);
            const isNew = col[p.id] ? false : (col[p.id] = p, true);
            pulls++; save();

            $('gachaSingle').innerHTML = flipCardHTML(p, r);
            $('gachaSingle').classList.remove('d-none');
            $('gachaLoading').classList.add('d-none');
            await wait(800);
            const fi = document.getElementById('fi');
            if (fi) fi.classList.add('flipped');
            if (isNew) $('gachaSingle').insertAdjacentHTML('beforeend', '<div class="badge bg-warning text-dark fs-5 mt-3">✦ NUEVO EN LA COLECCIÓN ✦</div>');
        } else {
            const results = pkms.map(p => {
                const r = calcR(p.exp);
                const isNew = col[p.id] ? false : (col[p.id] = p, true);
                return { p, r, isNew };
            });
            pulls += n; save();

            $('gachaLoading').classList.add('d-none');
            $('gachaMulti').classList.remove('d-none');
            $('multiGrid').innerHTML = results.map((x, i) =>
                `<div class="col multi-card" data-i="${i}">${cardHTML(x.p, x.r, { newBadge: x.isNew, small: true })}</div>`
            ).join('');

            const cards = $('multiGrid').querySelectorAll('.multi-card');
            for (let i = 0; i < cards.length; i++) { await wait(300); cards[i].classList.add('revealed'); }
        }

        render();
        $('gachaCloseBtn').classList.remove('d-none');
    } catch (e) { errMsg(); }

    pulling = false;
    $('pull1Btn').disabled = $('pull10Btn').disabled = false;
}

$('pull1Btn').onclick = () => pull(1);
$('pull10Btn').onclick = () => pull(10);
$('gachaCloseBtn').onclick = hideModal;
$('gachaModal').onclick = e => e.target.id === 'gachaModal' && hideModal();
document.onkeydown = e => e.key === 'Escape' && !$('gachaModal').classList.contains('d-none') && hideModal();

render();
