(function () {
    const rulesData = [
        { section: '1', title: 'Общие положения Регламента', rules: [
            { num: '1.1', text: 'Настоящий Регламент регулирует проведение матчей в Лиге ДВОР (Далее - Лига).' },
            { num: '1.2', text: 'Лига ДВОР является автономным образованием от Дворовой Футбольной Лиги (Далее - ДФЛ)' },
            { num: '1.3', text: 'ДФЛ не осуществляет формального контроля над Лигой, однако имеет некоторые возможности по обеспечению Лиги всем необходимым для её развития.' },
        ]},
        { section: '2', title: 'Политика и формирование Лиги', rules: [
            { num: '2.1', text: 'Политика Лиги направлена на сплочение людей вокруг футбола.' },
            { num: '2.2', text: 'Все игроки имеют равные права и обязанности.' },
            { num: '2.3', text: 'ДФЛ открыт к сотрудничеству с Лигой, поэтому доступны организации мероприятий и матчей для развития Лиги.' },
            { num: '2.4', text: 'Т.к. в Лиге недостаточное количество команд, все усилия ДФЛ будут направлены на увеличение охвата игроков.' },
            { num: '2.5', text: 'Все контрольные матчи между командами ДФЛ и Лигой не будут учитываться в общем зачете матчей, так как несут характер разминки.' },
        ]},
        { section: '3', title: 'Совместные турниры', rules: [
            { num: '3.1', text: 'ДФЛ готов предоставить командам Лиги право на участие в турнирах под своей эгидой.' },
            { num: '3.2', text: 'Все турниры под эгидой ДФЛ регулируются Регламентом ДФЛ.' },
            { num: '3.3', text: 'Допускается исключение команды Лиги из  турнира под эгидой ДФЛ в случаях нарушения Регламента или иных случаев, предусмотренных в ДФЛ.' },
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
    warning.textContent = 'Важно: Лига пока не функционирует в полном объеме, поэтому весь сайт сделан заранее.';
    container.appendChild(warning);
})();
