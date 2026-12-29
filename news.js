
(function () {
    window.NEWS_LOCAL = [
        {
            date: '12.01.2026',
            title: 'Лига «Двор» открыта',
            text: 'Стартовала любительская дворовая лига «Двор». Первая команда — «Пчелки». Следите за новостями.',
            tag: 'Лига'
        }
    ];

    window.newsCache = [];

   
    if (!document.getElementById('dvor-news-style')) {
        const s = document.createElement('style');
        s.id = 'dvor-news-style';
        s.textContent = `
            .news-list { display: flex; flex-direction: column; gap: 12px; }
            .news-item {
                background: var(--card);
                border: 2px solid var(--border-strong);
                border-left: 5px solid var(--accent);
                border-radius: 12px;
                padding: 16px;
                transition: transform .2s;
            }
            .news-item:hover { transform: translateX(4px); }
            .news-item .news-date { font-size: .76rem; color: var(--muted); font-weight: 700; margin-bottom: 5px; }
            .news-item .news-title { font-size: 1.1rem; font-weight: 800; color: var(--text); margin-bottom: 5px; }
            .news-item .news-text { font-size: .92rem; line-height: 1.5; color: var(--muted); }
            .news-item .news-tag {
                display: inline-block; background: var(--accent); color: #fff;
                font-size: .68rem; font-weight: 800;
                padding: 3px 11px; border-radius: 999px; margin-top: 8px;
            }
            .news-item .news-tag-top {
                background: var(--grad);
                margin-right: 6px;
            }
            .news-admin-actions {
                margin-top: 10px; display: flex; gap: 6px; flex-wrap: wrap;
            }
        `;
        document.head.appendChild(s);
    }

    function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    async function fetchNews() {
        if (window.supabaseClient) {
            try {
                const { data, error } = await window.supabaseClient
                    .from('news').select('*').order('id', { ascending: false });
                if (!error) return data || [];
            } catch (e) {}
        }
        return window.NEWS_LOCAL || [];
    }

    function renderTopNews() {
        const container = document.getElementById('home-top-news');
        if (!container) return;
        const items = window.newsCache || [];
        const top = items.find(n => n.is_top === true);
        if (!top) {
            container.style.display = 'none';
            container.innerHTML = '';
            return;
        }
        container.style.display = '';
        container.innerHTML = `
            <div class="home-top-news-badge">📌 ГЛАВНАЯ НОВОСТЬ</div>
            <div class="home-top-news-title">${esc(top.title || '')}</div>
            <div class="home-top-news-text">${esc(top.text || '')}</div>
            <div class="home-top-news-date">${esc(top.date || '')}</div>
        `;
        container.onclick = () => {
            if (typeof showPage === 'function') showPage('news-page');
            if (typeof window.loadNews === 'function') window.loadNews();
        };
    }

    function renderNewsList() {
        const container = document.querySelector('.news-container');
        if (!container) return;

        const empty = container.querySelector(':scope > .empty-state');
        if (empty) empty.remove();

        const old = document.getElementById('news-list');
        if (old) old.remove();

        const list = document.createElement('div');
        list.id = 'news-list';
        list.className = 'news-list';
        container.appendChild(list);

        const items = window.newsCache || [];
        if (items.length === 0) {
            list.innerHTML = '<div class="empty-state">📭 Новостей пока нет</div>';
            return;
        }

        const isAdmin = window.adminLoggedIn === true;

        items.forEach(n => {
            const item = document.createElement('div');
            item.className = 'news-item';
            item.innerHTML = `
                ${n.is_top ? `<span class="news-tag news-tag-top">📌 ГЛАВНАЯ</span>` : ''}
                <div class="news-date">${esc(n.date || '')}</div>
                <div class="news-title">${esc(n.title || '')}</div>
                <div class="news-text">${esc(n.text || '')}</div>
                ${n.tag ? `<span class="news-tag">${esc(n.tag)}</span>` : ''}
                ${isAdmin ? `<div class="news-admin-actions">
                    <button class="admin-btn" data-action="edit" data-id="${n.id}">✏️ Редактировать</button>
                    <button class="admin-btn" data-action="delete" data-id="${n.id}" style="background:#dc2626;">🗑️ Удалить</button>
                </div>` : ''}
            `;
            list.appendChild(item);
        });

        if (isAdmin) {
            list.querySelectorAll('[data-action="edit"]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    window.openEditNewsModal?.(btn.dataset.id);
                });
            });
            list.querySelectorAll('[data-action="delete"]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    window.deleteNews?.(btn.dataset.id);
                });
            });
        }
    }

    window.loadNews = async function () {
        window.newsCache = await fetchNews();
        renderNewsList();
        renderTopNews();
    };

    window.updateNewsAdminPanel = function () {
        const panel = document.getElementById('news-admin-panel');
        if (panel) panel.classList.toggle('visible', window.adminLoggedIn === true);
    };

    document.addEventListener('DOMContentLoaded', () => {
        window.loadNews();
        window.updateNewsAdminPanel();
    });
})();
