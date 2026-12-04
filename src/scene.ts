import * as THREE from 'three';
import type { SpotId } from './content';
import { coverUV } from './view';

// Units are meters. The desk top is at y = 0.76, centered on the origin; the wall is behind at z ≈ -0.95.
const TOP = 0.76;

export type View = { target: THREE.Vector3; dir: THREE.Vector3; radius: number };
export type Spot = { id: SpotId; group: THREE.Group; anchor: THREE.Vector3; view: View };

export const OVERVIEW: View = { target: new THREE.Vector3(0, 1.1, -0.3), dir: new THREE.Vector3(0, 0.3, 1).normalize(), radius: 1.3 };

export type Images = { booking: string; games: string[]; now: string; portrait: string };

const C = {
  black: 0x0b0b0b,
  surface: 0x151515,
  wall: 0x121010,
  desk: 0x2a1d18,
  metal: 0x1c1c1c,
  red: 0xe53935,
  red700: 0x8a1f1d,
  red900: 0x2e1312,
};

const std = (color: number, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const glow = (color: number) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

function mesh<T extends THREE.BufferGeometry>(geo: T, mat: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w: number, h: number, d: number, mat: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) =>
  mesh(new THREE.BoxGeometry(w, h, d), mat, parent, x, y, z);

export function buildScene(scene: THREE.Scene, images: Images, opts: { reducedMotion: boolean; lowPower: boolean }) {
  const loader = new THREE.TextureLoader();
  /** Image texture cropped to cover a plane of the given aspect. */
  const cover = (url: string, planeAspect: number) =>
    loader.load(url, (t) => {
      const img = t.image as { width: number; height: number };
      const { repeat, offset } = coverUV(img.width / img.height, planeAspect);
      t.repeat.set(...repeat);
      t.offset.set(...offset);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      t.needsUpdate = true;
    });
  const screen = (url: string, aspect: number) => new THREE.MeshBasicMaterial({ map: cover(url, aspect), toneMapped: false });

  scene.background = new THREE.Color(0x090909);
  scene.fog = new THREE.Fog(0x090909, 4, 9);

  // Room.
  const floor = mesh(new THREE.PlaneGeometry(14, 14), std(0x0d0d0d, 0.95), scene);
  floor.rotation.x = -Math.PI / 2;
  mesh(new THREE.PlaneGeometry(14, 6), std(C.wall, 0.95), scene, 0, 3, -0.95);
  box(2.8, 0.012, 0.012, glow(C.red), scene, 0, 2.15, -0.94); // red neon strip on the wall

  // Desk.
  box(2.4, 0.05, 1.0, std(C.desk, 0.55), scene, 0, TOP - 0.025, 0);
  for (const [x, z] of [[-1.14, -0.44], [1.14, -0.44], [-1.14, 0.44], [1.14, 0.44]]) box(0.05, TOP - 0.05, 0.05, std(C.metal, 0.4, 0.6), scene, x, (TOP - 0.05) / 2, z);

  // Keyboard with an instanced grid of keys (Esc in red), mouse and mug: decoration only.
  box(0.46, 0.018, 0.15, std(C.surface, 0.6), scene, 0, TOP + 0.009, 0.14);
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.024, 0.01, 0.024), std(0xffffff, 0.5), 15 * 4);
  const m4 = new THREE.Matrix4();
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 15; c++) {
      const i = r * 15 + c;
      keys.setMatrixAt(i, m4.makeTranslation(-0.196 + c * 0.028, TOP + 0.023, 0.1 + r * 0.028));
      keys.setColorAt(i, new THREE.Color(i === 0 ? C.red : 0x2a2a2a));
    }
  keys.castShadow = true;
  scene.add(keys);
  box(0.3, 0.003, 0.24, std(C.red900, 0.9), scene, 0.42, TOP + 0.0015, 0.14);
  mesh(new THREE.SphereGeometry(1, 16, 12), std(C.surface, 0.4), scene, 0.42, TOP + 0.012, 0.14).scale.set(0.034, 0.016, 0.055);
  const mug = new THREE.Group();
  mug.position.set(-0.26, TOP, 0.3);
  scene.add(mug);
  mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.1, 24), std(C.red, 0.5), mug, 0, 0.05, 0);
  mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 16), std(C.red, 0.5), mug, 0.045, 0.05, 0).rotation.y = Math.PI / 2;

  // Desk lamp: warm spotlight casting the shadows.
  const lamp = new THREE.Group();
  lamp.position.set(1.06, TOP, -0.42);
  scene.add(lamp);
  const lampMat = std(C.metal, 0.35, 0.7);
  mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.02, 24), lampMat, lamp, 0, 0.01, 0);
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 8), lampMat, lamp, -0.06, 0.22, 0.04).rotation.z = 0.28;
  const head = mesh(new THREE.ConeGeometry(0.07, 0.12, 24, 1, true), std(C.red700, 0.4, 0.3), lamp, -0.15, 0.45, 0.06);
  head.rotation.z = 0.9;
  (head.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  mesh(new THREE.SphereGeometry(0.025, 12, 8), glow(0xfff1dc), lamp, -0.17, 0.43, 0.06);
  const spot = new THREE.SpotLight(0xffd7b0, 9, 4, 0.95, 0.7, 1.4);
  spot.position.set(0.89, TOP + 0.43, -0.36);
  spot.target.position.set(-0.1, TOP, 0.05);
  spot.castShadow = true;
  spot.shadow.mapSize.setScalar(opts.lowPower ? 512 : 1024);
  spot.shadow.bias = -0.0005;
  scene.add(spot, spot.target);

  scene.add(new THREE.HemisphereLight(0x5a4545, 0x080808, 1.6));
  const fill = new THREE.DirectionalLight(0xffffff, 0.5);
  fill.position.set(-1, 2, 3);
  scene.add(fill);
  const redGlow = new THREE.PointLight(C.red, 2.2, 3, 1.5); // the neon strip bleeding on the wall
  redGlow.position.set(0, 1.9, -0.75);
  scene.add(redGlow);

  const spots: Spot[] = [];
  const addSpot = (id: SpotId, group: THREE.Group, anchor: [number, number, number], view: { target: [number, number, number]; dir: [number, number, number]; radius: number }) => {
    group.traverse((o) => (o.userData.spot = id));
    scene.add(group);
    spots.push({
      id,
      group,
      anchor: new THREE.Vector3(...anchor),
      view: { target: new THREE.Vector3(...view.target), dir: new THREE.Vector3(...view.dir).normalize(), radius: view.radius },
    });
  };

  // About: framed portrait.
  const frame = new THREE.Group();
  frame.position.set(-0.52, TOP, 0.16);
  frame.rotation.y = 0.4;
  box(0.18, 0.23, 0.016, std(C.black, 0.4), frame, 0, 0.115, 0).rotation.x = -0.12;
  const photo = mesh(new THREE.PlaneGeometry(0.15, 0.2), screen(images.portrait, 0.15 / 0.2), frame, 0, 0.116, 0.0095);
  photo.rotation.x = -0.12;
  addSpot('about', frame, [-0.52, TOP + 0.3, 0.16], { target: [-0.52, TOP + 0.12, 0.16], dir: [0.45, 0.25, 1], radius: 0.19 });

  // Games: mini arcade cabinet whose screen cycles through the games.
  const arcade = new THREE.Group();
  arcade.position.set(-0.86, TOP, -0.2);
  arcade.rotation.y = 0.32;
  box(0.32, 0.56, 0.28, std(C.red700, 0.6), arcade, 0, 0.28, 0);
  box(0.28, 0.24, 0.01, std(C.black, 0.4), arcade, 0, 0.4, 0.141);
  const arcadeScreen = mesh(new THREE.PlaneGeometry(0.25, 0.19), screen(images.games[0], 0.25 / 0.19), arcade, 0, 0.4, 0.147);
  const gameTextures = images.games.map((url) => cover(url, 0.25 / 0.19));
  box(0.32, 0.07, 0.07, glow(C.red), arcade, 0, 0.6, 0.11);
  const deck = box(0.32, 0.03, 0.13, std(C.black, 0.5), arcade, 0, 0.22, 0.19);
  deck.rotation.x = 0.35;
  mesh(new THREE.SphereGeometry(0.017, 12, 8), std(C.red, 0.3), arcade, -0.07, 0.27, 0.2);
  mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.04, 6), std(C.metal), arcade, -0.07, 0.25, 0.2);
  for (const x of [0.04, 0.09]) mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12), std(C.red, 0.3), arcade, x, 0.243, 0.2).rotation.x = 0.35;
  addSpot('games', arcade, [-0.86, TOP + 0.72, -0.2], { target: [-0.86, TOP + 0.38, -0.2], dir: [0.3, 0.12, 1], radius: 0.42 });

  // Booking Platform: the monitor.
  const monitor = new THREE.Group();
  monitor.position.set(0, TOP, -0.3);
  box(0.26, 0.015, 0.18, std(C.metal, 0.4, 0.6), monitor, 0, 0.0075, 0);
  box(0.04, 0.3, 0.03, std(C.metal, 0.4, 0.6), monitor, 0, 0.16, -0.04);
  box(0.9, 0.54, 0.03, std(C.black, 0.4), monitor, 0, 0.42, 0);
  mesh(new THREE.PlaneGeometry(0.86, 0.5), screen(images.booking, 0.86 / 0.5), monitor, 0, 0.42, 0.0155);
  addSpot('booking', monitor, [0, TOP + 0.75, -0.3], { target: [0, TOP + 0.42, -0.3], dir: [0, 0.05, 1], radius: 0.5 });

  // Sismos 3D: desk globe, in the colors of the real project.
  const globe = new THREE.Group();
  globe.position.set(0.7, TOP, -0.04);
  const brass = std(0x8a6a3a, 0.35, 0.8);
  mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.02, 24), brass, globe, 0, 0.01, 0);
  mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 8), brass, globe, 0, 0.06, 0);
  const earth = new THREE.Group();
  earth.position.y = 0.25;
  earth.rotation.z = 0.41; // axial tilt
  globe.add(earth);
  const ocean = std(0x0a1628, 0.45);
  ocean.emissive.set(0x0d2140); // reads as the dark-blue globe of Sismos 3D even away from the lamp
  const ball = mesh(new THREE.SphereGeometry(0.13, 48, 32), ocean, earth);
  const lines: number[] = [];
  const p = (lat: number, lon: number): [number, number, number] => [0.1315 * Math.cos(lat) * Math.sin(lon), 0.1315 * Math.sin(lat), 0.1315 * Math.cos(lat) * Math.cos(lon)];
  for (let lat = -60; lat <= 60; lat += 30) for (let i = 0; i < 48; i++) lines.push(...p((lat * Math.PI) / 180, (i / 48) * 2 * Math.PI), ...p((lat * Math.PI) / 180, ((i + 1) / 48) * 2 * Math.PI));
  for (let lon = 0; lon < 360; lon += 30) for (let i = 0; i < 24; i++) lines.push(...p(-Math.PI / 2 + (i / 24) * Math.PI, (lon * Math.PI) / 180), ...p(-Math.PI / 2 + ((i + 1) / 24) * Math.PI, (lon * Math.PI) / 180));
  ball.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)), new THREE.LineBasicMaterial({ color: 0x4a7bb5, transparent: true, opacity: 0.9 })));
  for (const [lat, lon, color] of [[0.6, 2.4, 0xff5a3c], [-0.5, -1.2, 0xffc23c], [0.2, 0.4, 0x3ce0c8], [0.9, -2.0, 0xff5a3c], [-0.2, 1.4, 0xb8ff3c]] as const) {
    mesh(new THREE.SphereGeometry(0.008, 8, 6), glow(color), ball, ...p(lat, lon));
  }
  const ring = mesh(new THREE.TorusGeometry(0.15, 0.005, 8, 48, Math.PI), brass, earth);
  ring.rotation.z = -Math.PI / 2;
  addSpot('sismos', globe, [0.7, TOP + 0.47, -0.04], { target: [0.7, TOP + 0.22, -0.04], dir: [-0.3, 0.15, 1], radius: 0.26 });

  // Now: Coralium poster on the wall, with a red "NOW" tag.
  const poster = new THREE.Group();
  poster.position.set(-0.62, 1.72, -0.94);
  box(0.66, 0.4, 0.02, std(C.black, 0.4), poster, 0, 0, 0);
  mesh(new THREE.PlaneGeometry(0.62, 0.36), screen(images.now, 0.62 / 0.36), poster, 0, 0, 0.011);
  box(0.13, 0.05, 0.01, glow(C.red), poster, 0.26, 0.2, 0.02);
  addSpot('now', poster, [-0.62, 1.99, -0.92], { target: [-0.62, 1.72, -0.94], dir: [0.1, -0.05, 1], radius: 0.36 });

  // Contact: a red envelope.
  const envelope = new THREE.Group();
  envelope.position.set(0.62, TOP, 0.26);
  envelope.rotation.y = -0.35;
  box(0.24, 0.008, 0.15, std(C.red, 0.6), envelope, 0, 0.004, 0);
  const flap = mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.12, 0, -0.075, 0.12, 0, -0.075, 0, 0, 0.02], 3)), std(C.red700, 0.6), envelope, 0, 0.0085, 0);
  flap.geometry.computeVertexNormals();
  flap.castShadow = false; // lying 0.5 mm above the envelope it would shadow-acne itself
  (flap.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  addSpot('contact', envelope, [0.62, TOP + 0.1, 0.26], { target: [0.62, TOP, 0.26], dir: [-0.2, 1.1, 0.8], radius: 0.24 });

  let shown = 0;
  return {
    spots,
    update(t: number) {
      if (opts.reducedMotion) return;
      earth.rotation.y = t * 0.3;
      const i = Math.floor(t / 3) % gameTextures.length; // a new game on the arcade every 3 s
      if (i !== shown) ((arcadeScreen.material as THREE.MeshBasicMaterial).map = gameTextures[(shown = i)]);
    },
  };
}
