const SUPABASE_URL = 'https://pvedzcdldwzkrcldbtme.supabase.co';
const SUPABASE_KEY = 'sb_publishable_UBecG0F1EBRDKEYastrUIw_sn-iRqrZ';
const ADMIN_EMAIL = 'admin@dvor.com';

const $a = id => document.getElementById(id);

let supabaseClient = null;
try {
    if (window.supabase && window.supabase.createClient) {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    }
} catch (e) { supabaseClient = null; }
window.supabaseClient = supabaseClient;

let adminLoggedIn = false;
window.adminLoggedIn = false;
let matchesData = [];
let currentEditingMatchId = null;
let currentEditingNewsId = null;

// ===== Централизованное переключение состояния админа =====
function setAdminState(v) {
    adminLoggedIn = v;
    window.adminLoggedIn = v;
    setAdminUI(v);
    window.updateNewsAdminPanel?.();
}

// ===== Восстановление сессии =====
async function restoreAdminSession() {
    if (localStorage.getItem('dvor_admin') !== 'true') return false;
    if (!supabaseClient) return false;
    try {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (session && session.user.email === ADMIN_EMAIL) {
            adminLoggedIn = true;
            window.adminLoggedIn = true;
            return true;
        }
        localStorage.removeItem('dvor_admin');
    } catch (e) {}
    return false;
}

function setAdminUI(isOn) {
    const panel = $a('admin-panel');
    if (panel) panel.classList.toggle('visible', isOn);
    const btn = $a('admin-login-btn');
    if (btn) {
        btn.textContent = isOn ? '👑 Админ' : '🔐 Вход для админов';
        btn.classList.toggle('logged', isOn);
    }
}

// ===== Вход / выход =====
async function adminLogin(email, password) {
    const statusEl = $a('admin-auth-status');
    if (!supabaseClient) { statusEl.textContent = '❌ Supabase не подключён'; return; }
    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: (email || '').trim(),
            password: (password || '').trim()
        });
        if (error) { statusEl.textContent = '❌ Неверный логин или пароль'; return; }
        if (data.user.email !== ADMIN_EMAIL) {
            await supabaseClient.auth.signOut();
            statusEl.textContent = '❌ Нет прав администратора';
            return;
        }
        setAdminState(true);
        localStorage.setItem('dvor_admin', 'true');
        $a('admin-auth-modal').classList.remove('active');
        statusEl.textContent = '';
        await loadMatches();
        window.loadNews?.();
        alert('✅ Вы вошли как администратор');
    } catch (err) {
        statusEl.textContent = `❌ ${err.message || 'Ошибка'}`;
    }
}

async function adminLogout() {
    setAdminState(false);
    localStorage.removeItem('dvor_admin');
    try { if (supabaseClient) await supabaseClient.auth.signOut(); } catch (e) {}
    renderMatches();
    window.loadNews?.();
    alert('👋 Вы вышли');
}

// ===== МАТЧИ =====
async function loadMatches() {
    if (!supabaseClient) { renderMatchesEmpty('❌ Supabase не подключён'); return; }
    try {
        const { data, error } = await supabaseClient
            .from('matches').select('*').order('date', { ascending: false });
        if (error) throw error;
        matchesData = data || [];
        renderMatches();
    } catch (error) {
        console.error('Ошибка загрузки матчей:', error);
        renderMatchesEmpty('❌ Ошибка загрузки');
    }
}

function renderMatchesEmpty(message) {
    const listEl = $a('matches-list');
    if (listEl) listEl.innerHTML = `<div class="empty-state">${message}</div>`;
}

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}


function getMatchWinner(match) {
    const r = match.result;
    if (r === 'team1' || r === 'win') return 1;
    if (r === 'team2' || r === 'away' || r === 'loss') return 2;
    return null;
}

