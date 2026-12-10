document.addEventListener('DOMContentLoaded', () => {
    // 0. Додаємо смужку прогресу скролу та живі фонові аура-плями
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress-bar';
    document.body.appendChild(progressBar);

    const orb1 = document.createElement('div');
    orb1.className = 'aurora-orb aurora-orb-1';
    const orb2 = document.createElement('div');
    orb2.className = 'aurora-orb aurora-orb-2';
    document.body.append(orb1, orb2);

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = `${pct}%`;
    }, { passive: true });

    // Пошукова панель — тільки на головній сторінці
    const floatingEl = document.querySelector('.floating-search-wrapper') || document.querySelector('.floating-bar');
    const isHomePage = Boolean(document.getElementById('scrollTabsTrack'));
    if (floatingEl) {
        if (isHomePage) {
            document.body.appendChild(floatingEl);
        } else {
            floatingEl.remove();
        }
    }

    // 1. Плавне зникнення шторки при завантаженні сторінки
    const transitionEl = document.querySelector('.page-transition');
    if (transitionEl) {
        requestAnimationFrame(() => {
            transitionEl.classList.add('loaded');
        });
    }

    // Плавний перехід між сторінками
    document.querySelectorAll('a[href$=".html"], a[href*=".html#"]').forEach(link => {
        link.addEventListener('click', e => {
            const href = link.getAttribute('href');
            if (!href || href.startsWith('#')) return;
            e.preventDefault();
            if (transitionEl) {
                transitionEl.classList.remove('loaded');
                setTimeout(() => { window.location.href = href; }, 320);
            } else {
                window.location.href = href;
            }
        });
    });

    // 2. Поява блоків при скролі
    const revealElements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealElements.forEach(el => observer.observe(el));

    // 3. Карусель міні-сторінок + плавне перетікання вкладки
    const tabButtons = document.querySelectorAll('.tab-btn[data-tab]');
    const tabPanels = document.querySelectorAll('.tab-panel');
    const tabGlider = document.getElementById('tabGlider');
    const scrollTrack = document.getElementById('scrollTabsTrack');
    let currentTabIndex = 0;
    let panelsTrack = null;
    let isClickScrolling = false;
    let clickScrollTimer = null;

    if (tabPanels.length > 0) {
        const viewport = document.createElement('div');
        viewport.className = 'panels-viewport';

        panelsTrack = document.createElement('div');
        panelsTrack.className = 'panels-track';

        tabPanels[0].parentNode.insertBefore(viewport, tabPanels[0]);
        viewport.appendChild(panelsTrack);
        tabPanels.forEach(panel => panelsTrack.appendChild(panel));
    }

    function activateTab(index, shouldScrollToTrack = false) {
        if (index < 0 || index >= tabButtons.length) return;

        if (shouldScrollToTrack) {
            isClickScrolling = true;
            clearTimeout(clickScrollTimer);
            clickScrollTimer = setTimeout(() => {
                isClickScrolling = false;
            }, 650);
        }

        if (tabGlider) {
            tabGlider.style.transform = `translateX(calc(${index * 100}% + ${index * 4}px))`;
        }
        if (panelsTrack && window.innerWidth > 960) {
            panelsTrack.style.transform = `translateX(-${index * 25}%)`;
        }

        if (index === currentTabIndex && tabButtons[index].classList.contains('active')) {
            return;
        }
        currentTabIndex = index;

        tabButtons.forEach((btn, i) => btn.classList.toggle('active', i === index));
        tabPanels.forEach((panel, i) => panel.classList.toggle('active', i === index));

        if (shouldScrollToTrack && scrollTrack) {
            const trackTop = scrollTrack.offsetTop;
            const scrollableDistance = scrollTrack.offsetHeight - window.innerHeight;
            const targetScroll = trackTop + (index / tabButtons.length) * scrollableDistance + 12;
            window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        }
    }

    tabButtons.forEach((button, index) => {
        button.addEventListener('click', () => activateTab(index, true));
    });

    if (scrollTrack && tabButtons.length > 0) {
        window.addEventListener('scroll', () => {
            if (isClickScrolling || window.innerWidth <= 960) return;
            const rect = scrollTrack.getBoundingClientRect();
            const scrollableDistance = scrollTrack.offsetHeight - window.innerHeight;
            if (scrollableDistance <= 0) return;

            const scrolled = -rect.top;
            const progress = Math.max(0, Math.min(0.999, scrolled / scrollableDistance));
            const targetIndex = Math.floor(progress * tabButtons.length);

            if (targetIndex !== currentTabIndex) {
                activateTab(targetIndex, false);
            }
        }, { passive: true });
    }

    // 5. Робочий розумний пошук у плаваючій панелі знизу
    function handleSiteSearch(rawQuery) {
        const query = rawQuery.trim().toLowerCase();
        if (!query) return;

        if (
            query.includes('машин') || query.includes('бінар') || query.includes('асем') ||
            query.includes('asm') || query.includes('eniac') || query.includes('перфокарт') ||
            query.includes('1940') || query.includes('епох') || query.includes('хронолог') ||
            query.includes('істор')
        ) {
            window.location.href = 'epochs.html#epoch-1';
            return;
        }

        if (
            query.includes('fortran') || query.includes('фортран') || query.includes('cobol') ||
            query.includes('кобол') || query.includes('algol') || query.includes('1950') ||
            query.includes('1960')
        ) {
            window.location.href = 'epochs.html#epoch-2';
            return;
        }

        if (
            query === 'c' || query === 'с' || query.includes('мова c') || query.includes('мова с') ||
            query.includes('unix') || query.includes('pascal') || query.includes('паскаль') ||
            query.includes('ada') || query.includes('рітчі') || query.includes('1970')
        ) {
            window.location.href = 'epochs.html#epoch-3';
            return;
        }

        if (
            query.includes('ооп') || query.includes('oop') || query.includes('об\'єкт') ||
            query.includes('c++') || query.includes('с++') || query.includes('c#') ||
            query.includes('с#') || query.includes('csharp') || query.includes('java') ||
            query.includes('джава') || query.includes('smalltalk') || query.includes('objective') ||
            query.includes('swift') || query.includes('клас')
        ) {
            window.location.href = 'tree.html#oop-tree';
            return;
        }

        if (
            query.includes('javascript') || query.includes('js') || query.includes('веб') ||
            query.includes('web') || query.includes('браузер') || query.includes('php') ||
            query.includes('скрипт') || query.includes('1990')
        ) {
            window.location.href = 'tree.html?filter=web#oop-tree';
            return;
        }

        if (
            query.includes('функціон') || query.includes('haskell') || query.includes('хаскель') ||
            query.includes('f#') || query.includes('чист') || query.includes('незмін')
        ) {
            window.location.href = 'tree.html?filter=functional#oop-tree';
            return;
        }

        if (
            query.includes('систем') || query.includes('дерев') || query.includes('каталог') ||
            query.includes('парадигм') || query.includes('синтаксис')
        ) {
            window.location.href = 'tree.html';
            return;
        }

        if (
            query.includes('python') || query.includes('пайтон') || query.includes('пітон') ||
            query.includes('rust') || query.includes('раст') || query.includes('go') ||
            query.includes('golang') || query.includes('mojo') || query.includes('ai') ||
            query.includes('ші') || query.includes('штучн') || query.includes('нейро') ||
            query.includes('квантов') || query.includes('q#') || query.includes('wasm') ||
            query.includes('webassembly') || query.includes('майбут') || query.includes('безпек') ||
            query.includes('2026') || query.includes('2030')
        ) {
            window.location.href = 'future.html#ai-vectors';
            return;
        }

        if (
            query.includes('джерел') || query.includes('літератур') || query.includes('книг') ||
            query.includes('бібліограф') || query.includes('індекс') || query.includes('tiobe')
        ) {
            window.location.href = 'sources.html';
            return;
        }

        window.location.href = 'tree.html';
    }

    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');

    if (searchInput) {
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleSiteSearch(searchInput.value);
            }
        });
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (!searchInput.value.trim()) {
                searchInput.focus();
                return;
            }
            handleSiteSearch(searchInput.value);
        });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const autoFilter = urlParams.get('filter');
    if (autoFilter) {
        const targetFilterBtn = document.querySelector(`.filter-pill[data-filter="${autoFilter}"]`);
        if (targetFilterBtn) {
            targetFilterBtn.click();
        }
    }

