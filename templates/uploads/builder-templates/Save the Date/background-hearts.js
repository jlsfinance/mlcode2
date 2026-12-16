/* Watercolor blooms adapted from Pocketful of Sorry's background-hearts.
   One reused raster; bounded layers; no frame loop or recurring downloads. */
(function () {
    'use strict';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phases = [.34, .58, .46, .20, .68, .39, .53, .12];
    const durations = [8.4, 9.1, 7.8, 10.2, 8.8, 9.7, 8.2, 9.4];
    const fields = [];
    const openingSlots = [[14, 10], [87, 18], [10, 34], [90, 36], [18, 84], [83, 94]];
    const surroundSlots = [[9, 17], [91, 23], [24, 43], [77, 46], [9, 65], [91, 72], [24, 89], [75, 93]];

    function mount(parent, kind, slots) {
        if (!parent || parent.querySelector(':scope > .heart-field')) return;
        const field = document.createElement('div');
        field.className = 'heart-field heart-field--' + kind;
        field.setAttribute('aria-hidden', 'true');
        slots.forEach(([x, y], index) => {
            const bloom = document.createElement('span');
            bloom.className = 'heart-wash';
            const art = document.createElement('img');
            art.src = 'assets/watercolor-heart-pink.webp';
            art.width = art.height = 640;
            art.alt = '';
            art.draggable = false;
            art.decoding = 'async';
            bloom.appendChild(art);
            const duration = durations[index];
            bloom.style.setProperty('--heart-time', duration + 's');
            bloom.style.setProperty('--heart-delay', (-duration * phases[index]).toFixed(2) + 's');
            bloom.style.setProperty('--heart-opacity', [.27, .32, .25, .29][index % 4]);
            bloom.style.setProperty('--heart-scale', [.94, 1.1, .88, 1.04][index % 4]);
            let cycle = 0;
            const place = () => {
                // Positions change only in the invisible first frame of a cycle.
                // Bounded variations keep the watercolor beside the main copy.
                const offset = Math.sin((index + 1) * 2.4 + cycle * 1.7);
                bloom.style.setProperty('--heart-x', (x + offset * 2).toFixed(2) + '%');
                bloom.style.setProperty('--heart-y', (y + offset * 2.5).toFixed(2) + '%');
                bloom.style.setProperty('--heart-angle', (offset * 16).toFixed(1) + 'deg');
                bloom.style.setProperty('--heart-drift', (offset * 14).toFixed(1) + 'px');
            };
            place();
            bloom.addEventListener('animationiteration', event => {
                if (event.target === bloom && event.animationName === 'handmade-heart-bloom') {
                    cycle++;
                    place();
                }
            });
            field.appendChild(bloom);
        });
        parent.insertBefore(field, parent.querySelector(':scope > .envelope-contact-shadow'));
        fields.push(field);
    }

    function pause(hidden) {
        fields.forEach(field => field.classList.toggle('is-document-hidden', hidden));
    }
    function sync() {
        if (!reducedMotion.matches) {
            mount(document.querySelector('#openingCurtain'), 'opening', openingSlots);
            mount(document.querySelector('.ambient-backdrop'), 'surround', surroundSlots);
        }
        pause(document.hidden);
    }
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', sync);
    window.addEventListener('pagehide', () => pause(true));
    window.addEventListener('pageshow', sync);
    sync();
}());
