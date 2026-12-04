import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import WebGL from 'three/addons/capabilities/WebGL.js';
import { about, booking, CLASSIC_URL, contact, EMAIL, games, links, now, sismos, spots as spotLabels, ui, type Lang, type Project, type SpotId } from './content';
import { buildScene, OVERVIEW, type View } from './scene';
import { easeInOutCubic, fitDistance } from './view';

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector(sel) as T;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowPower = matchMedia('(pointer: coarse)').matches;

let lang: Lang = localStorage.getItem('lang') === 'es' ? 'es' : 'en';
let focused: SpotId | null = null;
let hovered: SpotId | null = null;

// ---------- Static UI (top bar, hint, loader) ----------
$<HTMLAnchorElement>('#classic').href = CLASSIC_URL;
function renderUI() {
  document.documentElement.lang = lang;
  $('#classic-label').textContent = ui.classic[lang];
  $('#hint').textContent = ui.hint[lang];
  $('#loader-text').textContent = ui.loading[lang];
  $('#labels').setAttribute('aria-label', ui.objects[lang]);
  const toggle = $<HTMLButtonElement>('#lang');
  toggle.textContent = lang === 'en' ? 'ES' : 'EN';
  toggle.setAttribute('aria-label', lang === 'en' ? 'Ver en español' : 'View in English');
  $('#close').textContent = `← ${ui.close[lang]}`;
  for (const b of document.querySelectorAll<HTMLButtonElement>('#labels button')) b.textContent = spotLabels[b.dataset.spot as SpotId][lang];
}
$('#lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'es' : 'en';
  localStorage.setItem('lang', lang);
  renderUI();
  measureLabels();
  if (focused) renderPanel(focused);
});

// ---------- Panel content (all text comes from content.ts, none from users) ----------
const projectHTML = (p: Project, heading = 'h3') => `
  <article class="project">
    <img src="${p.image}" alt="${p.alt[lang]}" loading="lazy" />
    <p class="kicker">${p.category[lang]}</p>
    <${heading}>${p.title}</${heading}>
    <p class="meta">${p.meta[lang]}</p>
    <p>${p.description[lang]}</p>
    <a class="btn" href="${p.link}" target="_blank" rel="noopener noreferrer">${p.linkLabel[lang]} ↗</a>
  </article>`;

const single = (p: Project) => `<div id="panel-title" tabindex="-1"></div>${projectHTML(p, 'h2')}`;
const panels: Record<SpotId, () => string> = {
  about: () => `
    <img class="portrait" src="${about.portrait}" alt="${about.name}" />
    <h2 id="panel-title" tabindex="-1">${about.name}</h2>
    <p class="lead">${about.headline[lang]}</p>
    <p>${about.bio[lang]}</p>
    <ul class="chips">${about.stack.map((s) => `<li>${s}</li>`).join('')}</ul>`,
  games: () => `<h2 id="panel-title" tabindex="-1">${spotLabels.games[lang]}</h2>${games.map((g) => projectHTML(g)).join('')}`,
  now: () => single(now),
  booking: () => single(booking),
  sismos: () => single(sismos),
  contact: () => `
    <h2 id="panel-title" tabindex="-1">${contact.title[lang]}</h2>
    <p class="lead">${contact.body[lang]}</p>
    <a class="email" href="mailto:${EMAIL}">${EMAIL}</a>
    <ul class="socials">${links.map((l) => `<li><a href="${l.href}" target="_blank" rel="noopener noreferrer">${l.label} ↗</a></li>`).join('')}</ul>`,
};

const panel = $('#panel');
function renderPanel(id: SpotId) {
  $('#panel-body').innerHTML = panels[id]();
  panel.setAttribute('aria-label', spotLabels[id][lang]);
}

if (!WebGL.isWebGL2Available()) {
  renderUI();
  $('#loader').hidden = true;
  $('#app').innerHTML = `<p class="fallback">${ui.noWebgl[lang]} <a href="${CLASSIC_URL}">${CLASSIC_URL}</a></p>`;
  throw new Error('WebGL2 not available');
}

// ---------- Three.js ----------
const container = $('#app');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;
renderer.domElement.setAttribute('aria-hidden', 'true'); // the label buttons are the accessible way in
container.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 30);
const { spots, update } = buildScene(
  scene,
  { booking: booking.image, games: games.map((g) => g.image), now: now.image, portrait: about.portrait },
  { reducedMotion, lowPower },
);
THREE.DefaultLoadingManager.onLoad = () => $('#loader').classList.add('done');

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.rotateSpeed = 0.5;
controls.minAzimuthAngle = -0.55;
controls.maxAzimuthAngle = 0.55;
controls.minPolarAngle = 0.95;
controls.maxPolarAngle = 1.45;

// Part of the viewport covered by the panel: the camera frames the object in what's left.
function covered() {
  if (panel.hidden) return { x: 0, y: 0 };
  const r = panel.getBoundingClientRect();
  return innerWidth <= 720 ? { x: 0, y: innerHeight - r.top } : { x: innerWidth - r.left, y: 0 };
}

// In portrait the whole desk would be tiny: frame it tighter (edges are a drag away).
const overview = (): View => ({ ...OVERVIEW, radius: container.clientWidth < container.clientHeight ? 0.95 : OVERVIEW.radius });