// 6. ІНТЕРАКТИВНІ НАВЧАЛЬНІ СИМУЛЯТОРИ У ВІКНАХ НА ГОЛОВНІЙ
    document.querySelectorAll('.visual-frame').forEach((frame, idx) => {
        const widget = document.createElement('div');
        widget.className = 'demo-widget';
        frame.appendChild(widget);

        if (idx === 0) {
            // 1. ІНТЕРАКТИВНИЙ 8-БІТНИЙ ДЕКОДЕР (1940-ті)
            const bits = [0, 1, 0, 0, 0, 0, 0, 1]; // 'A' = 65
            widget.innerHTML = `
                <div class="demo-header">
                    <span class="demo-tag">01 • Бінарний код (8 біт)</span>
                    <button type="button" class="demo-action-btn" id="randomBitsBtn">Випадковий байт</button>
                </div>
                <div class="bits-row" id="bitsRow"></div>
                <div class="binary-readout">
                    <div class="readout-item"><span>Десяткове число</span><strong id="decOut">65</strong></div>
                    <div class="readout-item"><span>Символ ASCII</span><strong id="charOut">'A'</strong></div>
                </div>
                <div class="demo-hint-footer">Натискайте на 0 та 1, щоб змінити сигнал процесора</div>
            `;

            const bitsRow = widget.querySelector('#bitsRow');
            const decOut = widget.querySelector('#decOut');
            const charOut = widget.querySelector('#charOut');

            function updateBinary() {
                const value = bits.reduce((acc, b, i) => acc + (b << (7 - i)), 0);
                decOut.textContent = value;
                charOut.textContent = value >= 32 && value <= 126 ? `'${String.fromCharCode(value)}'` : 'SYS';
            }

            bits.forEach((bit, i) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `bit-btn ${bit ? 'on' : ''}`;
                btn.textContent = bit;
                btn.addEventListener('click', () => {
                    bits[i] = bits[i] ? 0 : 1;
                    btn.textContent = bits[i];
                    btn.classList.toggle('on', Boolean(bits[i]));
                    updateBinary();
                });
                bitsRow.appendChild(btn);
            });

            widget.querySelector('#randomBitsBtn').addEventListener('click', () => {
                const sampleChars = [67, 72, 73, 75, 79, 83, 87, 90];
                const pick = sampleChars[Math.floor(Math.random() * sampleChars.length)];
                bitsRow.querySelectorAll('.bit-btn').forEach((btn, i) => {
                    bits[i] = (pick >> (7 - i)) & 1;
                    btn.textContent = bits[i];
                    btn.classList.toggle('on', Boolean(bits[i]));
                });
                updateBinary();
            });

        } else if (idx === 1) {
            // 2. ПОКРОКОВИЙ КОНВЕЄР АЛГОРИТМУ (1960–70-ті)
            let activeStep = 0;
            widget.innerHTML = `
                <div class="demo-header">
                    <span class="demo-tag">02 • Процедурний потік</span>
                    <button type="button" class="demo-action-btn" id="nextStepBtn">Наступний крок ▶</button>
                </div>
                <div class="flow-steps" id="flowSteps">
                    <div class="flow-step active-step"><span>1. INPUT x = 10</span><span class="flow-badge">Ввід</span></div>
                    <div class="flow-step"><span>2. IF (x > 5) → TRUE</span><span class="flow-badge">Умова</span></div>
                    <div class="flow-step"><span>3. FOR i = 1..3: x += i</span><span class="flow-badge">Цикл</span></div>
                    <div class="flow-step"><span>4. PRINT Result: 16</span><span class="flow-badge">Вивід</span></div>
                </div>
                <div class="demo-hint-footer">Програма виконується послідовно зверху вниз</div>
            `;

            const steps = widget.querySelectorAll('.flow-step');
            function highlightStep(s) {
                steps.forEach((el, i) => el.classList.toggle('active-step', i === s));
            }

            setInterval(() => {
                activeStep = (activeStep + 1) % steps.length;
                highlightStep(activeStep);
            }, 1700);

            widget.querySelector('#nextStepBtn').addEventListener('click', () => {
                activeStep = (activeStep + 1) % steps.length;
                highlightStep(activeStep);
            });
} else if (idx === 2) {
            // 3. ПУЛЬТ КЕРУВАННЯ ОБ'ЄКТАМИ ООП (ІНКАПСУЛЯЦІЯ + ПОЛІМОРФІЗМ)
            const devices = [
                {
                    id: 'phone',
                    tab: '📱 Смартфон',
                    icon: '📱',
                    title: 'Об’єкт: Smartphone',
                    idleText: 'Стан: Екран заблоковано',
                    activeText: '✅ FaceID пройдено! Екран увімкнено',
                    hiddenCode: 'private checkFaceID(); unlockScreen();'
                },
                {
                    id: 'car',
                    tab: '🚗 Електрокар',
                    icon: '🚗',
                    title: 'Об’єкт: ElectricCar',
                    idleText: 'Стан: На паркінгу (0 км/год)',
                    activeText: '✅ Батарея 98%! Двигун готовий до руху',
                    hiddenCode: 'private checkBattery(); startMotor();'
                },
                {
                    id: 'coffee',
                    tab: '☕ Кавоварка',
                    icon: '☕',
                    title: 'Об’єкт: CoffeeMachine',
                    idleText: 'Стан: Режим очікування',
                    activeText: '✅ Вода нагріта до 92°C! Еспресо готове',
                    hiddenCode: 'private heatWater(92); brewEspresso();'
                }
            ];

            let currentDev = 0;

            widget.innerHTML = `
                <div class="demo-header">
                    <span class="demo-tag">03 • Поліморфізм ООП</span>
                    <button type="button" class="demo-action-btn" id="oopStartBtn">device.start() ▶</button>
                </div>
                <div class="oop-switcher" id="oopSwitcher"></div>
                <div class="oop-stage" id="oopStage">
                    <div class="oop-device-visual" id="oopIcon">📱</div>
                    <div class="oop-device-info">
                        <strong id="oopTitle">Об’єкт: Smartphone</strong>
                        <span id="oopStatus">Стан: Екран заблоковано</span>
                    </div>
                </div>
                <div class="oop-secret-box">
                    <span>🔒 Приховано всередині:</span>
                    <b id="oopHidden">private checkFaceID();</b>
                </div>
                <div class="demo-hint-footer">Одна команда start() працює по-різному для кожного об’єкта</div>
            `;

            const switcher = widget.querySelector('#oopSwitcher');
            const stage = widget.querySelector('#oopStage');
            const iconEl = widget.querySelector('#oopIcon');
            const titleEl = widget.querySelector('#oopTitle');
            const statusEl = widget.querySelector('#oopStatus');
            const hiddenEl = widget.querySelector('#oopHidden');

            function renderDevice(index) {
                currentDev = index;
                const dev = devices[index];
                stage.classList.remove('triggered');
                iconEl.textContent = dev.icon;
                titleEl.textContent = dev.title;
                statusEl.textContent = dev.idleText;
                hiddenEl.textContent = dev.hiddenCode;

                switcher.querySelectorAll('.oop-device-tab').forEach((btn, i) => {
                    btn.classList.toggle('active', i === index);
                });
            }

            devices.forEach((dev, i) => {
                const tab = document.createElement('button');
                tab.type = 'button';
                tab.className = `oop-device-tab ${i === 0 ? 'active' : ''}`;
                tab.textContent = dev.tab;
                tab.addEventListener('click', () => renderDevice(i));
                switcher.appendChild(tab);
            });

            widget.querySelector('#oopStartBtn').addEventListener('click', () => {
                const dev = devices[currentDev];
                stage.classList.add('triggered');
                statusEl.textContent = dev.activeText;
            });

        } else {
            // 4. AI-ГЕНЕРАТОР КОДУ З ЛЮДСЬКОЇ ФРАЗИ (2020-ті+)
            const prompts = [
                {
                    label: '«Порахуй суму»',
                    code: `// AI згенерував функцію:\nconst sum = (a, b) => a + b;\nconsole.log(sum(15, 27)); // 42`
                },
                {
                    label: '«Зміни колір»',
                    code: `// AI оновив стиль сторінки:\ndocument.body.style.accent = "#D66692";\nconsole.log("Палітру застосовано!");`
                },
                {
                    label: '«Знайди в списку»',
                    code: `// AI написав пошук:\nconst langs = ["C", "C#", "Python"];\nconst found = langs.filter(x => x.includes("C"));`
                }
            ];

            widget.innerHTML = `
                <div class="demo-header">
                    <span class="demo-tag">04 • AI Prompt → Код</span>
                </div>
                <div class="ai-prompts" id="aiPrompts"></div>
                <div class="ai-terminal" id="aiTerminal"></div>
                <div class="demo-hint-footer">Оберіть завдання людською мовою — ШІ напише код</div>
            `;

            const promptsBox = widget.querySelector('#aiPrompts');
            const terminal = widget.querySelector('#aiTerminal');
            let typeTimer = null;

            function typeCode(text) {
                clearInterval(typeTimer);
                terminal.textContent = '';
                let i = 0;
                typeTimer = setInterval(() => {
                    terminal.textContent += text[i] || '';
                    i++;
                    if (i >= text.length) clearInterval(typeTimer);
                }, 22);
            }

            prompts.forEach((p, i) => {
                const chip = document.createElement('button');
                chip.type = 'button';
                chip.className = `ai-prompt-chip ${i === 0 ? 'active' : ''}`;
                chip.textContent = p.label;
                chip.addEventListener('click', () => {
                    promptsBox.querySelectorAll('.ai-prompt-chip').forEach(c => c.classList.remove('active'));
                    chip.classList.add('active');
                    typeCode(p.code);
                });
                promptsBox.appendChild(chip);
            });

            typeCode(prompts[0].code);
        }
    });
    // 7. Ефект прожектора + легкий 3D-нахил карток при наведенні курсора
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            const rotateY = ((x / rect.width) - 0.5) * 4;
            const rotateX = ((y / rect.height) - 0.5) * -4;
            card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // 8. Інтерактивність генеалогічного дерева та фільтрів (tree.html)
    const treeNodes = document.querySelectorAll('.tree-node');
    const treeEdges = document.querySelectorAll('.tree-edge');
    const treeInfoBox = document.getElementById('treeInfoBox');

    if (treeNodes.length > 0) {
        const defaultHintText = treeInfoBox ? treeInfoBox.textContent.trim() : '';

        treeNodes.forEach(node => {
            node.addEventListener('mouseenter', () => {
                const id = node.dataset.id;
                if (treeInfoBox && node.dataset.desc) {
                    treeInfoBox.textContent = node.dataset.desc;
                }
                treeEdges.forEach(edge => {
                    const isConnected = edge.dataset.from === id || edge.dataset.to === id;
                    edge.classList.toggle('active-edge', isConnected);
                });
            });

            node.addEventListener('mouseleave', () => {
                treeEdges.forEach(edge => edge.classList.remove('active-edge'));
                if (treeInfoBox && defaultHintText) {
                    treeInfoBox.textContent = defaultHintText;
                }
            });

            node.addEventListener('click', () => {
                const id = node.dataset.id;
                const targetCard = document.querySelector(`.lang-card[data-lang="${id}"]`);
                if (targetCard) {
                    targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    targetCard.classList.add('highlight-card');
                    setTimeout(() => targetCard.classList.remove('highlight-card'), 1400);
                }
            });
        });
    }

    const filterButtons = document.querySelectorAll('.filter-pill');
    const langCards = document.querySelectorAll('.lang-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.filter;
            langCards.forEach(card => {
                const categories = card.dataset.category || '';
                const show = category === 'all' || categories.includes(category);
                card.style.display = show ? 'block' : 'none';
            });
        });
    });

    // 9. Інтерактивний перемикач парадигм на сторінці future.html
    const shiftButtons = document.querySelectorAll('.shift-btn');
    const shiftClassic = document.getElementById('shiftContentClassic');
    const shiftAi = document.getElementById('shiftContentAi');

    if (shiftButtons.length > 0 && shiftClassic && shiftAi) {
        shiftButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                shiftButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const isAi = btn.dataset.mode === 'ai';
                shiftClassic.classList.toggle('hidden', isAi);
                shiftAi.classList.toggle('hidden', !isAi);
            });
        });
    }

    // 10. Жива пісочниця коду (якщо є на сторінці tree.html)
    const playgroundSelect = document.getElementById('playgroundLangSelect');
    const playgroundCode = document.getElementById('playgroundCodePreview');
    const playgroundOut = document.getElementById('playgroundOutput');
    const runCodeBtn = document.getElementById('runCodeBtn');

    const codeSamples = {
        c: {
            code: `#include <stdio.h>\nint main() {\n    printf("Мова C (1972): Прямий доступ до пам'яті!\\n");\n    return 0;\n}`,
            out: `> Компіляція gcc main.c -o app...\n> Запуск ./app\nМова C (1972): Прямий доступ до пам'яті!\n[Час виконання: 0.001с]`
        },
        csharp: {
            code: `using System;\nclass Program {\n    static void Main() => Console.WriteLine("C# (.NET): Сувора типізація та ООП!");\n}`,
            out: `> dotnet run...\nC# (.NET): Сувора типізація та ООП!\n[Збірка успішна: 0 попереджень]`
        },
        python: {
            code: `languages = ["Asm", "C", "C#", "Python", "Mojo"]\nprint("Еволюція:", " -> ".join(languages))`,
            out: `> python3 evolution.py\nЕволюція: Asm -> C -> C# -> Python -> Mojo\n[AI-рушій готовий]`
        },
        rust: {
            code: `fn main() {\n    let safe_memory = true;\n    println!("Rust: Безпека пам'яті = {}", safe_memory);\n}`,
            out: `> cargo run\n   Compiling evolprog v0.1.0\nRust: Безпека пам'яті = true`
        }
    };

    if (playgroundSelect && playgroundCode && playgroundOut && runCodeBtn) {
        playgroundSelect.addEventListener('change', () => {
            const item = codeSamples[playgroundSelect.value];
            if (item) {
                playgroundCode.textContent = item.code;
                playgroundOut.textContent = '// Натисніть «Запустити код ▶», щоб побачити результат';
            }
        });

        runCodeBtn.addEventListener('click', () => {
            const item = codeSamples[playgroundSelect.value];
            if (item) {
                playgroundOut.textContent = 'Виконання...';
                setTimeout(() => {
                    playgroundOut.textContent = item.out;
                }, 280);
            }
        });
    }

    // 11. Lightbox-перегляд фотографій при кліку
    const photoItems = document.querySelectorAll('.photo-item');
    if (photoItems.length > 0) {
        const modal = document.createElement('div');
        modal.className = 'lightbox-modal';
        modal.innerHTML = '<img src="" alt=""><p></p>';
        document.body.appendChild(modal);

        const modalImg = modal.querySelector('img');
        const modalCaption = modal.querySelector('p');

        photoItems.forEach(item => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                const cap = item.querySelector('.photo-caption');
                if (img) {
                    modalImg.src = img.src;
                    modalCaption.textContent = cap ? cap.textContent : '';
                    modal.classList.add('open');
                }
            });
        });

        modal.addEventListener('click', () => modal.classList.remove('open'));
    }

    // 12. Точний перехід та підсвічування секції за якорем (#)
    if (window.location.hash) {
        const targetId = window.location.hash.substring(1);
        const targetElement = document.getElementById(targetId);

        if (targetElement) {
            setTimeout(() => {
                const headerOffset = 100;
                const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
                window.scrollTo({
                    top: elementPosition - headerOffset,
                    behavior: 'smooth'
                });

                targetElement.classList.add('anchor-highlight');
                setTimeout(() => {
                    targetElement.classList.remove('anchor-highlight');
                }, 1800);
            }, 360);
        }
    }
    // 13. Перефарбування вбудованих SVG-ілюстрацій на сторінці епох під лотосову палітру
    document.querySelectorAll('.timeline-visual svg').forEach(svg => {
        const darkFills = ['#090d16', '#0b1120', '#0f172a', '#111827', '#131b2e', '#1e293b', '#0a0f1d', '#0d1323'];
        const accentColors = ['#38bdf8', '#60a5fa', '#818cf8', '#a855f7', '#c084fc', '#22d3ee', '#34d399', '#10b981', '#f472b6'];

        svg.querySelectorAll('*').forEach(el => {
            const fill = (el.getAttribute('fill') || '').toLowerCase();
            const stroke = (el.getAttribute('stroke') || '').toLowerCase();

            // Заміна темних фонів всередині SVG на глибокий смарагд або світлу м'яту
            if (darkFills.includes(fill)) {
                const isMainBg = el.tagName.toLowerCase() === 'rect' &&
                    (el.getAttribute('width') === '100%' || Number(el.getAttribute('width')) >= 260);
                el.setAttribute('fill', isMainBg ? '#F6FBFD' : '#124529');
            }

            // Заміна старих неоново-синіх/фіолетових заливок на лотосово-рожевий або трав'яний
            if (accentColors.includes(fill)) {
                el.setAttribute('fill', fill.includes('34d399') || fill.includes('10b981') ? '#498014' : '#D66692');
            }

            // Якщо світлий текст опинився на новому світлому фоні — робимо його темно-смарагдовим
            if (['#ffffff', '#fff', '#f8fafc', '#e2e8f0', '#cbd5e1', '#94a3b8'].includes(fill)) {
                const parentRect = el.previousElementSibling;
                const onDarkBadge = parentRect && parentRect.tagName.toLowerCase() === 'rect' &&
                    ['#124529', '#d66692', '#498014'].includes((parentRect.getAttribute('fill') || '').toLowerCase());
                if (!onDarkBadge) {
                    el.setAttribute('fill', '#124529');
                }
            }

            // Оновлення обводок (stroke)
            if (darkFills.includes(stroke) || ['#334155', '#475569', '#1e293b'].includes(stroke)) {
                el.setAttribute('stroke', 'rgba(18, 69, 41, 0.25)');
            }
            if (accentColors.includes(stroke)) {
                el.setAttribute('stroke', '#D66692');
            }
        });

        // Оновлення градієнтів усередині SVG (<stop stop-color="...">)
        svg.querySelectorAll('stop').forEach(stop => {
            const sc = (stop.getAttribute('stop-color') || '').toLowerCase();
            if (['#38bdf8', '#60a5fa', '#22d3ee'].includes(sc)) {
                stop.setAttribute('stop-color', '#498014');
            } else if (['#a855f7', '#818cf8', '#c084fc', '#ec4899'].includes(sc)) {
                stop.setAttribute('stop-color', '#D66692');
            } else if (darkFills.includes(sc)) {
                stop.setAttribute('stop-color', '#B2E2FA');
            }
        });
    });
    // 14. Інтерактивна міні-вікторина на сторінці «Про проєкт»
    const quizItems = document.querySelectorAll('.quiz-item');
    const quizScoreBadge = document.getElementById('quizScoreBadge');
    if (quizItems.length > 0) {
        let score = 0;
        let answered = 0;

        quizItems.forEach(item => {
            const correctIdx = item.dataset.correct;
            const buttons = item.querySelectorAll('.quiz-opt');

            buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    if (item.dataset.done === 'true') return;
                    item.dataset.done = 'true';
                    answered++;

                    if (btn.dataset.idx === correctIdx) {
                        btn.classList.add('correct');
                        score++;
                    } else {
                        btn.classList.add('wrong');
                        buttons[Number(correctIdx)]?.classList.add('correct');
                    }

                    buttons.forEach(b => { b.disabled = true; });
                    if (quizScoreBadge) {
                        quizScoreBadge.textContent = `Результат: ${score} з ${quizItems.length}`;
                    }
                });
            });
        });
    }
});