function renderMatches() {
    const listEl = $a('matches-list');
    if (!listEl) return;
    if (matchesData.length === 0) { renderMatchesEmpty('📭 Матчей пока нет'); return; }

    const typeLabels = { home: '🏠 Домашний', away: '✈️ Выездной', neutral: '🏰 Нейтральное' };
    let html = '';
    matchesData.forEach(match => {
        const typeClass = typeLabels[match.type] ? match.type : 'neutral';
        const winner = getMatchWinner(match);
        let resultText = '';
        if (winner === 1) resultText = `🏆 Победа ${esc(match.team1)}`;
        else if (winner === 2) resultText = `🏆 Победа ${esc(match.team2)}`;
        const penaltyHtml = match.penalty ? `<div class="match-penalty">${esc(match.penalty)}</div>` : '';

        html += `<div class="match-card" data-match-id="${match.id}">
            <div class="match-header">
                <span class="match-date">${esc(match.date || '')}</span>
                <span class="match-time">${esc(match.time || '')}</span>
                <span class="match-location-tag ${typeClass}">${typeLabels[typeClass]}</span>
                ${adminLoggedIn ? `<button class="admin-btn" onclick="editMatch(${match.id})">✏️</button>` : ''}
            </div>
            <div class="match-teams">
                <div class="team">
                    <span style="font-size:2rem;">🐝</span>
                    <span class="team-name">${esc(match.team1)}</span>
                </div>
                <div class="match-score">
                    <span class="score">${match.score1}</span>
                    <span class="score-divider">:</span>
                    <span class="score">${match.score2}</span>
                </div>
                <div class="team">
                    <span style="font-size:2rem;">⚽</span>
                    <span class="team-name">${esc(match.team2)}</span>
                </div>
            </div>
            ${penaltyHtml}
            <div class="match-result win">${resultText}</div>
        </div>`;
    });
    listEl.innerHTML = html;
}

function openAddMatchModal() {
    if (!adminLoggedIn) return;
    $a('match-add-modal').classList.add('active');
    $a('match-add-status').textContent = '';
    $a('add-match-date').value = new Date().toISOString().split('T')[0];
    $a('add-match-time').value = '18:00';
    $a('add-match-team1').value = 'Пчелки';
    $a('add-match-team2').value = '';
    $a('add-score1').value = 0;
    $a('add-score2').value = 0;
    $a('add-match-type').value = 'home';
    $a('add-match-result').value = 'team1';
    $a('add-match-penalty').value = '';
}

async function addMatch() {
    if (!adminLoggedIn) return;
    const statusEl = $a('match-add-status');
    const match = {
        date: $a('add-match-date').value,
        time: $a('add-match-time').value,
        team1: $a('add-match-team1').value.trim(),
        team2: $a('add-match-team2').value.trim(),
        score1: parseInt($a('add-score1').value) || 0,
        score2: parseInt($a('add-score2').value) || 0,
        type: $a('add-match-type').value,
        result: $a('add-match-result').value,
        penalty: $a('add-match-penalty').value.trim()
    };
    if (!match.date || !match.time || !match.team1 || !match.team2) {
        statusEl.textContent = '❌ Заполните все поля';
        return;
    }
    try {
        const { error } = await supabaseClient.from('matches').insert([match]);
        if (error) throw error;
        $a('match-add-modal').classList.remove('active');
        await loadMatches();
        alert('✅ Матч добавлен');
    } catch (error) {
        statusEl.textContent = `❌ ${error.message}`;
    }
}

function mapResultForEdit(r) {
    if (r === 'team1' || r === 'win') return 'team1';
    if (r === 'team2' || r === 'away' || r === 'loss') return 'team2';
    return 'team1';
}

window.editMatch = function (id) {
    if (!adminLoggedIn) return;
    const match = matchesData.find(m => m.id == id);
    if (!match) return;
    currentEditingMatchId = id;
    $a('match-edit-modal').classList.add('active');
    $a('match-edit-status').textContent = '';
    $a('edit-match-date').value = match.date || '';
    $a('edit-match-time').value = match.time || '';
    $a('edit-match-team1').value = match.team1 || '';
    $a('edit-match-team2').value = match.team2 || '';
    $a('edit-score1').value = match.score1 || 0;
    $a('edit-score2').value = match.score2 || 0;
    $a('edit-match-type').value = match.type || 'home';
    $a('edit-match-result').value = mapResultForEdit(match.result);
    $a('edit-match-penalty').value = match.penalty || '';
};

async function saveEditMatch() {
    if (!adminLoggedIn || !currentEditingMatchId) return;
    const statusEl = $a('match-edit-status');
    const match = {
        date: $a('edit-match-date').value,
        time: $a('edit-match-time').value,
        team1: $a('edit-match-team1').value.trim(),
        team2: $a('edit-match-team2').value.trim(),
        score1: parseInt($a('edit-score1').value) || 0,
        score2: parseInt($a('edit-score2').value) || 0,
        type: $a('edit-match-type').value,
        result: $a('edit-match-result').value,
        penalty: $a('edit-match-penalty').value.trim()
    };
    try {
        const { error } = await supabaseClient.from('matches').update(match).eq('id', currentEditingMatchId);
        if (error) throw error;
        $a('match-edit-modal').classList.remove('active');
        await loadMatches();
        alert('✅ Сохранено');
    } catch (error) {
        statusEl.textContent = `❌ ${error.message}`;
    }
}

