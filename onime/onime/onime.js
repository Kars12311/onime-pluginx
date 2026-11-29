// Онимэ — оформление для Lampa: палитры, настройки, цветные рейтинги, снег, переименование приложения.
// Версия 2.0. Настройки: Настройки → «Онимэ — оформление».

(function () {
    'use strict';

    if (window.onime_plugin) return;
    window.onime_plugin = true;

    var KEY = 'onime_';

    // ---------- Значения по умолчанию ----------
    var DEF = {
        name: 'Онимэ',
        palette: 'winter',
        snow: true,
        density: 'normal',
        votes: true,
        vcolors: true,
        round: 'big',
        scale: '1.04',
        greet: true,
        lite: false
    };

    // ---------- Палитры ----------
    var PALETTES = {
        winter:   { bg1: '#14263d', bg2: '#0a111c', accent: '#8fd3ff', surface: 'rgba(20,34,54,0.72)',  flake: 'rgba(255,255,255,0.75)' },
        sakura:   { bg1: '#2a1424', bg2: '#120912', accent: '#ff9ecb', surface: 'rgba(50,24,44,0.72)',  flake: 'rgba(255,182,213,0.80)' },
        neon:     { bg1: '#1a1033', bg2: '#07040f', accent: '#b388ff', surface: 'rgba(30,18,60,0.72)',  flake: 'rgba(179,136,255,0.70)' },
        graphite: { bg1: '#1d1f24', bg2: '#0d0e10', accent: '#e0e6ee', surface: 'rgba(34,36,42,0.78)',  flake: 'rgba(255,255,255,0.50)' }
    };

    var DENSITY = { low: 20, normal: 40, high: 80 };
    var ROUND = { small: '0.6em', normal: '1em', big: '1.4em' };

    // ---------- Хранилище ----------
    function get(k) {
        var v = Lampa.Storage.get(KEY + k, DEF[k]);
        if (typeof DEF[k] === 'boolean') return v === true || v === 'true';
        return v;
    }

    // ---------- Стили ----------
    var CSS = [
        'body { background: radial-gradient(120% 90% at 50% 0%, var(--o-bg1) 0%, var(--o-bg2) 60%) !important; color: #e9f2fb; }',

        '.card__view { border-radius: var(--o-round); overflow: hidden; transition: transform .2s ease, box-shadow .2s ease; }',
        '.card.focus .card__view, .card.hover .card__view { transform: scale(var(--o-scale)); box-shadow: 0 0 0 .2em var(--o-accent), 0 .8em 2em rgba(0,0,0,.5); }',
        '.card.focus .card__view::after, .card.hover .card__view::after { border-color: var(--o-accent) !important; border-radius: var(--o-round); }',

        'body.onime-votes .card__vote { left: .6em !important; right: auto !important; bottom: .6em !important; top: auto !important; padding: .2em .65em !important; border-radius: 2em !important; font-size: 1.05em; font-weight: 700; background: var(--o-surface) !important; backdrop-filter: blur(6px); color: #e9f2fb !important; border: 1px solid rgba(255,255,255,.18); }',
        'body.onime-vcolors .card__vote[data-level="high"] { color: #7ef0b0 !important; border-color: rgba(126,240,176,.45); }',
        'body.onime-vcolors .card__vote[data-level="mid"] { color: #ffe08a !important; border-color: rgba(255,224,138,.4); }',
        'body.onime-vcolors .card__vote[data-level="low"] { color: #ff9a9a !important; border-color: rgba(255,154,154,.4); }',

        '.full-start__rate { font-size: 1.15em; border-radius: 2em; background: var(--o-surface); border: 1px solid rgba(255,255,255,.18); padding: .15em .8em; }',
        '.full-start__rate > div:first-child { color: var(--o-accent); font-weight: 700; }',

        '.simple-button, .full-start__button { border-radius: 2em; background: var(--o-surface); }',
        '.simple-button.focus, .full-start__button.focus, .menu__item.focus, .selectbox-item.focus, .settings-folder.focus, .settings-param.focus { background: var(--o-accent) !important; color: #06121f !important; border-radius: .8em; }',
        '.items-line__title, .head__title { font-weight: 600; letter-spacing: .01em; }',
        '.items-line__more { color: var(--o-accent); }',

        // Текстовый логотип вместо иконки в шапке (имя берётся из настроек)
        '.head__logo-icon svg { display: none !important; }',
        '.head__logo-icon::after { content: var(--o-name); color: var(--o-accent); font-weight: 700; font-size: 1.3em; letter-spacing: .04em; }',

        // Лёгкий режим для слабых ТВ
        'body.onime-lite *, body.onime-lite *::before, body.onime-lite *::after { transition: none !important; animation: none !important; backdrop-filter: none !important; }',

        '#onime-snow { position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }'
    ].join('\n');

    function addStyle() {
        if (document.getElementById('onime-style')) return;
        var s = document.createElement('style');
        s.id = 'onime-style';
        s.textContent = CSS;
        document.head.appendChild(s);
    }

    // ---------- Снегопад ----------
    var snow = { canvas: null, ctx: null, flakes: [], run: false, w: 0, h: 0, color: 'rgba(255,255,255,0.75)' };

    function snowResize() {
        if (!snow.canvas) return;
        snow.w = snow.canvas.width = window.innerWidth;
        snow.h = snow.canvas.height = window.innerHeight;
    }

    function snowFill(count) {
        snow.flakes = [];
        for (var i = 0; i < count; i++) {
            snow.flakes.push({
                x: Math.random() * snow.w,
                y: Math.random() * snow.h,
                r: Math.random() * 2 + 0.8,
                s: Math.random() * 0.6 + 0.3,
                d: Math.random() * Math.PI * 2
            });
        }
    }

    function snowFrame() {
        if (!snow.run) return;
        var c = snow.ctx, f, i;
        c.clearRect(0, 0, snow.w, snow.h);
        c.fillStyle = snow.color;
        for (i = 0; i < snow.flakes.length; i++) {
            f = snow.flakes[i];
            f.y += f.s;
            f.d += 0.01;
            f.x += Math.sin(f.d) * 0.3;
            if (f.y > snow.h + 5) { f.y = -5; f.x = Math.random() * snow.w; }
            c.beginPath();
            c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            c.fill();
        }
        requestAnimationFrame(snowFrame);
    }

    function snowUpdate(enabled, count, color) {
        snow.color = color;
        if (!enabled) {
            snow.run = false;
            if (snow.canvas) snow.canvas.style.display = 'none';
            return;
        }
        if (!snow.canvas) {
            snow.canvas = document.createElement('canvas');
            snow.canvas.id = 'onime-snow';
            document.body.appendChild(snow.canvas);
            snow.ctx = snow.canvas.getContext('2d');
            window.addEventListener('resize', snowResize);
        }
        snow.canvas.style.display = 'block';
        snowResize();
        snowFill(count);
        if (!snow.run) {
            snow.run = true;
            snowFrame();
        }
    }

    // ---------- Рейтинги и переименование ----------
    function paintVotes(root) {
        if (!root.querySelectorAll) return;
        var nodes = root.querySelectorAll('.card__vote:not([data-level])');
        for (var i = 0; i < nodes.length; i++) {
            var v = parseFloat(String(nodes[i].textContent).replace(',', '.'));
            if (isNaN(v)) continue;
            nodes[i].setAttribute('data-level', v >= 7.5 ? 'high' : v >= 6 ? 'mid' : 'low');
        }
    }

    function renameText(str, name) {
        return str.replace(/Lampa|LAMPA|Лампа/g, name);
    }

    function renameIn(node, name) {
        if (!name || name === 'Lampa') return;
        if (node.nodeType === 3) {
            var p = node.parentNode && node.parentNode.nodeName;
            if (p === 'SCRIPT' || p === 'STYLE') return;
            if (/Lampa|LAMPA|Лампа/.test(node.nodeValue)) node.nodeValue = renameText(node.nodeValue, name);
            return;
        }
        if (node.nodeType !== 1) return;
        var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null, false);
        var t;
        while ((t = walker.nextNode())) {
            var pn = t.parentNode && t.parentNode.nodeName;
            if (pn === 'SCRIPT' || pn === 'STYLE') continue;
            if (/Lampa|LAMPA|Лампа/.test(t.nodeValue)) t.nodeValue = renameText(t.nodeValue, name);
        }
    }

    var queue = [];
    var queued = false;

    function flush() {
        queued = false;
        var name = get('name');
        var list = queue;
        queue = [];
        for (var i = 0; i < list.length; i++) {
            paintVotes(list[i]);
            renameIn(list[i], name);
        }
    }

    function watchDom() {
        var obs = new MutationObserver(function (records) {
            for (var i = 0; i < records.length; i++) {
                var added = records[i].addedNodes;
                for (var j = 0; j < added.length; j++) queue.push(added[j]);
            }
            if (!queued && queue.length) {
                queued = true;
                requestAnimationFrame(flush);
            }
        });
        obs.observe(document.body, { childList: true, subtree: true });
        queue.push(document.body);
        flush();
    }

    // ---------- Применение настроек ----------
    function apply() {
        var root = document.documentElement.style;
        var p = PALETTES[get('palette')] || PALETTES.winter;
        var name = String(get('name') || DEF.name);

        root.setProperty('--o-bg1', p.bg1);
        root.setProperty('--o-bg2', p.bg2);
        root.setProperty('--o-accent', p.accent);
        root.setProperty('--o-surface', p.surface);
        root.setProperty('--o-round', ROUND[get('round')] || ROUND.big);
        root.setProperty('--o-scale', get('scale'));
        root.setProperty('--o-name', JSON.stringify(name));

        var cl = document.body.classList;
        cl.toggle('onime-votes', get('votes'));
        cl.toggle('onime-vcolors', get('vcolors'));
        cl.toggle('onime-lite', get('lite'));

        snowUpdate(get('snow') && !get('lite'), DENSITY[get('density')] || 40, p.flake);

        document.title = name;
        renameIn(document.body, name);
    }

    // ---------- Меню настроек ----------
    function buildSettings() {
        if (!window.Lampa || !Lampa.SettingsApi) return;

        Lampa.SettingsApi.addComponent({
            component: 'onime',
            name: 'Онимэ — оформление',
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M4 6l16 12M20 6L4 18"/></svg>'
        });

        function add(name, type, field, extra) {
            var param = { name: KEY + name, type: type, default: DEF[name] };
            for (var k in (extra || {})) param[k] = extra[k];
            Lampa.SettingsApi.addParam({
                component: 'onime',
                param: param,
                field: field,
                onChange: apply
            });
        }

        add('name', 'input', { name: 'Название приложения', description: 'Заменяет название в меню и по всему интерфейсу' }, { values: '', placeholder: DEF.name });

        add('palette', 'select', { name: 'Цветовая палитра', description: 'Зима, Сакура, Неон или Графит' },
            { values: { winter: 'Зима', sakura: 'Сакура', neon: 'Неон', graphite: 'Графит' } });

        add('snow', 'trigger', { name: 'Снегопад', description: 'Лёгкие частицы на фоне' });
        add('density', 'select', { name: 'Количество частиц', description: 'Меньше — легче для слабых ТВ' },
            { values: { low: 'Мало', normal: 'Средне', high: 'Много' } });

        add('votes', 'trigger', { name: 'Рейтинг в виде значка', description: 'Аккуратная плашка на постере' });
        add('vcolors', 'trigger', { name: 'Цвет рейтинга по оценке', description: 'Зелёный 7.5+, жёлтый 6+, красный ниже' });

        add('round', 'select', { name: 'Скругление постеров', description: '' },
            { values: { small: 'Малое', normal: 'Среднее', big: 'Большое' } });
        add('scale', 'select', { name: 'Увеличение карточки при фокусе', description: '' },
            { values: { '1': 'Нет', '1.04': 'Лёгкое', '1.08': 'Заметное' } });

        add('greet', 'trigger', { name: 'Приветствие при запуске', description: 'Короткое сообщение по времени суток' });
        add('lite', 'trigger', { name: 'Лёгкий режим', description: 'Отключает анимации, размытие и снег для слабых устройств' });

        Lampa.SettingsApi.addParam({
            component: 'onime',
            param: { name: KEY + 'reset', type: 'button' },
            field: { name: 'Сбросить настройки оформления', description: '' },
            onChange: function () {
                for (var k in DEF) Lampa.Storage.set(KEY + k, DEF[k]);
                apply();
                if (Lampa.Noty) Lampa.Noty.show('Настройки оформления сброшены');
            }
        });
    }

    // ---------- Приветствие ----------
    function greet() {
        if (!get('greet') || !window.Lampa || !Lampa.Noty) return;
        var h = new Date().getHours();
        var text = h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
        Lampa.Noty.show(text + '! ' + get('name') + ' на связи');
    }

    // ---------- Запуск ----------
    function start() {
        addStyle();
        buildSettings();
        apply();
        watchDom();
        setTimeout(greet, 1500);
    }

    if (window.appready) start();
    else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') start();
        });
    }
})();
