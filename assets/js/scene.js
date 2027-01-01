// Hero scene: three interlocking silver rings (AI, software, creativity) around a glass core.
import * as T from '../vendor/three-lite.min.js';

export function initScene(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, 0.1, 100);
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const key = new T.DirectionalLight(0xffffff, 2);
  key.position.set(-3, 5, 4);
  const violet = new T.PointLight(0x8b7bff, 60);
  violet.position.set(4, 1, 2);
  const blue = new T.PointLight(0x4f8dff, 40);
  blue.position.set(-2, -3, 2);
  scene.add(key, violet, blue);

  const silver = new T.MeshStandardMaterial({ color: 0xdfe3ec, metalness: 1, roughness: 0.2 });
  const tip = new T.MeshStandardMaterial({ color: 0xa9a4ff, metalness: 1, roughness: 0.16 });
  const glass = new T.MeshPhysicalMaterial({ color: 0xaab4ff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.24, clearcoat: 1, side: T.DoubleSide, depthWrite: false });

  // Three rings on three planes, each turning at its own pace
  const emblem = new T.Group();
  const rings = [
    [1.75, silver, [1.25, 0.15, 0]],
    [1.42, silver, [0.15, 1.15, 0.35]],
    [1.09, tip, [0.55, -0.55, 0]],
  ].map(([radius, material, tilt]) => {
    const pivot = new T.Group();
    pivot.rotation.set(...tilt);
    pivot.add(new T.Mesh(new T.TorusGeometry(radius, 0.075, 32, 180), material));
    emblem.add(pivot);
    return pivot;
  });
  const core = new T.Mesh(new T.IcosahedronGeometry(0.66, 0), glass);
  const seed = new T.Mesh(new T.OctahedronGeometry(0.27, 0), silver);
  emblem.add(seed, core);

  // A few small solids drifting at different depths
  const stage = new T.Group();
  const solids = [
    [new T.IcosahedronGeometry(0.24, 0), silver, [2.3, 1.5, -0.8]],
    [new T.IcosahedronGeometry(0.3, 0), glass, [-2.15, -1.25, 0.7]],
    [new T.SphereGeometry(0.15, 32, 24), silver, [2.05, -1.6, 0.4]],
    [new T.SphereGeometry(0.09, 24, 16), tip, [-1.75, 1.6, -0.5]],
  ].map(([g, material, at]) => {
    const m = new T.Mesh(g, material);
    m.position.set(...at);
    return m;
  });
  stage.add(emblem, ...solids);
  scene.add(stage);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const button = document.getElementById('motion');
  let paused = reduce, visible = true, frame = 0, time = 0, last = 0;
  const look = { x: 0, y: 0 };
  const aim = { x: 0, y: 0 };
  const home = { x: 0, y: 0 };

  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = 11;
    camera.updateProjectionMatrix();
    const viewH = 2 * Math.tan((camera.fov * Math.PI) / 360) * 11;
    const viewW = viewH * camera.aspect;
    if (w > 860) {
      home.x = viewW * 0.23;
      home.y = 0.25;
      stage.scale.setScalar(Math.min(1.12, viewW / 11.5));
    } else {
      // Phones: centre the hand in the gap between the name and the text.
      const name = canvas.parentElement.querySelector('h1');
      const copy = canvas.parentElement.querySelector('.hero-copy');
      const top = name.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top;
      const bottom = copy.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
      home.x = 0;
      home.y = (0.5 - (top + bottom) / 2 / h) * viewH;
      stage.scale.setScalar(Math.min(((bottom - top) / h) * viewH / 4.4, viewW / 4.8));
    }
    request();
  }

  function render(now) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (!paused) time += dt;
    const ease = reduce ? 1 : 0.06;
    look.x += (aim.x - look.x) * ease;
    look.y += (aim.y - look.y) * ease;
    const scroll = paused ? 0 : Math.min(Math.max(scrollY / innerHeight, 0), 1);
    camera.position.set(look.x * 0.7, -look.y * 0.45, 11 + scroll * 2.5);
    camera.lookAt(0, 0, 0);
    stage.position.set(home.x, home.y + scroll * 0.8 + Math.sin(time * 0.7) * 0.06, 0);
    emblem.rotation.set(0.08 + look.y * 0.45, look.x * 0.8 + Math.sin(time * 0.25) * 0.22, 0);
    rings.forEach((r, i) => { r.children[0].rotation.y = time * (0.16 + i * 0.07) * (i % 2 ? -1 : 1); });
    core.rotation.set(time * 0.1, time * 0.14, 0);
    seed.rotation.set(-time * 0.2, time * 0.24, 0);
    solids.forEach((m, i) => { m.rotation.set(time * 0.14 + i, time * 0.2 + i * 2, 0); });
    renderer.render(scene, camera);
    const settling = Math.abs(aim.x - look.x) + Math.abs(aim.y - look.y) > 0.002;
    if (!paused || settling) request();
    else last = 0;
  }
  function request() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render); }

  if (!reduce) {
    button.hidden = false;
    button.addEventListener('click', () => {
      paused = !paused;
      aim.x = look.x;
      aim.y = look.y;
      button.setAttribute('aria-pressed', String(paused));
      button.textContent = paused ? 'Resume motion' : 'Pause motion';
      request();
    });
    addEventListener('pointermove', (e) => {
      if (paused) return;
      aim.x = e.clientX / innerWidth - 0.5;
      aim.y = e.clientY / innerHeight - 0.5;
    }, { passive: true });
  }
  document.addEventListener('visibilitychange', () => { last = 0; request(); });
  new ResizeObserver(layout).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; request(); }).observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  layout();
  document.fonts.ready.then(layout);
}
