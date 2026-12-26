// Floating 3D shapes hero (Three.js). Shapes drift, spin, follow the mouse,
// and spin faster / glow when hovered. Uses the global THREE loaded from CDN.
(function () {
if (!window.THREE) { document.querySelector('.hero').classList.add('no-3d'); return; }

const canvas = document.getElementById('hero-canvas');
const hero = document.querySelector('.hero');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x120a0a, 0.035);

const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
camera.position.set(0, 0, 18);

// ---------- Lights ----------
scene.add(new THREE.AmbientLight(0x8a5a4a, 0.6));
const redLight = new THREE.PointLight(0xd9433f, 220, 60);
redLight.position.set(-10, 6, 10);
scene.add(redLight);
const greenLight = new THREE.PointLight(0x5cc95f, 220, 60);
greenLight.position.set(10, -6, 10);
scene.add(greenLight);
const flameLight = new THREE.PointLight(0xf59e0b, 160, 40);
flameLight.position.set(0, 10, -5);
scene.add(flameLight);

// ---------- Floating shapes ----------
const geometries = [
  new THREE.IcosahedronGeometry(1.4, 0),
  new THREE.TorusKnotGeometry(0.9, 0.3, 120, 16),
  new THREE.OctahedronGeometry(1.4, 0),
  new THREE.TorusGeometry(1.1, 0.38, 24, 80),
  new THREE.DodecahedronGeometry(1.3, 0),
  new THREE.ConeGeometry(1.1, 2, 4),
  new THREE.BoxGeometry(1.7, 1.7, 1.7),
];
const palette = [0xa3232f, 0x3fa34d, 0xf59e0b, 0x7a1d24, 0x2e7d32];

const shapes = [];
const group = new THREE.Group();
scene.add(group);

// Positions arranged in a loose ring so the centre stays clear for the title.
const COUNT = window.innerWidth < 700 ? 11 : 18;
for (let i = 0; i < COUNT; i++) {
  const geo = geometries[i % geometries.length];
  const color = palette[i % palette.length];
  const solid = i % 3 !== 0;

  const mat = solid
    ? new THREE.MeshStandardMaterial({
        color, metalness: 0.55, roughness: 0.25, emissive: color, emissiveIntensity: 0.12, flatShading: true,
      })
    : new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.75 });

  const mesh = new THREE.Mesh(geo, mat);

  // Glowing wireframe shell on solid shapes for the neon look
  if (solid) {
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 })
    );
    mesh.add(edges);
  }

  const angle = (i / COUNT) * Math.PI * 2 + Math.random() * 0.4;
  const radius = 7 + Math.random() * 6;
  mesh.position.set(Math.cos(angle) * radius * 1.35, Math.sin(angle) * radius * 0.7, -Math.random() * 14 + 2);
  const s = 0.5 + Math.random() * 0.8;
  mesh.scale.setScalar(s);
  mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);

  mesh.userData = {
    base: mesh.position.clone(),
    baseScale: s,
    spin: new THREE.Vector3((Math.random() - 0.5) * 0.01, (Math.random() - 0.5) * 0.012, 0),
    floatSpeed: 0.4 + Math.random() * 0.6,
    floatAmp: 0.4 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2,
    hover: 0,
  };
  shapes.push(mesh);
  group.add(mesh);
}

// ---------- Starfield particles ----------
const starGeo = new THREE.BufferGeometry();
const STARS = 1400;
const pos = new Float32Array(STARS * 3);
const col = new Float32Array(STARS * 3);
const c1 = new THREE.Color(0xf59e0b), c2 = new THREE.Color(0x5cc95f), tmp = new THREE.Color();
for (let i = 0; i < STARS; i++) {
  pos[i * 3] = (Math.random() - 0.5) * 90;
  pos[i * 3 + 1] = (Math.random() - 0.5) * 60;
  pos[i * 3 + 2] = (Math.random() - 0.5) * 60 - 10;
  tmp.copy(c1).lerp(c2, Math.random());
  col.set([tmp.r, tmp.g, tmp.b], i * 3);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
  size: 0.09, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false,
}));
scene.add(stars);

// ---------- Neon grid floor ----------
const grid = new THREE.GridHelper(120, 60, 0xd9433f, 0x3fa34d);
grid.position.y = -9;
grid.material.transparent = true;
grid.material.opacity = 0.18;
scene.add(grid);

// ---------- Interaction ----------
const mouse = new THREE.Vector2(0, 0);
const target = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();
let hovered = null;

hero.addEventListener('pointermove', e => {
  const r = hero.getBoundingClientRect();
  mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
});
hero.addEventListener('pointerleave', () => mouse.set(0, 0));

// Click a shape to make it "pop"
hero.addEventListener('click', () => {
  if (hovered) hovered.userData.hover = 2.2;
});

function resize() {
  const w = hero.clientWidth, h = hero.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// Pause rendering when the hero is off screen
let visible = true;
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  if (!visible) return;
  const t = clock.getElapsedTime();
  const speed = reduceMotion ? 0.15 : 1;

  // Smooth camera parallax toward mouse
  target.lerp(mouse, 0.05);
  camera.position.x = target.x * 3;
  camera.position.y = target.y * 2;
  camera.lookAt(0, 0, 0);

  // Hover detection
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObjects(shapes, false)[0];
  hovered = hit ? hit.object : null;
  hero.style.cursor = hovered ? 'pointer' : '';

  for (const m of shapes) {
    const d = m.userData;
    const isHover = m === hovered;
    d.hover += ((isHover ? 1 : 0) - d.hover) * 0.08;

    m.rotation.x += d.spin.x * speed * (1 + d.hover * 6);
    m.rotation.y += d.spin.y * speed * (1 + d.hover * 6);
    m.position.y = d.base.y + Math.sin(t * d.floatSpeed * speed + d.phase) * d.floatAmp;
    m.position.x = d.base.x + Math.cos(t * d.floatSpeed * 0.6 * speed + d.phase) * d.floatAmp * 0.6;
    m.scale.setScalar(d.baseScale * (1 + d.hover * 0.35));
    if (m.material.emissive) m.material.emissiveIntensity = 0.12 + d.hover * 0.9;
  }

  group.rotation.y = Math.sin(t * 0.1) * 0.15;
  stars.rotation.y = t * 0.01 * speed;
  grid.position.z = ((t * 2 * speed) % 2);

  redLight.position.x = Math.sin(t * 0.5) * 12;
  greenLight.position.x = Math.cos(t * 0.4) * 12;

  renderer.render(scene, camera);
}
animate();
})();
