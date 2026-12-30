/* Mounts the one Hairline figure on the page into [data-hairline-host], with its read-out in the corner. */
window.hairline = function (fig) {
  var stage = document.querySelector('[data-hairline-host]');
  if (!stage || !window.HL) return;
  HL.inject(document);
  stage.setAttribute('data-hairline', fig.name);
  stage.setAttribute('data-hairline-theme', 'dark');
  var svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
  var out = document.createElement('span');
  out.className = 'loom-read'; out.setAttribute('aria-hidden', 'true');
  stage.appendChild(out);
  var read = { set textContent(v) { out.textContent = v == null ? '' : String(v); }, get textContent() { return out.textContent; } };
  fig.mount({ stage: stage, svg: svg, read: read }, fig.range[1]);
  if (!out.textContent) read.textContent = 'rest';
};
