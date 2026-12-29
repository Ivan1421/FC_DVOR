// ===== ДАННЫЕ =====
const PLAYER = {
    id: 'buzmakov',
    name: 'Андрей Бузмаков',
    position: 'Полузащитник',
    age: 9,
    number: 7,
    rating: 80,
    description: 'Игрок ДФЛ и ДВОР',
    foot: 'Правая',
    height: '140 см',
    weight: '32 кг',
    photo: '', 
    playstyles: []
    },
    {
    id: 'asanov',
    name: 'Асанов Давид',
    position: 'Защитник',
    age: 9,
    number: 10,
    rating: 76,
    description: 'Защитник Двора',
    foot: 'Правая',
    height: '138 см',
    weight: '31 кг',
    photo: '', 
    playstyles: []
},
   {id: 'grigoriev',
    name: 'Григорьев Артем',
    position: 'Нападающий',
    age: 10,
    number: 11,
    rating: 80,
    description: 'Основатель ДВОР',
    foot: 'Правая',
    height: '141 см',
    weight: '34 кг',
    photo: '', 
    playstyles: []};

// ===== PRELOADER =====
window.addEventListener('load', () => {
    const fill = document.getElementById('preloader-fill');
    const status = document.getElementById('preloader-status');
    const preloader = document.getElementById('preloader');
    let p = 0;
    const iv = setInterval(() => {
        p += 20;
        if (fill) fill.style.width = p + '%';
        if (p >= 100) {
            clearInterval(iv);
            if (status) status.textContent = 'Готово';
            setTimeout(() => preloader.classList.add('hidden'), 250);
        }
    }, 90);
});

// ===== ТЕМА =====
const themeToggle = document.getElementById('theme-toggle');
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
    themeToggle.textContent = '☀️';
}
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const dark = document.body.classList.contains('dark-theme');
    themeToggle.textContent = dark ? '☀️' : '🌙';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
});

// ===== НАВИГАЦИЯ =====
function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById(id);
    if (page) page.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('teams-btn').addEventListener('click', () => showPage('teams-page'));
document.getElementById('matches-btn').addEventListener('click', () => showPage('matches-page'));
document.getElementById('news-btn').addEventListener('click', () => showPage('news-page'));
document.getElementById('rules-btn').addEventListener('click', () => showPage('rules-page'));

document.getElementById('back-from-teams').addEventListener('click', () => showPage('home-page'));
document.getElementById('back-from-bees').addEventListener('click', () => showPage('teams-page'));
document.getElementById('back-from-matches').addEventListener('click', () => showPage('home-page'));
document.getElementById('back-from-news').addEventListener('click', () => showPage('home-page'));
document.getElementById('back-from-rules').addEventListener('click', () => showPage('home-page'));

document.getElementById('yard-bees').addEventListener('click', () => showPage('bees-page'));

// ===== РЕНДЕР СОСТАВА ПЧЕЛОК =====
const beesGrid = document.getElementById('bees-grid');
beesGrid.innerHTML = `
    <div class="player-card" data-player="${PLAYER.id}">
        <div class="player-photo">
            ${PLAYER.photo ? `<img src="${PLAYER.photo}" alt="${PLAYER.name}">` : '⚽'}
        </div>
        <div class="player-info">
            <h3>${PLAYER.name}</h3>
            <p>${PLAYER.position}</p>
            <span class="player-number">#${PLAYER.number}</span>
        </div>
        <div class="player-stats">
            <div class="stat-item"><div class="stat-value">${PLAYER.height}</div><div class="stat-label">Рост</div></div>
            <div class="stat-item"><div class="stat-value">${PLAYER.weight}</div><div class="stat-label">Вес</div></div>
            <div class="stat-item"><div class="stat-value">${PLAYER.rating}</div><div class="stat-label">Рейтинг</div></div>
        </div>
    </div>
`;

beesGrid.querySelectorAll('.player-card').forEach(card => {
    card.addEventListener('click', () => openPlayerModal(PLAYER));
});

// ===== МОДАЛКА ИГРОКА =====
function openPlayerModal(player) {
    const photoEl = document.getElementById('modal-photo');
    photoEl.innerHTML = player.photo ? `<img src="${player.photo}" alt="${player.name}">` : '⚽';

    document.getElementById('modal-name').textContent = player.name;
    document.getElementById('modal-position').textContent = `${player.position} • ${player.age} лет`;

    const ratingEl = document.getElementById('modal-rating');
    ratingEl.textContent = player.rating;
    ratingEl.className = 'rating-value ' + (player.rating >= 80 ? 'rating-high' : player.rating >= 65 ? 'rating-medium' : 'rating-low');

    document.getElementById('modal-description-text').textContent = player.description || '—';
    document.getElementById('modal-foot').textContent = player.foot || '—';
    document.getElementById('modal-height').textContent = player.height || '—';
    document.getElementById('modal-weight').textContent = player.weight || '—';

    const grid = document.getElementById('modal-playstyles-grid');
    grid.innerHTML = player.playstyles.map((ps, i) => `
        <div class="playstyle-icon ${ps.tier === 'silver' ? 'silver' : ''}" data-playstyle="${i}" title="${ps.name}">
            ${ps.icon}
        </div>
    `).join('');

    grid.querySelectorAll('.playstyle-icon').forEach(el => {
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(el.dataset.playstyle, 10);
            openPlaystyleDetail(player.playstyles[idx]);
        });
    });

    document.getElementById('player-modal').classList.add('active');
}

document.getElementById('modal-close').addEventListener('click', () => {
    document.getElementById('player-modal').classList.remove('active');
});
document.getElementById('player-modal').addEventListener('click', (e) => {
    if (e.target.id === 'player-modal') e.currentTarget.classList.remove('active');
});

// ===== ПЛЕЙСТАЙЛ-ДЕТАЛКА =====
function openPlaystyleDetail(ps) {
    const overlay = document.getElementById('playstyle-detail-overlay');
    const card = document.getElementById('playstyle-detail-card');
    card.className = 'playstyle-detail-card' + (ps.tier === 'silver' ? ' silver-border' : '');

    const icon = document.getElementById('playstyle-detail-icon');
    icon.className = 'playstyle-detail-icon' + (ps.tier === 'silver' ? ' silver' : '');
    icon.textContent = ps.icon;

    document.getElementById('playstyle-detail-name').textContent = ps.name;
    document.getElementById('playstyle-detail-desc').textContent = ps.desc;

    overlay.classList.add('active');
}

document.getElementById('playstyle-detail-close').addEventListener('click', () => {
    document.getElementById('playstyle-detail-overlay').classList.remove('active');
});
document.getElementById('playstyle-detail-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'playstyle-detail-overlay') e.currentTarget.classList.remove('active');
});
