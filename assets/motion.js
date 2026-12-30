/* Motion and search for mgmehta.in: the header on scroll, sections that ease in,
   figures that count up, and a search panel (press / or Ctrl K). Everything is
   visible without this script; with reduced motion the movement is switched off. */
(function () {
  var doc = document.documentElement;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  doc.classList.add('js');

  // Header: tightens and gains a shadow line once the page scrolls
  var header = document.querySelector('.site-header');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // Ease sections in as they reach the screen (index rows and covers one after another)
  var groups = ['.head-split', '.index li', '.figures > div', '.record li', '.tiles li', '.catalogue-grid li', '.steps li', '.faq details', '.rows .row', '.cells li', '.supply', '.contact-list > div', '.enquiry', '.cta', '.more .chips li', '.loopx-copy', '.about-split > :first-child', '.catalogue-split > :first-child'];
  var targets = document.querySelectorAll(groups.join(','));
  if (!still && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--i', Math.min(sibs, 8));
      el.classList.add('rise');
      io.observe(el);
    });
  }

  // Figures count up from zero the first time they are seen
  var nums = document.querySelectorAll('.figures dd');
  if (!still && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, txt = el.textContent, m = txt.match(/[\d,]+/);
        if (!m) return;
        var end = parseInt(m[0].replace(/,/g, ''), 10), t0 = null, dur = 1200;
        var step = function (ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
          el.textContent = txt.replace(m[0], v.toLocaleString('en-IN'));
          if (k < 1) requestAnimationFrame(step); else el.textContent = txt;
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { cio.observe(n); });
  }

  // Search
  var dlg = document.getElementById('site-search');
  var openers = document.querySelectorAll('[data-search-open]');
  if (!dlg || !window.MG_SEARCH || typeof dlg.showModal !== 'function') return;
  openers.forEach(function (b) { b.hidden = false; });
  var input = dlg.querySelector('input'), list = dlg.querySelector('.search-results'), empty = dlg.querySelector('.search-empty');
  var data = window.MG_SEARCH, shown = [], active = 0;
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var mark = function (s, words) {
    var out = esc(s);
    words.forEach(function (w) { if (w.length > 1) out = out.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
    return out;
  };
  var featured = ['Labels', 'Zippers', 'Loop-X drawcords', 'Polyester buttons', 'Hosiery lace 20 mm catalogue', 'How to order'];
  function render() {
    var q = norm(input.value.trim()), words = q.split(/\s+/).filter(Boolean);
    if (!words.length) {
      shown = featured.map(function (t) { return data.filter(function (d) { return d.t === t; })[0]; }).filter(Boolean);
    } else {
      shown = data.map(function (d) {
        var t = norm(d.t), k = norm(d.k), s = 0;
        for (var i = 0; i < words.length; i++) {
          var w = words[i];
          if (t.indexOf(w) === 0) s += 6; else if (t.indexOf(' ' + w) > -1) s += 4; else if (t.indexOf(w) > -1) s += 3; else if (k.indexOf(w) > -1) s += 1; else return null;
        }
        if (d.g === 'Range') s += 2;
        return { d: d, s: s };
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 8).map(function (x) { return x.d; });
    }
    active = 0;
    list.innerHTML = shown.map(function (d, i) {
      var ext = /\.pdf$/.test(d.u) ? ' target="_blank" rel="noopener"' : '';
      return '<li role="option" id="sr-' + i + '" aria-selected="' + (i === 0) + '"><a href="' + esc(d.u) + '"' + ext + '><span class="sr-kind">' + esc(d.g) + '</span><span class="sr-title">' + mark(d.t, words) + '</span>' + (d.k ? '<span class="sr-line">' + mark(d.k, words) + '</span>' : '') + '</a></li>';
    }).join('');
    empty.hidden = shown.length > 0;
    input.setAttribute('aria-activedescendant', shown.length ? 'sr-0' : '');
  }
  function move(by) {
    if (!shown.length) return;
    var items = list.children;
    items[active].setAttribute('aria-selected', 'false');
    active = (active + by + shown.length) % shown.length;
    items[active].setAttribute('aria-selected', 'true');
    items[active].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', 'sr-' + active);
  }
  function open() { if (dlg.open) return; dlg.showModal(); input.value = ''; render(); setTimeout(function () { input.focus(); }, 30); }
  function close() { if (!dlg.open) return; dlg.classList.add('is-closing'); setTimeout(function () { dlg.classList.remove('is-closing'); dlg.close(); }, still ? 0 : 160); }
  openers.forEach(function (b) { b.addEventListener('click', open); });
  dlg.querySelector('.search-close').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  list.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
  input.addEventListener('input', render);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter' && shown.length) { e.preventDefault(); list.children[active].querySelector('a').click(); }
  });
  document.addEventListener('keydown', function (e) {
    var typing = /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '');
    if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); open(); }
  });
})();
