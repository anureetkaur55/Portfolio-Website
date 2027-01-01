import { tilt } from './depth.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LABELS = { live: 'Live demo', code: 'Code', video: 'Demo video' };

const extLinks = (p) => Object.entries(p.links)
  .map(([key, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(LABELS[key] || key)}<span class="sr"> for ${esc(p.name)}</span></a>`)
  .join('');
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
const chips = (items) => `<ul class="stack" aria-label="Technology">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

// Drawn pipeline for the hardware project, so no screenshot is implied.
function pipeline() {
  const steps = ['Sensors', 'ESP32', 'Backend', 'Classifier', 'Dashboard'];
  return `<svg viewBox="0 0 300 330" role="img" aria-label="Planned design: sensors, ESP32, backend, classifier, dashboard">${steps.map((s, i) => `
    <rect x="70" y="${10 + i * 66}" width="160" height="40" rx="8" fill="none" stroke="currentColor" stroke-opacity=".6"/>
    <text x="150" y="${35 + i * 66}" text-anchor="middle" fill="currentColor" font-size="15">${s}</text>
    ${i < 4 ? `<path d="M150 ${50 + i * 66}v26" stroke="currentColor" stroke-dasharray="4 4"/>` : ''}`).join('')}</svg>`;
}

function picture(p) {
  if (p.diagram) return pipeline();
  const { name, widths, width, height, alt, contain } = p.image;
  const src = (w) => `/assets/img/${name}-${w}.webp`;
  return `<img src="${src(widths.at(-1))}" srcset="${widths.map((w) => `${src(w)} ${w}w`).join(', ')}" sizes="(max-width: 860px) 100vw, 560px" width="${width}" height="${height}" alt="${esc(alt)}" loading="lazy"${contain ? ' class="contain"' : ''}>`;
}

const card = (p) => `
  <article class="card${p.featured ? ' featured' : ''}" data-cats="${p.categories.join(' ')}">
    <div class="shot">${picture(p)}</div>
    <div class="body">
      ${p.status ? `<p class="status">${esc(p.status)}</p>` : ''}
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.summary)}</p>
      <p class="problem"><b>Problem:</b> ${esc(p.problem)}</p>
      ${chips(p.stack)}
      <p class="role"><b>My part:</b> ${esc(p.role)}</p>
      <p class="cardlinks"><button type="button" data-open="${p.slug}">Case study<span class="sr">: ${esc(p.name)}</span></button>${extLinks(p)}</p>
    </div>
  </article>`;

const caseStudy = (p) => `
  <button type="button" class="quiet close" aria-label="Close case study">✕</button>
  <h2 id="case-title">${esc(p.name)}</h2>
  ${p.status ? `<p class="status">${esc(p.status)}</p>` : ''}
  <p>${esc(p.summary)}</p>
  <h3>The problem</h3><p>${esc(p.problem)}</p>
  <h3>What it does</h3>${list(p.what)}
  <h3>How it works</h3><p>${esc(p.how)}</p>
  <h3>My part</h3><p>${esc(p.role)}</p>
  <h3>Limits</h3><p>${esc(p.limits)}</p>
  <h3>Technology</h3>${chips(p.stack)}
  <p class="cardlinks">${extLinks(p)}</p>`;

export async function initProjects() {
  const host = document.getElementById('project-list');
  const dialog = document.getElementById('case');
  const count = document.getElementById('count');
  let projects = [];

  async function load() {
    try {
      const res = await fetch('/projects/projects.json');
      if (!res.ok) throw new Error(res.status);
      projects = await res.json();
    } catch {
      host.innerHTML = '<p>Projects didn’t load. <button type="button" class="btn" id="retry">Try again</button></p>';
      document.getElementById('retry').addEventListener('click', load);
      return;
    }
    host.innerHTML = projects.map(card).join('') + '<p id="empty" hidden>No projects in this category yet.</p>';
    host.setAttribute('aria-busy', 'false');
    tiltAll(host);
    // Cards arrive after the first paint, so honour a section link again.
    if (location.hash.length > 1 && !location.hash.startsWith('#project/')) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
    route();
  }

  function route() {
    const match = location.hash.match(/^#project\/(.+)$/);
    const project = match && projects.find((p) => p.slug === match[1]);
    if (project) {
      dialog.innerHTML = caseStudy(project);
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    } else if (dialog.open) dialog.close();
  }

  document.querySelector('.filters').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const filter = button.dataset.filter;
    button.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    let shown = 0;
    host.querySelectorAll('.card').forEach((c) => {
      c.hidden = filter !== 'all' && !c.dataset.cats.split(' ').includes(filter);
      if (!c.hidden) shown += 1;
    });
    const empty = document.getElementById('empty');
    if (empty) empty.hidden = shown > 0;
    count.textContent = `${shown} projects shown`;
  });

  host.addEventListener('click', (e) => {
    const button = e.target.closest('[data-open]');
    if (button) location.hash = `project/${button.dataset.open}`;
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('.close')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (location.hash.startsWith('#project/')) history.replaceState(null, '', location.pathname + location.search);
  });
  addEventListener('hashchange', route);
  await load();
}

function tiltAll(host) {
  host.querySelectorAll('.card').forEach((card) => tilt(card, card.classList.contains('featured') ? 3 : 7));
}
