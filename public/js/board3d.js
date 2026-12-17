// La isla del tablero: relieve por zonas, camino serpenteante, casillas, río, puentes y volcán.
import * as THREE from 'three';
import { createSea } from './isle-fx.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addScenery } from './scenery.js';

export const rnd = (a, b) => a + Math.random() * (b - a);
const smooth = (k) => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };

export const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });

export function part(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function canvasTexture(w, h, draw, repeatX = 0, repeatY = repeatX) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeatX) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  return t;
}

export function textSprite(draw, size, scale) {
  let texture;
  texture = canvasTexture(size, size, (x) => draw(x, size, () => { if (texture) texture.needsUpdate = true; }));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  s.scale.set(scale, scale, 1);
  return s;
}

export const emoji = (char, scale) => textSprite((x, s) => {
  x.font = `${s * 0.8}px serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(char, s / 2, s / 2 + 4);
}, 128, scale);

function speckle(x, w, h, colors, n, r0, r1) {
  for (let i = 0; i < n; i++) {
    x.fillStyle = colors[i % colors.length];
    x.beginPath();
    x.arc(rnd(0, w), rnd(0, h), rnd(r0, r1), 0, 7);
    x.fill();
  }
}

function makeTextures() {
  return {
    sky: canvasTexture(4, 256, (x) => {
      const g = x.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#1f6fe5');
      g.addColorStop(0.6, '#8ee0ff');
      g.addColorStop(1, '#fff0c4');
      x.fillStyle = g;
      x.fillRect(0, 0, 4, 256);
    }),
    water: canvasTexture(512, 512, (x) => {
      x.fillStyle = '#17a0d8';
      x.fillRect(0, 0, 512, 512);
      speckle(x, 512, 512, ['#1fb1e6', '#0f8cc8', '#35c2ee'], 420, 10, 30);
      x.strokeStyle = '#ffffff66';
      x.lineWidth = 4;
      for (let i = 0; i < 70; i++) {
        x.beginPath();
        x.arc(rnd(30, 480), rnd(30, 480), rnd(10, 28), 3.6, 5.8);
        x.stroke();
      }
    }, 14),
    grain: canvasTexture(512, 512, (x) => {
      x.fillStyle = '#fff';
      x.fillRect(0, 0, 512, 512);
      speckle(x, 512, 512, ['#e9e9e9', '#d8d8d8', '#ffffff'], 2600, 1, 5);
    }, 22),
    wood: canvasTexture(64, 128, (x) => {
      for (let y = 0; y < 128; y += 21) {
        x.fillStyle = ['#c0884c', '#a06a32', '#b47c42'][(y / 21) % 3];
        x.fillRect(0, y, 64, 19);
        x.fillStyle = '#4a2c12';
        x.fillRect(0, y + 19, 64, 2);
        x.fillRect(6, y + 8, 4, 4);
        x.fillRect(54, y + 8, 4, 4);
      }
    }, 1),
    sand: canvasTexture(128, 128, (x) => {
      x.fillStyle = '#f7e2a4';
      x.fillRect(0, 0, 128, 128);
      speckle(x, 128, 128, ['#e6c979', '#fff1c4', '#d9b862'], 320, 1, 4);
    }, 1),
    lava: canvasTexture(128, 256, (x) => {
      x.fillStyle = '#ff4a0a';
      x.fillRect(0, 0, 128, 256);
      speckle(x, 128, 256, ['#ffb300', '#ff7a00', '#c81e00', '#ffe14d'], 160, 4, 16);
    }, 1, 3)
  };
}

/* ---------- Recorrido ---------- */
const ROUTE = [
  [-34, 40], [-18, 43], [0, 38], [18, 43], [33, 37], [36, 29], [28, 24], [12, 27], [-4, 22], [-20, 27], [-33, 23],
  [-37, 14], [-28, 9], [-12, 13], [4, 7], [20, 12], [34, 8], [37, -2], [28, -8], [13, -3], [-2, -9], [-17, -3],
  [-32, -7], [-37, -18], [-29, -27], [-17, -20], [-6, -17], [7, -22], [20, -16], [32, -20], [31, -31], [19, -32], [6, -31]
];
const RIVER = [[-11, -34], [-9, -24], [-12, -13], [-7, -4], [-11, 8], [-6, 17], [-11, 31], [-7, 43], [-9, 60]];
export const VOLCANO = { x: -7, z: -44, r: 17, h: 27 };

export const ZONES = [
  { to: 20, name: '🏖️ Playa Chiringuito', ground: '#f6dd94', tile: '#ffca3a' },
  { to: 40, name: '🌴 Selva del Mono', ground: '#3fae45', tile: '#52d65a' },
  { to: 62, name: '🌻 Pueblo Verbena', ground: '#83d047', tile: '#38c8ff' },
  { to: 82, name: '🗿 Ruinas Malditas', ground: '#c2a878', tile: '#c08bff' },
  { to: 100, name: '🌋 Volcán Resacón', ground: '#6b4a45', tile: '#ff7a45' }
];
export const zoneOf = (n) => ZONES.find((z) => n <= z.to) ?? ZONES.at(-1);

function buildRoute(total) {
  const curve = new THREE.CatmullRomCurve3(ROUTE.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const heightOf = (u) => 1.1 + 9.5 * Math.pow(u, 1.25);
  const samples = curve.getSpacedPoints(420).map((p, i) => ({ x: p.x, z: p.z, y: heightOf(i / 420), u: i / 420 }));
  const path = curve.getSpacedPoints(total).map((p, i) => new THREE.Vector3(p.x, heightOf(i / total) + 0.4, p.z));
  return { curve, samples, path };
}

function riverDistance(x, z) {
  let best = 1e9;
  for (let i = 1; i < RIVER.length; i++) {
    const [ax, az] = RIVER[i - 1];
    const [bx, bz] = RIVER[i];
    const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    best = Math.min(best, Math.hypot(x - ax - (bx - ax) * k, z - az - (bz - az) * k));
  }
  return best;
}

const coast = (x, z) => {
  const a = Math.atan2(z, x);
  const wobble = 1 + Math.sin(a * 5) * 0.035 + Math.sin(a * 11 + 1) * 0.02;
  return ((x / 48) ** 4 + ((z + 2) / 56) ** 4) ** 0.25 / wobble;
};

/** Altura del terreno: llano junto al camino, colinas fuera, cauce para el río y playa en la orilla. */
function makeGround(samples) {
  const probe = (x, z) => {
    let near = 1e9;
    let at = samples[0];
    let sum = 0;
    let weight = 0;
    for (let i = 0; i < samples.length; i += 2) {
      const s = samples[i];
      const d2 = (s.x - x) ** 2 + (s.z - z) ** 2;
      if (d2 < near) { near = d2; at = s; }
      const w = 1 / (d2 + 4) ** 3;
      sum += s.y * w;
      weight += w;
    }
    return { d: Math.sqrt(near), u: at.u, near: at.y, mean: sum / weight };
  };
  const height = (x, z, info = probe(x, z), carve = true) => {
    const hills = (Math.sin(x * 0.27) * Math.cos(z * 0.23) + Math.sin((x + z) * 0.13)) * 0.9 + 0.5;
    let y = THREE.MathUtils.lerp(info.near - 0.12, info.mean + hills, smooth((info.d - 2.4) / 3.4));
    const river = riverDistance(x, z);
    if (carve && river < 3.4) y -= 1.7 * (1 - smooth((river - 1.6) / 1.8));
    return THREE.MathUtils.lerp(y, -2.4, smooth((coast(x, z) - 0.86) / 0.2));
  };
  return { probe, height };
}

function terrain(ground, tex) {
  const geo = new THREE.PlaneGeometry(116, 132, 190, 216);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  const c = new THREE.Color();
  const sand = new THREE.Color('#f8e3a3');
  const rock = new THREE.Color('#9b7658');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i) - 2;
    pos.setZ(i, z);
    const info = ground.probe(x, z);
    const y = ground.height(x, z, info);
    pos.setY(i, y);
    c.set(zoneOf(Math.round(info.u * 100)).ground);
    c.offsetHSL(0, 0, Math.sin(x * 0.9) * Math.sin(z * 0.8) * 0.025);
    const slope = Math.abs(ground.height(x + 0.9, z) - y) + Math.abs(ground.height(x, z + 0.9) - y);
    if (slope > 0.75 && info.d > 2.6) c.lerp(rock, smooth((slope - 0.75) / 0.8));
    if (coast(x, z) > 0.83 || riverDistance(x, z) < 2.6) c.lerp(sand, 0.9);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: tex.grain, roughness: 0.92 }));
  m.receiveShadow = true;
  return m;
}

/** Cinta plana que sigue una lista de puntos (camino, río, lava). */
export function ribbon(points, width, material, vScale = 0.2) {
  const pos = [];
  const uv = [];
  const idx = [];
  let run = 0;
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const side = new THREE.Vector3(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(width / 2);
    if (i) run += p.distanceTo(points[i - 1]);
    pos.push(p.x + side.x, p.y, p.z + side.z, p.x - side.x, p.y, p.z - side.z);
    uv.push(0, run * vScale, 1, run * vScale);
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  material.side = THREE.DoubleSide;
  const m = new THREE.Mesh(geo, material);
  m.receiveShadow = true;
  return m;
}

const TYPE_LOOK = {
  atajo: ['#12c46b', '🚀'], resbalon: ['#ff4d3d', '🍌'], evento: ['#8b5cff', '❓'], norma: ['#ff3d8b', '📜'],
  duelo: ['#e8262f', '⚔️'], todos: ['#ff8a00', '👊'], coop: ['#00b3a1', '🏁'], gracia: ['#ffd60a', '😜']
};

function pads(scene, party, path) {
  const rim = mat(0xffffff, { roughness: 0.35 });
  const gold = mat(0xffc400, { metalness: 0.5, roughness: 0.3 });
  const rimGeo = new THREE.CylinderGeometry(1.42, 1.55, 0.4, 36);
  const topGeo = new THREE.CylinderGeometry(1.2, 1.24, 0.18, 36, 1, true);
  const faceGeo = new THREE.CircleGeometry(1.2, 36).rotateX(-Math.PI / 2);
  const floats = [];
  return {
    floats,
    list: path.map((p, n) => {
      const t = party.board[n - 1];
      const end = n === 0 || n === party.total;
      const [color, look] = TYPE_LOOK[t?.mode] ?? [n === 0 ? '#ffffff' : n === party.total ? '#ffb300' : zoneOf(n).tile, ''];
      const icon = n === 0 ? '🏁' : n === party.total ? '🏆' : t.icon || look;
      const face = canvasTexture(256, 256, (x) => {
        const g = x.createRadialGradient(95, 80, 10, 128, 128, 160);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, color);
        g.addColorStop(1, color);
        x.fillStyle = g;
        x.fillRect(0, 0, 256, 256);
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        if (icon) { x.font = '112px serif'; x.fillText(icon, 128, 108); }
        x.font = `900 ${icon ? 54 : 110}px system-ui`;
        x.lineWidth = 12;
        x.strokeStyle = '#241640';
        x.fillStyle = '#fff';
        x.strokeText(n, 128, icon ? 204 : 134);
        x.fillText(n, 128, icon ? 204 : 134);
      });
      const pad = new THREE.Group();
      pad.position.set(p.x, p.y - 0.22, p.z);
      part(pad, rimGeo, end ? gold : rim);
      part(pad, topGeo, mat(color), 0, 0.24, 0);
      part(pad, faceGeo, mat(0xffffff, { map: face, roughness: 0.4 }), 0, 0.335, 0).castShadow = false;
      pad.scale.setScalar(end ? 1.5 : 1);
      scene.add(pad);
      if (['evento', 'duelo', 'todos', 'coop'].includes(t?.mode) || n === party.total) {
        const s = emoji(icon, n === party.total ? 4.5 : 1.8);
        s.position.set(p.x, p.y + 2, p.z);
        floats.push({ s, y: p.y + (n === party.total ? 6.5 : 2.6), off: n });
        scene.add(s);
      }
      return pad;
    })
  };
}

function water(scene, tex, ground, samples) {
  const sea = part(scene, new THREE.PlaneGeometry(520, 520, 110, 110), mat(0xffffff, { map: tex.water, roughness: 0.22, metalness: 0.12 }), 0, -0.75, 0);
  sea.rotation.x = -Math.PI / 2;
  sea.castShadow = false;
  sea.visible = false; // lo sustituye el mar con espuma de isle-fx

  const curve = new THREE.CatmullRomCurve3(RIVER.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  let level = 99;
  const flow = tex.water.clone();
  flow.repeat.set(1, 1);
  const line = curve.getSpacedPoints(90).map((p) => {
    level = Math.min(level, ground.height(p.x, p.z, undefined, false) - 0.75);
    return new THREE.Vector3(p.x, Math.max(-0.7, level), p.z);
  });
  scene.add(ribbon(line, 4.4, mat(0xcdf2ff, { map: flow, emissive: 0x0d4f78, roughness: 0.15 }), 0.14));

  // Puentes donde el camino cruza el río
  const deck = mat(0xffffff, { map: tex.wood });
  const post = mat(0x7a4a22);
  let last = -10;
  samples.forEach((s, i) => {
    if (riverDistance(s.x, s.z) > 3.4 || i % 2) return;
    const next = samples[Math.min(samples.length - 1, i + 2)];
    const prev = samples[Math.max(0, i - 2)];
    const bridge = new THREE.Group();
    bridge.position.set(s.x, s.y - 0.12, s.z);
    bridge.rotation.y = Math.atan2(next.x - prev.x, next.z - prev.z);
    part(bridge, new THREE.BoxGeometry(3.5, 0.2, 1.35), deck);
    for (const side of [-1.75, 1.75]) {
      part(bridge, new THREE.CylinderGeometry(0.13, 0.15, 1.3, 8), post, side, 0.55, 0);
      part(bridge, new THREE.BoxGeometry(0.14, 0.14, 1.4), post, side, 1.05, 0);
    }
    if (i - last > 3) for (const side of [-1.5, 1.5]) part(bridge, new THREE.CylinderGeometry(0.2, 0.2, 3, 8), post, side, -1.5, 0);
    last = i;
    scene.add(bridge);
  });
  return { sea, flow };
}

function volcano(scene, tex, ground) {
  const { x, z, r, h } = VOLCANO;
  const base = 4;
  const profile = [[r, 0], [r * 0.72, h * 0.24], [r * 0.5, h * 0.52], [r * 0.33, h * 0.82], [r * 0.25, h], [r * 0.19, h * 0.9], [0, h * 0.86]];
  const geo = new THREE.LatheGeometry(profile.map(([a, b]) => new THREE.Vector2(a, b)), 40);
  const pos = geo.attributes.position;
  const colors = [];
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const a = Math.atan2(pz, px);
    const k = 1 + (Math.sin(a * 9 + py * 0.3) * 0.07 + Math.sin(a * 17) * 0.035) * (py < h * 0.95 ? 1 : 0.3);
    pos.setXYZ(i, px * k, py, pz * k);
    c.set(py > h * 0.8 ? '#3d2830' : py > h * 0.4 ? '#69433a' : '#86604a');
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const cone = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: tex.grain, roughness: 0.95, side: THREE.DoubleSide, flatShading: true }));
  cone.position.set(x, base, z);
  cone.castShadow = cone.receiveShadow = true;
  scene.add(cone);

  const glow = mat(0xffffff, { map: tex.lava, emissive: 0xff4400, emissiveMap: tex.lava, emissiveIntensity: 0.9 });
  const pool = part(scene, new THREE.CircleGeometry(r * 0.21, 32), glow, x, base + h * 0.92, z);
  pool.rotation.x = -Math.PI / 2;
  for (const angle of [0.9, 2.1, 1.55]) {
    const line = [];
    for (let i = profile.indexOf(profile[4]); i >= 0; i--) {
      const [a, b] = profile[i];
      const wob = angle + Math.sin(i * 2 + angle) * 0.1;
      line.push(new THREE.Vector3(x + Math.cos(wob) * a * 1.09, base + b + 0.15, z + Math.sin(wob) * a * 1.09));
    }
    scene.add(ribbon(new THREE.CatmullRomCurve3(line).getPoints(30), angle === 1.55 ? 1 : 1.7, glow.clone(), 0.12));
  }
  const light = new THREE.PointLight(0xff5a1f, 260, 45);
  light.position.set(x, base + h + 2, z);
  scene.add(light);
  const puff = new THREE.IcosahedronGeometry(1.5, 2);
  const smoke = Array.from({ length: 12 }, (_, i) => ({ m: part(scene, puff, mat(0xd9d4de, { transparent: true, roughness: 1 })), off: i / 12 }));
  smoke.forEach((s) => { s.m.castShadow = false; });
  const top = new THREE.Vector3(x, base + h, z);
  return {
    top,
    tick: (t) => {
      tex.lava.offset.y = t * 0.12;
      light.intensity = 230 + Math.sin(t * 5) * 70;
      for (const s of smoke) {
        const k = (t * 0.09 + s.off) % 1;
        s.m.position.set(top.x + Math.sin(k * 5 + s.off * 9) * k * 4 + k * 5, top.y + k * 15, top.z + Math.cos(k * 4) * k * 3);
        s.m.scale.setScalar(0.6 + k * 2.4);
        s.m.material.opacity = 0.85 * (1 - k);
      }
    }
  };
}

/** Funde todo lo que no se mueve en pocas mallas para que vaya fluido. */
function bake(scene) {
  scene.updateMatrixWorld(true);
  const groups = new Map();
  const visit = (o) => {
    if (o.userData.keep) return;
    o.children.slice().forEach(visit);
    const m = o.material;
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(m) || m.transparent || m.vertexColors || !o.geometry.attributes.uv) return;
    const key = [m.color.getHex(), m.emissive?.getHex(), m.emissiveIntensity, m.map?.uuid, m.roughness, m.metalness, m.side, m.flatShading, m.alphaTest, o.castShadow].join();
    if (!groups.has(key)) groups.set(key, { material: m, cast: o.castShadow, list: [] });
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    g.clearGroups();
    g.applyMatrix4(o.matrixWorld);
    groups.get(key).list.push(g);
    o.removeFromParent();
  };
  scene.children.slice().forEach(visit);
  for (const { material, cast, list } of groups.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(list), material);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    scene.add(mesh);
    list.forEach((g) => g.dispose());
  }
}

export function buildScene(party) {
  const scene = new THREE.Scene();
  const tex = makeTextures();
  scene.background = tex.sky;
  scene.fog = new THREE.Fog(0xffd9c2, 170, 380);
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x8a6a4a, 1.15));
  const sun = new THREE.DirectionalLight(0xffdca8, 2.9);
  sun.position.set(52, 52, 26);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -65, right: 65, top: 65, bottom: -65, far: 200 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const { samples, path } = buildRoute(party.total);
  const ground = makeGround(samples);
  scene.add(terrain(ground, tex));
  // Sendero de arena que une las casillas
  scene.add(ribbon(samples.map((s) => new THREE.Vector3(s.x, s.y + 0.02, s.z)), 2.1, mat(0xffffff, { map: tex.sand }), 0.4));
  const tiles = pads(scene, party, path);
  const wet = water(scene, tex, ground, samples);
  const fire = volcano(scene, tex, ground);
  const river = riverDistance;
  const alive = addScenery(scene, { tex, ground, path, samples, river, coast });
  wet.sea.userData.keep = true;
  const ocean = createSea((x, z) => ground.height(x, z, undefined, false));
  scene.add(ocean.mesh);
  bake(scene);
  // Aro luminoso bajo el personaje al que sigue la cámara
  const halo = part(scene, new THREE.TorusGeometry(1.7, 0.16, 10, 40), mat(0xfff29a, { emissive: 0xffd000, emissiveIntensity: 1.4 }));
  halo.rotation.x = Math.PI / 2;
  halo.castShadow = false;

  // Partículas: lava, cocos, piratas, marea, fuegos artificiales y chispas al caer en una casilla
  const bits = Array.from({ length: 220 }, () => {
    const m = part(scene, new THREE.IcosahedronGeometry(0.34, 0), mat(0xffffff, { transparent: true }));
    m.castShadow = false;
    m.visible = false;
    return { m, v: new THREE.Vector3(), life: 0 };
  });
  let shake = 0;
  let prev = 0;
  let spare = 0;
  const spread = () => (Math.random() - 0.5) * 2;
  const throwBit = (b, x, y, z, vx, vy, vz, color, glow, life) => {
    b.m.position.set(x, y, z);
    b.v.set(vx, vy, vz);
    b.m.material.color.set(color);
    b.m.material.emissive.set(glow);
    b.life = life;
    b.m.visible = true;
  };
  const fx = (kind, at) => {
    if (kind === 'burst') {
      for (let i = 0; i < 16; i++) {
        const hue = new THREE.Color().setHSL(Math.random(), 1, 0.6);
        throwBit(bits[spare++ % bits.length], at.x, at.y + 0.5, at.z, spread() * 4, 3 + Math.random() * 5, spread() * 4, hue, hue, 0.9);
      }
      return;
    }
    shake = kind === 'fiesta' ? 0 : 1;
    const top = fire.top;
    bits.forEach((b, i) => {
      const life = 2.5 + Math.random() * 2;
      if (kind === 'volcan') throwBit(b, top.x, top.y, top.z, spread() * 12, 10 + Math.random() * 16, spread() * 12 + 6, i % 3 ? 0xff5a1f : 0xffc400, 0xff3300, life);
      else if (kind === 'fiesta') {
        const hue = new THREE.Color().setHSL(Math.random(), 1, 0.6);
        throwBit(b, spread() * 20, 24 + spread() * 4, spread() * 16, spread() * 10, spread() * 10, spread() * 10, hue, hue, life);
      } else throwBit(b, spread() * 42, 30 + Math.random() * 18, spread() * 46, spread(), -8, spread(), { cocos: 0x7a4a22, pirata: 0x222222, marea: 0x6fd6ff }[kind], 0x000000, life);
    });
  };

  const tickFx = (t, focus) => {
    const dt = Math.max(0, Math.min(0.05, t - prev));
    prev = t;
    for (const b of bits) {
      if (b.life <= 0) continue;
      b.life -= dt;
      b.v.y -= 9 * dt;
      b.m.position.addScaledVector(b.v, dt);
      b.m.rotation.x += dt * 4;
      b.m.material.opacity = Math.max(0, Math.min(1, b.life));
      if (b.life <= 0) b.m.visible = false;
    }
    const pos = wet.sea.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 0.22 + t * 1.5) * 0.2 + Math.cos(pos.getY(i) * 0.27 + t * 1.1) * 0.18);
    pos.needsUpdate = true;
    ocean.tick(t);
    wet.flow.offset.y = -t * 0.35;
    for (const f of tiles.floats) f.s.position.y = f.y + Math.sin(t * 2.5 + f.off) * 0.3;
    halo.visible = Boolean(focus);
    if (focus) {
      halo.position.copy(focus);
      halo.position.y += 0.1;
      halo.scale.setScalar(1 + Math.sin(t * 7) * 0.08);
    }
    fire.tick(t);
    alive(t);
    shake *= 0.975;
    scene.position.set(Math.sin(t * 47) * shake * 0.8, Math.cos(t * 53) * shake * 0.6, 0);
  };
  return { scene, path, fx, tickFx };
}