async function deleteMatch() {
    if (!adminLoggedIn || !currentEditingMatchId) return;
    if (!confirm('Удалить матч?')) return;
    try {
        const { error } = await supabaseClient.from('matches').delete().eq('id', currentEditingMatchId);
        if (error) throw error;
        $a('match-edit-modal').classList.remove('active');
        await loadMatches();
        alert('🗑️ Удалён');
    } catch (error) {
        $a('match-edit-status').textContent = `❌ ${error.message}`;
    }
}

// ===== НОВОСТИ =====
async function unsetOtherTopNews(keepId) {
    if (!supabaseClient) return;
    try {
        if (keepId) {
            await supabaseClient.from('news').update({ is_top: false }).eq('is_top', true).neq('id', keepId);
        } else {
            await supabaseClient.from('news').update({ is_top: false }).eq('is_top', true);
        }
    } catch (e) {}
}

function openAddNewsModal() {
    if (!adminLoggedIn) return;
    $a('news-add-modal').classList.add('active');
    $a('news-add-status').textContent = '';
    $a('add-news-date').value = new Date().toLocaleDateString('ru-RU');
    $a('add-news-title').value = '';
    $a('add-news-text').value = '';
    $a('add-news-tag').value = '';
    $a('add-news-top').checked = false;
}

async function addNews() {
    if (!adminLoggedIn) return;
    const statusEl = $a('news-add-status');
    const news = {
        date: $a('add-news-date').value.trim(),
        title: $a('add-news-title').value.trim(),
        text: $a('add-news-text').value.trim(),
        tag: $a('add-news-tag').value.trim(),
        is_top: $a('add-news-top').checked === true
    };
    if (!news.title || !news.text) {
        statusEl.textContent = '❌ Заполните заголовок и текст';
        return;
    }
    try {
        const { data, error } = await supabaseClient.from('news').insert([news]).select().single();
        if (error) throw error;
        if (news.is_top) await unsetOtherTopNews(data.id);
        $a('news-add-modal').classList.remove('active');
        window.loadNews?.();
        alert('✅ Новость добавлена');
    } catch (error) {
        statusEl.textContent = `❌ ${error.message}`;
    }
}

window.openEditNewsModal = async function (id) {
    if (!adminLoggedIn) return;
    try {
        const { data, error } = await supabaseClient.from('news').select('*').eq('id', id).single();
        if (error) throw error;
        currentEditingNewsId = id;
        $a('news-edit-modal').classList.add('active');
        $a('news-edit-status').textContent = '';
        $a('edit-news-date').value = data.date || '';
        $a('edit-news-title').value = data.title || '';
        $a('edit-news-text').value = data.text || '';
        $a('edit-news-tag').value = data.tag || '';
        $a('edit-news-top').checked = data.is_top === true;
    } catch (e) {
        alert('❌ Ошибка загрузки новости');
    }
};

async function saveEditNews() {
    if (!adminLoggedIn || !currentEditingNewsId) return;
    const statusEl = $a('news-edit-status');
    const news = {
        date: $a('edit-news-date').value.trim(),
        title: $a('edit-news-title').value.trim(),
        text: $a('edit-news-text').value.trim(),
        tag: $a('edit-news-tag').value.trim(),
        is_top: $a('edit-news-top').checked === true
    };
    if (!news.title || !news.text) {
        statusEl.textContent = '❌ Заполните заголовок и текст';
        return;
    }
    try {
        const { error } = await supabaseClient.from('news').update(news).eq('id', currentEditingNewsId);
        if (error) throw error;
        if (news.is_top) await unsetOtherTopNews(currentEditingNewsId);
        $a('news-edit-modal').classList.remove('active');
        window.loadNews?.();
        alert('✅ Сохранено');
    } catch (error) {
        statusEl.textContent = `❌ ${error.message}`;
    }
}

