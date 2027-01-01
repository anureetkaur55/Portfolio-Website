import { initProjects } from './projects.js';
import { initContact } from './contact.js';
import { initDepth } from './depth.js';

const root = document.documentElement;
document.getElementById('theme').addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage unavailable */ }
  dispatchEvent(new Event('themechange'));
});

const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

// Active section: the last one whose top has passed the upper third of the screen.
const links = [...nav.querySelectorAll('a')];
let queued = false;
function spy() {
  queued = false;
  let current = links[0];
  for (const a of links) {
    const section = document.querySelector(a.hash);
    if (section && section.getBoundingClientRect().top <= innerHeight / 3) current = a;
  }
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) current = links.at(-1);
  links.forEach((a) => (a === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
spy();

initProjects();
initContact();

// The 3D scene is loaded after the text. Without WebGL, or with data saving on,
// still CSS rings take its place.
const canvas = document.getElementById('scene');
const still = () => {
  const rings = document.querySelector('.rings').cloneNode(true);
  canvas.replaceWith(rings);
  document.getElementById('motion').remove();
};
const gl = !navigator.connection?.saveData && !!document.createElement('canvas').getContext('webgl2');
if (gl) import('./scene.js').then((s) => s.initScene(canvas)).catch(still);
else still();

initDepth();

// Live chat (Tawk.to) is loaded only if the visitor asks for it.
const chat = document.getElementById('chat');
chat.addEventListener('click', () => {
  chat.disabled = true;
  chat.textContent = 'Opening chat…';
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_API.onLoad = () => { window.Tawk_API.maximize(); chat.textContent = 'Live chat is open'; };
  const s = document.createElement('script');
  s.src = 'https://embed.tawk.to/6a2efd698796641d45c00380/1jr3orq0m';
  s.async = true;
  s.crossOrigin = '*';
  s.onerror = () => { chat.disabled = false; chat.textContent = 'Chat didn’t load. Try again'; s.remove(); };
  document.head.append(s);
});
