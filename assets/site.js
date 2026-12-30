// Shared behaviour: mobile menu, footer year, the accessory list in the hero,
// and the enquiry form (which opens WhatsApp with the message filled in).
(function () {
  var WA_NUMBER = '919727771607';
  window.mgWhatsApp = function (text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  };

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Footer year
  var years = document.querySelectorAll('.js-year');
  for (var i = 0; i < years.length; i++) years[i].textContent = new Date().getFullYear();

  // Hero: choose an accessory to see its job
  var list = document.querySelector('.showcase-list');
  if (list) {
    var items = list.querySelectorAll('.showcase-item');
    var text = document.getElementById('showcase-text');
    var more = document.getElementById('showcase-more');
    var ask = document.getElementById('showcase-ask');
    var caption = document.getElementById('jacket-caption');
    // Label the panel with the selected tab, so screen readers announce which product is showing
    var panel = document.querySelector('.showcase-detail');
    if (panel) panel.id = panel.id || 'showcase-panel';
    items.forEach(function (b) {
      if (!b.id) b.id = 'showcase-tab-' + b.getAttribute('data-key');
      if (panel) b.setAttribute('aria-controls', panel.id);
      if (panel && b.getAttribute('aria-selected') === 'true') panel.setAttribute('aria-labelledby', b.id);
    });
    function select(btn, focus) {
      items.forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      if (panel) panel.setAttribute('aria-labelledby', btn.id);
      text.textContent = btn.getAttribute('data-text');
      caption.innerHTML = btn.getAttribute('data-caption');
      more.href = btn.getAttribute('data-href');
      more.querySelector('span').textContent = btn.getAttribute('data-more');
      ask.href = btn.getAttribute('data-ask') || window.mgWhatsApp('Hi M.G. Mehta & Sons, I need a rate for ' + btn.getAttribute('data-name').toLowerCase() + '.\nProduct: \nQuantity: \nReference photo: Yes / No');
      if (window.mgJacket) window.mgJacket.select(btn.getAttribute('data-key'));
      if (focus) btn.focus();
    }
    // Touching a part of the jacket chooses its accessory
    document.addEventListener('jacket:pick', function (e) {
      for (var j = 0; j < items.length; j++) if (items[j].getAttribute('data-key') === e.detail) { select(items[j]); return; }
    });
    items.forEach(function (b, idx) {
      b.addEventListener('click', function () { select(b); });
      b.addEventListener('keydown', function (e) {
        var next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!next) return;
        e.preventDefault();
        select(items[(idx + next + items.length) % items.length], true);
      });
    });
  }

  // Enquiry form: build a WhatsApp message from the fields
  var form = document.getElementById('enquiry-form');
  if (form) {
    var status = document.getElementById('form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var name = f.name.value.trim(), product = f.product.value;
      if (!name || !product) {
        status.textContent = !name ? 'Add your name so we know who is asking.' : 'Choose a product so we can check stock.';
        (!name ? f.name : f.product).focus();
        return;
      }
      var lines = ['Hi M.G. Mehta & Sons, I have an enquiry from your website.', 'Name: ' + name];
      if (f.company.value.trim()) lines.push('Company: ' + f.company.value.trim());
      lines.push('Product: ' + product);
      lines.push('Quantity: ' + (f.quantity.value.trim() || 'to be confirmed'));
      if (f.message.value.trim()) lines.push('Details: ' + f.message.value.trim());
      window.open(window.mgWhatsApp(lines.join('\n')), '_blank', 'noopener');
      status.textContent = 'WhatsApp is opening with your enquiry. Press send there to reach us.';
    });
  }
})();
