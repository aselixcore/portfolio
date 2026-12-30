const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const demo = $('demo');
let english = false,
  view = 'socio';
const t = (es, en) => (english ? en : es);
const all = (selector) => document.querySelectorAll(selector);
function themeLabel() {
  $('theme').setAttribute(
    'aria-label',
    root.dataset.theme === 'dark'
      ? t('Usar tema claro', 'Use light theme')
      : t('Usar tema oscuro', 'Use dark theme'),
  );
}
$('theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  themeLabel();
};
function translate() {
  root.lang = t('es', 'en');
  for (const s of all('[data-en]')) {
    s.dataset.es ??= s.textContent;
    s.textContent = s.dataset[root.lang];
  }
  for (const cv of all('.cv')) {
    cv.download = 'Alexis-Zapia-' + root.lang.toUpperCase() + '.pdf';
    cv.href = window.portable?.pdfs?.[root.lang.toUpperCase()] ?? cv.download;
  }
  document.title = 'Alexis Zapia — ' + t('Desarrollador Java y soporte IT', 'Java Developer and IT Support');
  $('language').setAttribute('aria-label', t('English', 'Español'));
  $('menu').setAttribute('aria-label', t('Menú', 'Menu'));
  for (const b of all('.close')) b.setAttribute('aria-label', t('Cerrar', 'Close'));
  for (const b of all('.preview')) b.setAttribute('aria-label', t('Probar ', 'Try ') + b.firstChild.alt);
  themeLabel();
}
$('language').onclick = () => {
  english = !english;
  translate();
};
translate();
function menu(show) {
  $('navigation').classList.toggle('visible', show);
  $('menu').setAttribute('aria-expanded', show);
}
$('menu').onclick = () => menu(!$('navigation').classList.contains('visible'));
document.addEventListener('click', (e) => {
  if (!e.target.closest('#menu')) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('navigation').classList.contains('visible')) {
    menu(false);
    $('menu').focus();
  }
});
$('architecture').onclick = () => $('arch').showModal();
for (const button of all('.close')) button.onclick = () => button.closest('dialog').close();
for (const d of all('dialog'))
  d.addEventListener('click', (e) => {
    const r = d.getBoundingClientRect();
    if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))
      d.close();
  });
function showGuide(open) {
  $('guide-toggle').setAttribute('aria-expanded', String(open));
  $('guide-steps').hidden = !open;
}
$('guide-toggle').onclick = () => showGuide($('guide-steps').hidden);
async function loadDemo(which, guided = false) {
  try { await window.localResources; }
  catch {
    alert(t('Abrí la web con un servidor HTTP.', 'Use an HTTP server to open the site.'));
    return;
  }
  const jdk = which === 'jdk';
  if (!demo.open) showGuide(guided);
  for (const list of all('[data-guide]')) list.hidden = list.dataset.guide !== which;
  $('guide-steps').scrollTop = 0;
  $('switch').hidden = jdk;
  $('name').textContent = jdk ? 'JDK Launcher 2.0' : 'MOIO Racing';
  $('hint').textContent = jdk
    ? t(
        'Escritorio simulado. Elegí un JDK y abrí una terminal. Escribí help para ver los comandos.',
        'Simulated desktop. Pick a JDK and open a terminal. Type help for commands.',
      )
    : t(
        'Demo con datos ficticios. No uses credenciales reales. Al recargar se borran los cambios.',
        'Demo with sample data. Do not enter real credentials. Reload to clear changes.',
      );
  for (const b of all('#switch button')) b.setAttribute('aria-pressed', b.dataset.demo === which);
  const frame = document.createElement('iframe');
  frame.title = $('name').textContent + ' · ' + which;
  if (window.portable) frame.srcdoc = window.portable.docs[which];
  else frame.src = jdk ? 'jdk.html' : 'moio-' + which + '.html';
  frame.addEventListener('load', () =>
    frame.contentDocument.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') {
          if (frame.contentDocument.querySelector('.mbg')) e.preventDefault();
          else if (!frame.contentDocument.querySelector('dialog[open]')) {
            e.preventDefault();
            demo.close();
          }
        }
      },
      true,
    ),
  );
  view = which;
  if (!demo.open) demo.showModal();
  $('stage').replaceChildren(frame);
}
for (const b of all('[data-demo]'))
  b.onclick = () => {
    if (!demo.open || b.dataset.demo !== view) loadDemo(b.dataset.demo, b.hasAttribute('data-guided'));
  };
demo.onclose = () => $('stage').replaceChildren();
document.querySelector('.reset').onclick = () => {
  if (!confirm(t('¿Reiniciar esta demo y descartar los cambios?', 'Reset this demo and discard changes?'))) return;
  if (view !== 'jdk') delete window.moioDemo;
  loadDemo(view);
};
window.addEventListener('pagehide', () => {
  delete window.moioDemo;
  demo.close();
  $('stage').replaceChildren();
});

function observeSectionEntries() {
  if (!window.IntersectionObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function finishEntry(event) {
    if (event.animationName === 'section-entry') event.target.classList.remove('fade-in');
  }
  document.addEventListener('animationend', finishEntry);
  document.addEventListener('animationcancel', finishEntry);
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      // Keep jumps, deep links and focused controls immediately readable.
      if (reduced.matches || boundingClientRect.top < innerHeight * 0.48 ||
          target.matches(':focus-within, :target') || target.querySelector(':target')) continue;
      target.classList.add('fade-in');
    }
  });
  for (const section of all('#proyectos > h2, article.project, .split')) {
    if (section.getBoundingClientRect().top >= innerHeight) observer.observe(section);
  }
}
document.fonts.ready.then(observeSectionEntries);
