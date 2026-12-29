// Новости лиги "Двор"
(function () {
    const newsData = [
        {
            date: '28.12.2026',
            title: 'Лига «Двор» открыта',
            text: 'Официально: Лига "ДВОР" основана и готова к сотрудничеству с ДФЛ.',
            tag: 'Лига'
        },
        {
            date: '29.12.2026',
            title: 'Регламент',
            text: 'На сайте действует Регламент, регулирующий политику Лиги и сотрудничество с ДФЛ',
            tag: 'Лига'
        }
        ]};

    // ---- Стили новостей ----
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
            .news-item .news-date {
                font-size: .76rem;
                color: var(--muted);
                font-weight: 700;
                margin-bottom: 5px;
            }
            .news-item .news-title {
                font-size: 1.1rem;
                font-weight: 800;
                color: var(--text);
                margin-bottom: 5px;
            }
            .news-item .news-text {
                font-size: .92rem;
                line-height: 1.5;
                color: var(--muted);
            }
            .news-item .news-tag {
                display: inline-block;
                background: var(--accent);
                color: #fff;
                font-size: .68rem;
                font-weight: 800;
                padding: 3px 11px;
                border-radius: 999px;
                margin-top: 8px;
            }
            .news-media {
                margin-top: 10px;
                border-radius: 10px;
                overflow: hidden;
                max-width: 100%;
            }
            .news-media img,
            .news-media video {
                width: 100%;
                height: auto;
                display: block;
                border-radius: 10px;
            }
            .news-media video {
                max-height: 400px;
                object-fit: cover;
                background: #000;
            }
        `;
        document.head.appendChild(s);
    }

    // ---- Рендер ----
    const container = document.querySelector('.news-container');
    if (!container) return;

    const empty = container.querySelector('.empty-state');
    if (empty) empty.remove();

    const list = document.createElement('div');
    list.className = 'news-list';
    list.id = 'news-list';
    container.appendChild(list);

    if (newsData.length === 0) {
        list.innerHTML = '<div class="empty-state">Новостей пока нет</div>';
        return;
    }

    newsData.forEach(n => {
        const item = document.createElement('div');
        item.className = 'news-item';

        let mediaHtml = '';
        if (n.image) {
            mediaHtml += `<div class="news-media"><img src="${n.image}" alt="${n.title || ''}"></div>`;
        }
        if (n.video) {
            mediaHtml += `<div class="news-media"><video src="${n.video}" controls playsinline></video></div>`;
        }

        item.innerHTML = `
            <div class="news-date">${n.date || ''}</div>
            <div class="news-title">${n.title || ''}</div>
            <div class="news-text">${n.text || ''}</div>
            ${mediaHtml}
            ${n.tag ? `<span class="news-tag">${n.tag}</span>` : ''}
        `;
        list.appendChild(item);
    });
})();
