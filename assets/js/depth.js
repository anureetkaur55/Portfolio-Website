// Pointer tilt and scroll reveals. Both are skipped when reduced motion is requested.
const motionOk = matchMedia('(prefers-reduced-motion: no-preference)').matches;
const pointer = matchMedia('(hover: hover)').matches;

export function tilt(el, max) {
  if (!motionOk || !pointer) return;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1000px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateY(-4px)`;
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`);
    el.style.setProperty('--px', `${-x * 10}px`);
    el.style.setProperty('--py', `${-y * 10}px`);
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
}

export function initDepth() {
  document.querySelectorAll('[data-tilt]').forEach((el) => tilt(el, Number(el.dataset.tilt)));
  document.querySelectorAll('.skill-group').forEach((el) => tilt(el, 6));
  if (!motionOk) return;
  const items = document.querySelectorAll('.job, .events li, [data-reveal]');
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      // Also reveal anything already scrolled past, e.g. after a jump link.
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
        entry.target.classList.add('in');
        seen.unobserve(entry.target);
      }
    }
  }, { threshold: 0.15 });
  items.forEach((el) => { el.setAttribute('data-reveal', ''); seen.observe(el); });
  document.documentElement.classList.add('js-reveal');
}
