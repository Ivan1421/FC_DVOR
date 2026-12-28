(function () {
    const rulesData = [
        { section: '1', title: 'Общие положения Регламента (на данный момент правила ниже недействительны просто сделано для примера', rules: [
            { num: '1.1', text: 'Настоящий Регламент регулирует проведение матчей в Дворовой Футбольной Лиге.' },
            { num: '1.2.1', text: 'За пресечение Настоящего Регламента ДФЛ к команде нарушителя или самому нарушителю будут наложены определенные санкции.' },
            { num: '1.2.2', text: 'Игрок не является виновным в нарушении Регламента, пока не будет доказано обратное.' },
            { num: '1.3', text: 'Все игроки равны в правах, ничто не может быть поводом для их умаления или отбора.' },
            { num: '1.4', text: 'Те вопросы, которые не затрагивает Регламент, будут решаться организаторами Лиги.' },
            { num: '1.5.1', text: 'Критической ситуацией считается тяжелое положение (нехватка игроков) команды в предматчевое время.' },
            { num: '1.5.2', text: 'Кризис команды - состояние, при котором состав команды малочислен (<5 игроков, допускается нарушение 5.3)' },
        ]},
        { section: '2', title: 'Порядок проведения матчей', rules: [
            { num: '2.1', text: 'Перед проведением любого матча ДФЛ хозяева поля обязаны привести поле в годность (см. 2.4), а также обеспечить судейство (перед назначением судьи требуется разрешение обоих капитанов)' },
            { num: '2.2', text: 'Мяч в первом тайме сводит команда хозяев, если матч проходит на нейтральном поле, происходит жеребьевка.' },
            { num: '2.3', text: 'Формат игры определяется перед матчем капитанами команд.' },
            { num: '2.4', text: 'Поле считается годным для проведения матча, когда на поле присутствует соответствующая разметка, имеются ворота одинакового размера, размеры поля позволяют играть в утвержденном формате.' },
            { num: '2.5', text: 'Команда имеет право отказаться от матча без причины не менее чем за час до игры, в противном случае команде будет выставлено техническое поражение.' },
            { num: '2.5.1', text: 'Причины для отказа от матча: погодные условия, состояние поля, неподобающее поведение игроков. Решение об отказе от матча должно быть обговорено с судьей.' },
            { num: '2.6', text: 'Между двумя играми одной команды должно проходить не менее 1 часа; в ином случае команда имеет право отказаться от второго матча.' },
        ]},
    ];

 // стили 
    if (!document.getElementById('dvor-rules-style')) {
        const s = document.createElement('style');
        s.id = 'dvor-rules-style';
        s.textContent = `
            .rules-list { display: flex; flex-direction: column; gap: 10px; }
            .rules-section {
                border: 2px solid var(--border-strong);
                border-radius: 12px;
                overflow: hidden;
                transition: transform .2s;
            }
            .rules-section:hover { transform: translateX(4px); }
            .rules-section-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 12px 16px;
                background: var(--accent-soft);
                cursor: pointer;
                font-weight: 800;
                color: var(--accent);
                font-size: 1rem;
                transition: background .2s;
                -webkit-user-select: none;
                user-select: none;
            }
            .rules-section-header:hover { background: var(--border); }
            .rules-section-header .section-num {
                font-size: 1.1rem;
                font-weight: 900;
                margin-right: 8px;
            }
            .rules-section-header .toggle-icon {
                font-size: 1.2rem;
                transition: transform .3s;
                color: var(--accent);
            }
            .rules-section.open .rules-section-header .toggle-icon {
                transform: rotate(180deg);
            }
            .rules-section-body {
                max-height: 0;
                overflow: hidden;
                transition: max-height .35s ease;
            }
            .rules-section.open .rules-section-body {
                max-height: 2000px;
            }
            .rule-item {
                background: var(--card);
                border: none;
                border-bottom: 1px solid var(--border);
                padding: 10px 16px;
                font-size: .95rem;
                line-height: 1.5;
                color: var(--text);
                transition: background .2s;
            }
            .rule-item:last-child { border-bottom: none; }
            .rule-item:hover { background: var(--accent-soft); }
            .rule-item .rule-num {
                font-weight: 900;
                color: var(--accent);
                margin-right: 5px;
                font-size: 1rem;
            }
            .rules-warning {
                margin-top: 18px;
                padding: 14px 16px;
                background: #fef3c7;
                border: 2px dashed #d97706;
                border-radius: 12px;
                color: #92400e;
                font-weight: 700;
                text-align: center;
                font-size: .92rem;
            }
            .dark-theme .rules-warning {
                background: #3a2a05;
                color: #fbbf24;
                border-color: #f59e0b;
            }
        `;
        document.head.appendChild(s);
    }

    // ---- рендер ----
    const container = document.querySelector('.rules-container');
    if (!container) return;

    const empty = container.querySelector('.empty-state');
    if (empty) empty.remove();

    const list = document.createElement('div');
    list.className = 'rules-list';
    container.appendChild(list);

    rulesData.forEach(data => {
        const sec = document.createElement('div');
        sec.className = 'rules-section';
        sec.innerHTML = `
            <div class="rules-section-header">
                <span><span class="section-num">${data.section}</span>${data.title}</span>
                <span class="toggle-icon">▾</span>
            </div>
            <div class="rules-section-body">
                ${data.rules.map(r => `<div class="rule-item"><span class="rule-num">${r.num}</span>${r.text}</div>`).join('')}
            </div>
        `;
        sec.querySelector('.rules-section-header').addEventListener('click', () => {
            sec.classList.toggle('open');
        });
        list.appendChild(sec);
    });

    // ---- примечание внизу ----
    const warning = document.createElement('div');
    warning.className = 'rules-warning';
    warning.textContent = 'бебебе здесь что то важное';
    container.appendChild(warning);
})();