function placement(view: View) {
  const { x, y } = covered();
  const w = container.clientWidth;
  const h = container.clientHeight;
  // setViewOffset shifts the image so the object sits in the middle of the uncovered area.
  if (x || y) camera.setViewOffset(w, h, x / 2, y / 2, w, h);
  else camera.clearViewOffset();
  const dist = fitDistance(view.radius, camera.fov, h, w - x, h - y);
  return { pos: view.target.clone().addScaledVector(view.dir, dist), target: view.target.clone(), dist };
}

type Pose = { pos: THREE.Vector3; target: THREE.Vector3 };
let tween: { from: Pose; to: Pose; t0: number; done: () => void } | null = null;
function moveTo(view: View, done: () => void) {
  const to = placement(view);
  controls.enabled = false;
  if (reducedMotion) {
    camera.position.copy(to.pos);
    controls.target.copy(to.target);
    return done();
  }
  tween = { from: { pos: camera.position.clone(), target: controls.target.clone() }, to, t0: performance.now(), done };
}

function enterOverview() {
  const { dist } = placement(overview());
  controls.minDistance = dist * 0.75;
  controls.maxDistance = dist * 1.15;
  controls.enabled = true;
}

// ---------- Labels: one <button> per object, projected onto the screen every frame ----------
const labels = $('#labels');
const labelButtons = spots.map((s) => {
  const b = document.createElement('button');
  b.dataset.spot = s.id;
  b.addEventListener('click', () => open(s.id));
  b.addEventListener('pointerenter', () => (hovered = s.id));
  b.addEventListener('pointerleave', () => (hovered = null));
  labels.append(b);
  return b;
});
renderUI();
// Label widths, read once per text change (not every frame) to keep labels inside the screen.
let labelWidths: number[] = [];
function measureLabels() {
  labelWidths = labelButtons.map((b) => b.offsetWidth);
}
measureLabels();
document.fonts.ready.then(measureLabels); // Inter changes the widths once it loads

const hideHint = () => $('#hint').classList.add('gone');
controls.addEventListener('start', hideHint);

function open(id: SpotId) {
  focused = id;
  renderPanel(id);
  panel.hidden = false;
  panel.scrollTop = 0;
  document.body.classList.add('focused');
  hideHint();
  moveTo(spots.find((s) => s.id === id)!.view, () => {});
  $('#panel-title').focus({ preventScroll: true });
}

function close() {
  if (!focused) return;
  const id = focused;
  focused = null;
  panel.hidden = true;
  document.body.classList.remove('focused');
  moveTo(overview(), enterOverview);
  $<HTMLButtonElement>(`#labels button[data-spot="${id}"]`).focus({ preventScroll: true });
}
$('#close').addEventListener('click', close);
addEventListener('keydown', (e) => e.key === 'Escape' && close());

// ---------- Picking on the canvas ----------
const raycaster = new THREE.Raycaster();
// The default Line threshold is 1 world unit (about the whole desk), so the globe's grid lines caught every click.
raycaster.params.Line = { threshold: 0.002 };
const ndc = new THREE.Vector2();
const groups = spots.map((s) => s.group);
function spotAt(e: PointerEvent): SpotId | null {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  return (raycaster.intersectObjects(groups, true)[0]?.object.userData.spot as SpotId | undefined) ?? null;
}
let down: { x: number; y: number } | null = null;
renderer.domElement.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
renderer.domElement.addEventListener('pointerup', (e) => {
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) {
    const id = spotAt(e);
    if (id) open(id);
    else close();
  }
  down = null;
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || down) return;
  hovered = focused ? null : spotAt(e);
  renderer.domElement.style.cursor = hovered ? 'pointer' : 'grab';
});

// ---------- Resize & loop ----------
function resize() {
  const w = container.clientWidth;
  const h = container.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  // Re-frame for the new size (phone rotation, panel switching between side and bottom sheet).
  const to = placement(focused ? spots.find((s) => s.id === focused)!.view : overview());
  tween = null;
  camera.position.copy(to.pos);
  controls.target.copy(to.target);
  if (!focused) enterOverview();
}
new ResizeObserver(resize).observe(container);
resize();

const projected = new THREE.Vector3();
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  update(clock.getElapsedTime());

  if (tween) {
    const k = Math.min((performance.now() - tween.t0) / 1000, 1);
    const e = easeInOutCubic(k);
    camera.position.lerpVectors(tween.from.pos, tween.to.pos, e);
    controls.target.lerpVectors(tween.from.target, tween.to.target, e);
    camera.lookAt(controls.target);
    if (k === 1) {
      const { done } = tween;
      tween = null;
      done();
    }
  } else if (controls.enabled) controls.update();
  else camera.lookAt(controls.target);

  spots.forEach((s, i) => {
    const scale = s.id === hovered && !focused ? 1.05 : 1;
    s.group.scale.setScalar(THREE.MathUtils.lerp(s.group.scale.x, scale, 0.2));
    projected.copy(s.anchor).project(camera);
    const b = labelButtons[i];
    const w = container.clientWidth;
    const half = labelWidths[i] / 2 + 8;
    const x = THREE.MathUtils.clamp(((projected.x + 1) / 2) * w, half, w - half);
    b.style.transform = `translate(${x}px, ${((1 - projected.y) / 2) * container.clientHeight}px) translate(-50%, -100%)`;
    b.classList.toggle('hot', s.id === hovered);
  });

  renderer.render(scene, camera);
});