window.deleteNews = async function (id) {
    if (!adminLoggedIn) return;
    if (!confirm('Удалить новость?')) return;
    try {
        const { error } = await supabaseClient.from('news').delete().eq('id', id);
        if (error) throw error;
        window.loadNews?.();
        alert('🗑️ Удалена');
    } catch (error) {
        alert('❌ Ошибка удаления: ' + error.message);
    }
};
// ===== Инициализация =====
document.addEventListener('DOMContentLoaded', async () => {
    const isAdmin = await restoreAdminSession();
    if (isAdmin) {
        window.adminLoggedIn = true;
        setAdminUI(true);
        window.updateNewsAdminPanel?.();
    }
    await loadMatches();
    window.loadNews?.();
    window.updateNewsAdminPanel?.();

    // Кнопка "Вход для админов"
    const loginBtn = $a('admin-login-btn');
    if (loginBtn) loginBtn.addEventListener('click', () => {
        if (adminLoggedIn) {
            const mb = document.getElementById('matches-btn');
            if (mb) mb.click();
        } else {
            $a('admin-auth-modal').classList.add('active');
        }
    });

    // Модалка входа
    const authClose = $a('admin-auth-close');
    if (authClose) authClose.addEventListener('click', () => $a('admin-auth-modal').classList.remove('active'));
    const authModal = $a('admin-auth-modal');
    if (authModal) authModal.addEventListener('click', function (e) { if (e.target === this) this.classList.remove('active'); });
    const authSubmit = $a('admin-auth-submit');
    if (authSubmit) authSubmit.addEventListener('click', () => {
        adminLogin($a('admin-email').value, $a('admin-password').value);
    });
    const passInput = $a('admin-password');
    if (passInput) passInput.addEventListener('keydown', e => { if (e.key === 'Enter') authSubmit.click(); });

    // Админ-панель матчей
    const addBtn = $a('admin-add-match-btn');
    if (addBtn) addBtn.addEventListener('click', openAddMatchModal);
    const logoutBtn = $a('admin-logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', adminLogout);

    // Модалка "добавить матч"
    const addClose = $a('match-add-close');
    if (addClose) addClose.addEventListener('click', () => $a('match-add-modal').classList.remove('active'));
    const addModal = $a('match-add-modal');
    if (addModal) addModal.addEventListener('click', function (e) { if (e.target === this) this.classList.remove('active'); });
    const addSubmit = $a('submit-add-btn');
    if (addSubmit) addSubmit.addEventListener('click', addMatch);

    // Модалка "редактировать матч"
    const editClose = $a('match-edit-close');
    if (editClose) editClose.addEventListener('click', () => $a('match-edit-modal').classList.remove('active'));
    const editModal = $a('match-edit-modal');
    if (editModal) editModal.addEventListener('click', function (e) { if (e.target === this) this.classList.remove('active'); });
    const editSubmit = $a('submit-edit-btn');
    if (editSubmit) editSubmit.addEventListener('click', saveEditMatch);
    const deleteBtn = $a('delete-match-btn');
    if (deleteBtn) deleteBtn.addEventListener('click', deleteMatch);

    // Админ-панель новостей
    const addNewsBtn = $a('admin-add-news-btn');
    if (addNewsBtn) addNewsBtn.addEventListener('click', openAddNewsModal);

    // Модалка "добавить новость"
    const newsAddClose = $a('news-add-close');
    if (newsAddClose) newsAddClose.addEventListener('click', () => $a('news-add-modal').classList.remove('active'));
    const newsAddModal = $a('news-add-modal');
    if (newsAddModal) newsAddModal.addEventListener('click', function (e) { if (e.target === this) this.classList.remove('active'); });
    const newsAddSubmit = $a('submit-add-news-btn');
    if (newsAddSubmit) newsAddSubmit.addEventListener('click', addNews);

    // Модалка "редактировать новость"
    const newsEditClose = $a('news-edit-close');
    if (newsEditClose) newsEditClose.addEventListener('click', () => $a('news-edit-modal').classList.remove('active'));
    const newsEditModal = $a('news-edit-modal');
    if (newsEditModal) newsEditModal.addEventListener('click', function (e) { if (e.target === this) this.classList.remove('active'); });
    const newsEditSubmit = $a('submit-edit-news-btn');
    if (newsEditSubmit) newsEditSubmit.addEventListener('click', saveEditNews);
    const newsDeleteBtn = $a('delete-news-btn');
    if (newsDeleteBtn) newsDeleteBtn.addEventListener('click', async () => {
        if (!currentEditingNewsId) return;
        await window.deleteNews(currentEditingNewsId);
        $a('news-edit-modal').classList.remove('active');
    });

    // Перезагрузка при переходе на страницы
    const matchesBtn = document.getElementById('matches-btn');
    if (matchesBtn) matchesBtn.addEventListener('click', loadMatches);
    const newsBtn = document.getElementById('news-btn');
    if (newsBtn) newsBtn.addEventListener('click', () => window.loadNews?.());
});
