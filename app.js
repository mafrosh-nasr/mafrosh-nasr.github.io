(function () {
    'use strict';

    var PHONE_WA = '201153339609';

    function fmt(n) {
        return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    function nightsBetween(from, to) {
        if (!from || !to) return 0;
        var a = Date.parse(from + 'T00:00:00Z');
        var b = Date.parse(to + 'T00:00:00Z');
        if (isNaN(a) || isNaN(b) || b <= a) return 0;
        return Math.round((b - a) / 86400000);
    }
    function dayMonth(iso) {
        var p = iso.split('-');
        return p[2] + '/' + p[1] + '/' + p[0];
    }
    function waHref(o) {
        var parts = ['السلام عليكم، عايز أستأجر ' + o.name + ' في ' + o.street + ' (' + o.beds + ' نوم).'];
        if (o.from) {
            if (o.to && o.nights > 0) parts.push('من ' + dayMonth(o.from) + ' إلى ' + dayMonth(o.to) + '، ' + o.nights + ' ليالي.');
            else parts.push('من ' + dayMonth(o.from) + '.');
        }
        parts.push('عدد الأفراد: ' + o.guests + '.');
        parts.push('ممكن تأكيد التوفر والسعر النهائي؟');
        return 'https://wa.me/' + PHONE_WA + '?text=' + encodeURIComponent(parts.join(' '));
    }
    function qs(state) {
        var p = [];
        if (state.from) p.push('from=' + state.from);
        if (state.to) p.push('to=' + state.to);
        if (state.guests) p.push('guests=' + state.guests);
        if (state.rooms && state.rooms !== 'all') p.push('rooms=' + state.rooms);
        return p.length ? '?' + p.join('&') : '';
    }
    function fromUrl() {
        var q = new URLSearchParams(location.search);
        return {
            from: q.get('from') || '',
            to: q.get('to') || '',
            guests: parseInt(q.get('guests') || '2', 10) || 2,
            rooms: q.get('rooms') || 'all'
        };
    }

    /* ---------- home page ---------- */
    var fromEl = document.getElementById('from');
    var toEl = document.getElementById('to');
    var guestsEl = document.getElementById('guests');
    var captionEl = document.getElementById('caption');
    var countEl = document.getElementById('count');
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card]'));

    if (fromEl && toEl && cards.length) {
        var state = fromUrl();
        fromEl.value = state.from;
        toEl.value = state.to;
        if (guestsEl) guestsEl.value = String(state.guests);

        var chips = Array.prototype.slice.call(document.querySelectorAll('[data-rooms-value]'));
        chips.forEach(function (chip) {
            chip.classList.toggle('is-on', chip.getAttribute('data-rooms-value') === state.rooms);
            chip.addEventListener('click', function () {
                state.rooms = chip.getAttribute('data-rooms-value');
                chips.forEach(function (c) { c.classList.toggle('is-on', c === chip); });
                render();
            });
        });

        function readDates() {
            state.from = fromEl.value;
            state.to = toEl.value;
            if (guestsEl) state.guests = parseInt(guestsEl.value, 10) || 1;
        }

        function render() {
            var nights = nightsBetween(state.from, state.to);
            if (captionEl) {
                captionEl.textContent = nights > 0
                    ? nights + ' ليالي. السعر اللي تحت تقديري بالسعر اليومي، والتأكيد النهائي على واتساب.'
                    : 'اختار التواريخ عشان يظهرلك تقدير السعر لعدد الليالي.';
            }
            var shown = 0;
            cards.forEach(function (card) {
                var rooms = card.getAttribute('data-rooms');
                var visible = state.rooms === 'all' || rooms === state.rooms;
                card.hidden = !visible;
                if (visible) shown++;
                var daily = parseInt(card.getAttribute('data-daily'), 10);
                var est = card.querySelector('.est');
                if (est) {
                    if (nights > 0) {
                        est.hidden = false;
                        est.textContent = nights + ' ليالي — التقدير ' + fmt(nights * daily) + ' ج بالسعر اليومي';
                    } else {
                        est.hidden = true;
                    }
                }
                var wa = card.querySelector('[data-wa]');
                if (wa) {
                    wa.setAttribute('href', waHref({
                        name: card.getAttribute('data-name'),
                        street: card.getAttribute('data-street'),
                        beds: card.getAttribute('data-beds'),
                        from: state.from, to: state.to, guests: state.guests, nights: nights
                    }));
                }
                var detail = card.querySelector('[data-details]');
                if (detail) detail.setAttribute('href', card.getAttribute('data-page') + qs(state));
            });
            if (countEl) {
                countEl.textContent = shown === 0 ? 'مفيش نتايج'
                    : shown === 1 ? 'شقة واحدة'
                    : shown === 2 ? 'شقتين'
                    : shown <= 10 ? shown + ' شقق' : shown + ' شقة';
            }
            var empty = document.getElementById('empty');
            if (empty) empty.hidden = shown !== 0;
            var url = location.pathname + qs(state);
            history.replaceState(null, '', url);
        }

        fromEl.addEventListener('change', function () { readDates(); render(); });
        toEl.addEventListener('change', function () { readDates(); render(); });
        if (guestsEl) guestsEl.addEventListener('change', function () { readDates(); render(); });
        render();
    }

    /* ---------- flat page ---------- */
    var waBig = document.getElementById('wa-big');
    if (waBig) {
        var fs = fromUrl();
        var daily = parseInt(waBig.getAttribute('data-daily'), 10);
        var nights = nightsBetween(fs.from, fs.to);
        waBig.setAttribute('href', waHref({
            name: waBig.getAttribute('data-name'),
            street: waBig.getAttribute('data-street'),
            beds: waBig.getAttribute('data-beds'),
            from: fs.from, to: fs.to, guests: fs.guests, nights: nights
        }));
        var estRow = document.getElementById('est-row');
        if (estRow && nights > 0) {
            estRow.hidden = false;
            document.getElementById('est-label').textContent = nights + ' ليالي';
            document.getElementById('est-value').textContent = fmt(nights * daily) + ' ج';
            var note = document.getElementById('est-note');
            note.textContent = 'تقديري بالسعر اليومي — التأكيد النهائي على واتساب';
            note.hidden = false;
        }
        var back = document.getElementById('back');
        if (back) back.setAttribute('href', '/' + qs(fs));
    }

    /* ---------- photo viewer ---------- */
    var viewer = document.getElementById('viewer');
    var thumbs = Array.prototype.slice.call(document.querySelectorAll('[data-open]'));
    if (viewer && thumbs.length) {
        var vimg = viewer.querySelector('img');
        var counter = viewer.querySelector('[data-counter]');
        var index = 0;

        function show(i) {
            index = (i + thumbs.length) % thumbs.length;
            var t = thumbs[index];
            var img = t.querySelector('img');
            vimg.src = t.getAttribute('data-full');
            vimg.alt = img ? img.getAttribute('alt') : '';
            if (counter) counter.textContent = (index + 1) + ' من ' + thumbs.length;
        }
        function open(i) {
            show(i);
            viewer.hidden = false;
            document.body.style.overflow = 'hidden';
            var close = viewer.querySelector('[data-close]');
            if (close) close.focus();
        }
        function close() {
            viewer.hidden = true;
            document.body.style.overflow = '';
            thumbs[index].focus();
        }
        thumbs.forEach(function (t, i) {
            t.addEventListener('click', function () { open(i); });
        });
        viewer.addEventListener('click', function (e) {
            var el = e.target.closest('[data-close],[data-prev],[data-next]');
            if (!el) return;
            if (el.hasAttribute('data-close')) close();
            else if (el.hasAttribute('data-prev')) show(index - 1);
            else show(index + 1);
        });
        document.addEventListener('keydown', function (e) {
            if (viewer.hidden) return;
            if (e.key === 'Escape') close();
            else if (e.key === 'ArrowLeft') show(index + 1);
            else if (e.key === 'ArrowRight') show(index - 1);
        });
        var startX = null;
        viewer.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
        viewer.addEventListener('touchend', function (e) {
            if (startX === null) return;
            var dx = e.changedTouches[0].clientX - startX;
            startX = null;
            if (Math.abs(dx) > 45) show(index + (dx > 0 ? -1 : 1));
        }, { passive: true });
    }

    /* ---------- offline shell ---------- */
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('sw.js').catch(function () { });
        });
    }
})();
