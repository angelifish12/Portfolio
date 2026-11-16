/* mono.js — add <script src="mono.js" defer></script> before </body>. Replaces y2k.js. */
(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const body = document.body;
    const $ = (s, r = document) => r.querySelector(s);

    /* ---------- 1. loader: 000 -> 100 ---------- */
    const boot = document.createElement('div');
    boot.className = 'm-boot';
    boot.innerHTML = '<div class="m-boot__bar"><i></i></div><div class="m-boot__pct">000</div>';
    body.append(boot);
    body.classList.add('is-booting');
    const fill = $('i', boot), pctEl = $('.m-boot__pct', boot);
    let pct = 0, loaded = document.readyState === 'complete';
    addEventListener('load', () => { loaded = true; });
    const t0 = performance.now();
    (function step() {
        const target = loaded ? 100 : 92;
        pct += (target - pct) * 0.08;
        const shown = Math.min(100, Math.round(pct + 0.4));
        fill.style.right = 100 - shown + '%';
        pctEl.textContent = String(shown).padStart(3, '0');
        const waited = performance.now() - t0;
        if ((shown >= 100 && waited > 700) || waited > 5000 || reduce) {
            boot.classList.add('is-done');
            body.classList.remove('is-booting');
            return;
        }
        requestAnimationFrame(step);
    })();

    /* ---------- 2. controls: invert + optional music ---------- */
    const ctl = document.createElement('div');
    ctl.className = 'm-ctl';
    const inv = document.createElement('button');
    inv.type = 'button'; inv.textContent = 'invert'; inv.setAttribute('aria-pressed', 'false');
    ctl.append(inv);

    const setInvert = (on) => {
        body.classList.toggle('is-invert', on);
        inv.setAttribute('aria-pressed', String(on));
        const meta = $('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', on ? '#000000' : '#ffffff');
        try { localStorage.setItem('m_invert', on ? '1' : '0'); } catch (e) { }
    };
    inv.addEventListener('click', () => setInvert(!body.classList.contains('is-invert')));
    try { if (localStorage.getItem('m_invert') === '1') setInvert(true); } catch (e) { }

    // music button only appears if you add <audio id="bgAudio" src="..." loop> to the page
    const audio = $('#bgAudio');
    if (audio) {
        const snd = document.createElement('button');
        snd.type = 'button'; snd.textContent = 'music on/off'; snd.setAttribute('aria-pressed', 'false');
        snd.addEventListener('click', () => {
            if (audio.paused) { audio.volume = 0.4; audio.play().then(() => snd.setAttribute('aria-pressed', 'true')).catch(() => { }); }
            else { audio.pause(); snd.setAttribute('aria-pressed', 'false'); }
        });
        ctl.append(snd);
    }
    body.append(ctl);

    /* ---------- 3. cut-outs (my own SVG shapes) ---------- */
    const SHAPES = {
        star4: '<path d="M50 0C54 36 64 46 100 50C64 54 54 64 50 100C46 64 36 54 0 50C36 46 46 36 50 0Z" fill="#fff"/>',
        star8: '<g fill="#fff"><path d="M50 0L60 40L100 50L60 60L50 100L40 60L0 50L40 40Z"/><path d="M50 0L60 40L100 50L60 60L50 100L40 60L0 50L40 40Z" transform="rotate(45 50 50) scale(.72) translate(19.4 19.4)"/></g>',
        flower: '<g fill="#fff">' + [0, 45, 90, 135].map(a => `<ellipse cx="50" cy="50" rx="46" ry="14" transform="rotate(${a} 50 50)"/>`).join('') + '</g><circle cx="50" cy="50" r="9" fill="#000"/>',
        cd: '<circle cx="50" cy="50" r="48" fill="#fff"/><circle cx="50" cy="50" r="33" fill="none" stroke="#000" stroke-width="2"/><circle cx="50" cy="50" r="22" fill="none" stroke="#000" stroke-width="1"/><circle cx="50" cy="50" r="9" fill="#000"/>',
        dice: '<rect x="8" y="8" width="84" height="84" rx="14" fill="#fff"/>' + [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#000"/>`).join('')
    };
    // [section, shape, left%, top%, size px, drift, spin seconds, ccw, hideOnMobile]
    const PLACE = [
        ['#hero', 'star8', 52, 8, 150, .12, 150, 0, 0],
        ['#hero', 'dice', 62, 62, 110, -.06, 200, 1, 1],
        ['#work-teaser', 'cd', 88, 8, 130, .14, 170, 0, 0],
        ['#experience', 'star4', 93, 4, 90, -.1, 128, 1, 0],
        ['#wins', 'flower', 3, 60, 170, .12, 214, 0, 1],
        ['#skills', 'star4', 86, 70, 80, .08, 140, 1, 1],
        ['#media', 'cd', 2, 5, 110, -.1, 180, 1, 1],
        ['#cosplay', 'star8', 92, 80, 100, .1, 160, 0, 1],
        ['#leadership', 'dice', 90, 6, 80, -.08, 190, 0, 1],
        ['#contact', 'star8', 8, 12, 150, .1, 170, 1, 0],
        ['.page-hero', 'star8', 70, 20, 130, .1, 150, 0, 0]
    ];
    const marks = [];
    PLACE.forEach(([sel, shape, l, t, s, d, r, ccw, far], i) => {
        const host = $(sel);
        if (!host) return;
        if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
        host.style.overflow = 'hidden';
        const m = document.createElement('div');
        m.className = 'm-mark' + (ccw ? ' ccw' : '') + (far ? ' far' : '');
        m.setAttribute('aria-hidden', 'true');
        m.style.cssText = `left:${l}%;top:${t}%;--s:${s}px;--r:${r}s;`;
        m.innerHTML = `<svg viewBox="0 0 100 100">${SHAPES[shape]}</svg><span class="m-id">TRK_${String(i + 1).padStart(2, '0')} 0.96${i % 10}</span>`;
        host.prepend(m);
        marks.push({ m, host, d, id: $('.m-id', m), i });
    });

    /* ---------- 4. scroll drift + tracker readout ---------- */
    let queued = false;
    const frame = () => {
        queued = false;
        const vh = innerHeight;
        marks.forEach((k) => {
            const r = k.host.getBoundingClientRect();
            if (r.bottom < -vh || r.top > vh * 2) return;
            const p = (r.top + r.height / 2 - vh / 2) / vh;
            k.m.style.setProperty('--ty', (p * k.d * vh).toFixed(1) + 'px');
        });
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    frame();

    if (!reduce) {
        setInterval(() => {
            const t = Date.now() / 1000;
            marks.forEach((k) => {
                const c = (0.938 + 0.058 * (0.5 + 0.5 * Math.sin(t * 0.4 + k.i * 3.7))).toFixed(3);
                k.id.textContent = `TRK_${String(k.i + 1).padStart(2, '0')} ${c}`;
            });
        }, 900);
    }
})();
