// Decorado y vida de la isla, zona por zona.
import * as THREE from 'three';
import { mat, part, emoji, canvasTexture, rnd, zoneOf, VOLCANO } from './board3d.js';

/** Hoja de palmera: una lámina curvada con la textura de los foliolos. */
function leafAssets() {
  const map = canvasTexture(256, 96, (x) => {
    for (let i = 6; i < 250; i += 7) {
      const len = 46 * Math.sin((i / 256) * Math.PI) + 4;
      x.strokeStyle = i % 2 ? '#2f9e44' : '#63d05a';
      x.lineWidth = 7;
      for (const side of [-1, 1]) {
        x.beginPath();
        x.moveTo(i, 48);
        x.quadraticCurveTo(i + 8, 48 + side * len * 0.6, i + 22, 48 + side * len);
        x.stroke();
      }
    }
    x.fillStyle = '#8bbf4a';
    x.fillRect(0, 45, 250, 5);
  });
  const geo = new THREE.PlaneGeometry(3.6, 1.4, 10, 1);
  geo.translate(1.8, 0, 0);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, Math.sin(pos.getX(i) * 0.75) * 0.9 - pos.getX(i) * 0.22);
  geo.computeVertexNormals();
  return { geo, material: new THREE.MeshStandardMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.7 }) };
}

export function addScenery(scene, { tex, ground, path, river, coast }) {
  const live = [];
  const taken = [];
  const wood = mat(0xffffff, { map: tex.wood });
  const dark = mat(0x6b4423);
  const stone = mat(0xb9b4a6, { flatShading: true, map: tex.grain });

  /** Un hueco libre (lejos del camino, del río y del volcán) dentro de una zona. */
  const spot = (zone, room = 2.4) => {
    for (let i = 0; i < 500; i++) {
      const x = rnd(-46, 46);
      const z = rnd(-52, 50);
      if (coast(x, z) > 0.86 || river(x, z) < 2.6 + room * 0.4 || Math.hypot(x - VOLCANO.x, z - VOLCANO.z) < VOLCANO.r + 1) continue;
      let near = 1e9;
      let n = 0;
      path.forEach((p, k) => {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < near) { near = d; n = k; }
      });
      if (near < 1.9 + room || (zone && zoneOf(n) !== zoneOf(zone))) continue;
      if (taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + room * 0.6)) continue;
      taken.push({ x, z, r: room * 0.6 });
      return new THREE.Vector3(x, ground.height(x, z), z);
    }
    return null;
  };
  const place = (zone, room, build) => {
    const p = spot(zone, room);
    if (!p) return null;
    const g = new THREE.Group();
    g.position.copy(p);
    g.rotation.y = rnd(-0.6, 0.6);
    build(g);
    scene.add(g);
    return g;
  };
  const many = (n, zone, room, build) => { for (let i = 0; i < n; i++) place(zone, room, (g) => build(g, i)); };

  /* ----- Zona 1: playa ----- */
  const canopy = (a, b) => canvasTexture(256, 32, (x) => {
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * 32, 0, 32, 32); }
  });
  many(9, 10, 2, (g, i) => {
    part(g, new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8), dark, 0, 1.3, 0);
    part(g, new THREE.ConeGeometry(1.7, 0.8, 16, 1, true), mat(0xffffff, { map: canopy(['#ff4d6d', '#2ec4ff', '#ff9f1c'][i % 3], '#ffffff'), side: THREE.DoubleSide }), 0, 2.8, 0);
    const towel = part(g, new THREE.BoxGeometry(1.1, 0.08, 2.1), mat([0xffd23f, 0x7ae582, 0xff85a1][i % 3]), 1.5, 0.08, 0.4);
    towel.rotation.y = rnd(-0.5, 0.5);
  });
  many(4, 8, 2.4, (g) => {
    const sand = mat(0xf0d488);
    part(g, new THREE.BoxGeometry(2, 0.8, 2), sand, 0, 0.4, 0);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      part(g, new THREE.CylinderGeometry(0.4, 0.45, 1.5, 10), sand, x, 0.75, z);
      part(g, new THREE.ConeGeometry(0.45, 0.6, 10), sand, x, 1.8, z);
    }
    part(g, new THREE.BoxGeometry(0.6, 0.35, 0.05), mat(0xff4d6d), 0.3, 2.3, 0);
    part(g, new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6), dark, 0, 1.6, 0);
  });
  many(1, 12, 5, (g) => {
    // Chiringuito
    part(g, new THREE.BoxGeometry(4.2, 1.3, 1.6), wood, 0, 0.65, 0);
    for (const x of [-2, 2]) part(g, new THREE.CylinderGeometry(0.14, 0.14, 3.6, 8), dark, x, 1.8, -0.6);
    part(g, new THREE.ConeGeometry(3.6, 1.8, 4), mat(0xd9a441, { map: tex.wood }), 0, 4.3, -0.2).rotation.y = Math.PI / 4;
    ['🍹', '🍺', '🥥', '🍉'].forEach((e, i) => { const s = emoji(e, 0.9); s.position.set(-1.5 + i, 1.75, 0.5); g.add(s); });
  });

  /* ----- Árboles: palmeras (playa y selva) y árboles redondos ----- */
  const leaf = leafAssets();
  const nut = mat(0x5f3a1c);
  const palm = (g, k) => {
    let top = null;
    const lean = rnd(0.06, 0.17);
    for (let i = 0; i < 6; i++) {
      const seg = part(g, new THREE.CylinderGeometry(0.19 - i * 0.013, 0.26 - i * 0.013, 0.7, 8), wood, i * i * lean * 0.16, 0.32 + i * 0.63, 0);
      seg.rotation.z = -i * lean * 0.3;
      top = seg.position;
    }
    const crown = new THREE.Group();
    crown.position.set(top.x, top.y + 0.4, 0);
    for (let i = 0; i < 7; i++) part(crown, leaf.geo, leaf.material).rotation.set(0, (i / 7) * Math.PI * 2, 0.28, 'YXZ');
    for (let i = 0; i < 3; i++) part(crown, new THREE.SphereGeometry(0.24, 10, 8), nut, Math.cos(i * 2.1) * 0.26, -0.15, Math.sin(i * 2.1) * 0.26);
    crown.userData.keep = true;
    g.add(crown);
    g.rotation.y = rnd(0, 7);
    g.scale.setScalar(k);
    const off = rnd(0, 7);
    live.push((t) => { crown.rotation.z = Math.sin(t * 1.3 + off) * 0.08; crown.rotation.x = Math.cos(t * 1.1 + off) * 0.06; });
  };
  many(10, 10, 3, (g) => palm(g, rnd(0.8, 1.1)));
  many(11, 30, 2.8, (g) => palm(g, rnd(0.9, 1.25)));

  /* ----- Zona 2: selva ----- */
  const bush = new THREE.IcosahedronGeometry(1, 2);
  const greens = [0x2c9c3f, 0x45bd4a, 0x1f7f3a, 0x6fd44f].map((c) => mat(c, { flatShading: true }));
  const tree = (g, i, k = 1) => {
    part(g, new THREE.CylinderGeometry(0.22, 0.34, 1.8, 8), dark, 0, 0.9, 0);
    for (const [x, y, z, s] of [[0, 2.4, 0, 1.15], [0.75, 2, 0.2, 0.75], [-0.7, 2.1, -0.2, 0.8], [0.1, 3.2, 0, 0.75]]) part(g, bush, greens[(i + (y > 3 ? 1 : 0)) % 4], x, y, z).scale.setScalar(s);
    g.scale.setScalar(k * rnd(0.75, 1.15));
  };
  many(34, 30, 1.9, (g, i) => tree(g, i));
  many(12, 32, 1, (g, i) => {
    const k = rnd(0.6, 1.3);
    part(g, new THREE.CylinderGeometry(0.22, 0.3, 1, 10), mat(0xfff1d6), 0, 0.5, 0);
    part(g, new THREE.SphereGeometry(0.85, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(i % 2 ? 0xff4d5e : 0xb45cff), 0, 0.95, 0);
    for (let d = 0; d < 5; d++) part(g, new THREE.SphereGeometry(0.13, 8, 6), mat(0xffffff), Math.cos(d * 1.3) * 0.55, 1.55 - (d % 2) * 0.12, Math.sin(d * 1.3) * 0.55);
    g.scale.setScalar(k);
  });
  many(5, 35, 1.4, (g, i) => {
    const s = emoji(['🐒', '🦜', '🐸', '🦥', '🐯'][i], 2.2);
    s.position.y = 1.4;
    g.add(s);
    live.push((t) => { s.position.y = 1.4 + Math.abs(Math.sin(t * 2.2 + i)) * 0.7; });
  });

  /* ----- Zona 3: pueblo ----- */
  many(9, 52, 2.8, (g, i) => {
    const wall = [0xfff3e0, 0xffd6e0, 0xd7f3ff, 0xfff0a8][i % 4];
    part(g, new THREE.BoxGeometry(2.3, 1.7, 2), mat(wall), 0, 0.85, 0);
    const roof = part(g, new THREE.ConeGeometry(2, 1.3, 4), mat([0xe0453a, 0x2f7fe0, 0x1fa87a, 0xa24bd1][i % 4], { flatShading: true }), 0, 2.35, 0);
    roof.rotation.y = Math.PI / 4;
    part(g, new THREE.BoxGeometry(0.55, 0.95, 0.08), dark, 0, 0.48, 1.02);
    for (const x of [-0.75, 0.75]) part(g, new THREE.BoxGeometry(0.45, 0.45, 0.08), mat(0x9fe3ff, { emissive: 0x335566 }), x, 1.05, 1.02);
  });
  many(1, 50, 4, (g) => {
    // Molino
    part(g, new THREE.CylinderGeometry(1.1, 1.7, 5, 12), mat(0xfff6e8), 0, 2.5, 0);
    part(g, new THREE.ConeGeometry(1.4, 1.4, 12), mat(0xe0453a), 0, 5.7, 0);
    const sails = new THREE.Group();
    sails.position.set(0, 4.6, 1.5);
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      part(arm, new THREE.BoxGeometry(0.16, 3, 0.1), dark, 0, 1.6, 0);
      part(arm, new THREE.BoxGeometry(0.85, 2.3, 0.06), mat(0xffffff), 0.45, 1.9, 0);
      arm.rotation.z = (i * Math.PI) / 2;
      sails.add(arm);
    }
    sails.userData.keep = true;
    g.add(sails);
    g.rotation.y = 0;
    live.push((t) => { sails.rotation.z = -t * 0.9; });
  });
  many(14, 55, 1.2, (g, i) => tree(g, i, 0.7));
  many(8, 55, 1, (g, i) => {
    part(g, new THREE.CylinderGeometry(0.07, 0.07, 2.4, 6), dark, 0, 1.2, 0);
    const balloon = part(g, new THREE.SphereGeometry(0.45, 14, 10), mat([0xff4d6d, 0xffd23f, 0x2ec4ff, 0x8ae05c][i % 4], { roughness: 0.3 }), 0, 2.8, 0);
    balloon.userData.keep = true;
    live.push((t) => { balloon.position.x = Math.sin(t * 1.6 + i) * 0.25; });
  });

  /* ----- Zona 4: ruinas ----- */
  many(14, 72, 1.3, (g, i) => {
    const h = 1.2 + (i % 3);
    part(g, new THREE.BoxGeometry(1.2, 0.35, 1.2), stone, 0, 0.18, 0);
    part(g, new THREE.CylinderGeometry(0.4, 0.45, h, 10), stone, 0, 0.35 + h / 2, 0);
    if (i % 3) part(g, new THREE.BoxGeometry(1.05, 0.3, 1.05), stone, 0, 0.5 + h, 0).rotation.y = rnd(0, 0.5);
  });
  many(6, 70, 2, (g) => {
    // Cabeza de piedra
    part(g, new THREE.BoxGeometry(1.6, 2.6, 1.4), stone, 0, 1.3, 0);
    part(g, new THREE.BoxGeometry(1.9, 0.45, 1.6), stone, 0, 2.35, 0.05);
    part(g, new THREE.BoxGeometry(0.4, 1.1, 0.5), stone, 0, 1.45, 0.82);
    for (const x of [-0.45, 0.45]) part(g, new THREE.BoxGeometry(0.4, 0.22, 0.1), mat(0x222222, { emissive: 0x6a1fb0 }), x, 1.95, 0.72);
    part(g, new THREE.BoxGeometry(0.9, 0.18, 0.12), mat(0x4a4038), 0, 0.6, 0.72);
  });
  many(1, 75, 5, (g) => {
    for (let i = 0; i < 4; i++) part(g, new THREE.BoxGeometry(6 - i * 1.3, 0.9, 6 - i * 1.3), stone, 0, 0.45 + i * 0.9, 0);
    part(g, new THREE.BoxGeometry(1.3, 1.3, 1.3), mat(0x8b5cff, { emissive: 0x6a1fb0 }), 0, 4.4, 0);
  });
  many(8, 74, 1, (g, i) => tree(g, i, 0.65));

  /* ----- Zona 5: volcán ----- */
  const rock = new THREE.DodecahedronGeometry(1, 0);
  const black = mat(0x3c2b30, { flatShading: true });
  many(34, 92, 1, (g, i) => {
    part(g, rock, black, 0, 0.4, 0).scale.set(rnd(0.4, 1.2), rnd(0.5, 1.8), rnd(0.4, 1.2));
    if (i % 5 === 0) part(g, new THREE.ConeGeometry(0.3, 0.9, 6), mat(0xff5a1f, { emissive: 0xff4400 }), 0.8, 0.45, 0.4);
  });
  many(6, 90, 1, (g) => {
    for (const [x, y, z, a] of [[0, 1, 0, 0], [0.35, 1.7, 0, -0.8], [-0.3, 1.4, 0, 0.9]]) part(g, new THREE.CylinderGeometry(0.08, 0.18, y * 1.1, 5), dark, x, y * 0.8, z).rotation.z = a;
  });

  /* ----- Antorchas, flores, hierba y rocas por toda la isla ----- */
  const flames = [];
  many(22, 0, 0.7, (g) => {
    part(g, new THREE.CylinderGeometry(0.09, 0.12, 1.5, 6), dark, 0, 0.75, 0);
    flames.push(part(g, new THREE.ConeGeometry(0.26, 0.7, 7), mat(0xff9d00, { emissive: 0xff5500, emissiveIntensity: 1.5 }), 0, 1.8, 0));
  });
  flames.forEach((f) => { f.userData.keep = true; });
  live.push((t) => flames.forEach((f, i) => f.scale.set(1, 0.8 + Math.abs(Math.sin(t * 9 + i)) * 0.55, 1)));

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const scatter = (geo, n, pick, lift) => {
    const inst = new THREE.InstancedMesh(geo, mat(0xffffff, { flatShading: true }), n);
    let k = 0;
    for (let i = 0; i < n * 3 && k < n; i++) {
      const x = rnd(-46, 46);
      const z = rnd(-52, 50);
      if (coast(x, z) > 0.83 || river(x, z) < 2.8 || path.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 4)) continue;
      let zone = 0;
      let near = 1e9;
      path.forEach((p, j) => { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < near) { near = d; zone = j; } });
      const colors = pick(zone);
      if (!colors) continue;
      dummy.position.set(x, ground.height(x, z) + lift, z);
      dummy.rotation.set(rnd(-0.2, 0.2), rnd(0, 7), rnd(-0.2, 0.2));
      dummy.scale.setScalar(rnd(0.6, 1.4));
      dummy.updateMatrix();
      inst.setMatrixAt(k, dummy.matrix);
      inst.setColorAt(k, color.set(colors[k % colors.length]));
      k++;
    }
    inst.count = k;
    inst.receiveShadow = true;
    scene.add(inst);
  };
  scatter(new THREE.ConeGeometry(0.16, 0.6, 3), 1900, (n) => (n > 20 && n <= 62 ? ['#2f9e3f', '#57c24e', '#8ade5a'] : null), 0.2);
  scatter(new THREE.IcosahedronGeometry(0.17, 0), 500, (n) => (n > 20 && n <= 62 ? ['#ff6fa5', '#ffe14d', '#ffffff', '#b07cff'] : null), 0.25);
  scatter(new THREE.DodecahedronGeometry(0.2, 0), 420, (n) => (n <= 20 ? ['#fff1d6', '#ffb4a2', '#ff8a5c'] : n > 62 ? ['#8d8578', '#5f5058', '#a89c88'] : null), 0.05);

  /* ----- Arcos de salida y meta ----- */
  const arch = (n, text, bg) => {
    const p = path[n];
    const g = new THREE.Group();
    g.position.set(p.x, p.y - 0.3, p.z - 2.3);
    for (const x of [-3, 3]) part(g, new THREE.CylinderGeometry(0.24, 0.3, 5, 10), mat(0xffffff), x, 2.5, 0);
    const sign = canvasTexture(512, 128, (x) => {
      x.fillStyle = bg;
      x.fillRect(0, 0, 512, 128);
      x.fillStyle = '#fff';
      x.font = '900 76px system-ui';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(text, 256, 70);
    });
    const face = mat(0xffffff, { map: sign });
    const edge = mat(0x3a2160);
    part(g, new THREE.BoxGeometry(5.9, 1.4, 0.3), [edge, edge, edge, edge, face, face], 0, 5.2, 0);
    scene.add(g);
  };
  arch(0, '¡SALIDA!', '#2bb5ff');
  arch(path.length - 1, '¡META!', '#ff3d8b');

  /* ----- Faro y muelle ----- */
  const house = new THREE.Group();
  house.position.set(41, ground.height(41, 28), 28);
  for (let k = 0; k < 6; k++) part(house, new THREE.CylinderGeometry(1.1 - k * 0.09, 1.2 - k * 0.09, 1.3, 16), mat(k % 2 ? 0xe0245e : 0xffffff), 0, 0.65 + k * 1.3, 0);
  const lamp = part(house, new THREE.SphereGeometry(0.75, 14, 10), mat(0xfff29a, { emissive: 0xffd000, emissiveIntensity: 2 }), 0, 8.3, 0);
  part(house, new THREE.ConeGeometry(0.95, 0.8, 12), mat(0x3a2160), 0, 9.2, 0);
  scene.add(house);
  lamp.userData.keep = true;
  live.push((t) => lamp.scale.setScalar(1 + Math.sin(t * 3) * 0.15));
  for (let i = 0; i < 14; i++) {
    part(scene, new THREE.BoxGeometry(4, 0.22, 0.9), wood, -36, 0.1, 49 + i);
    if (i % 3 === 0) for (const x of [-37.9, -34.1]) part(scene, new THREE.CylinderGeometry(0.22, 0.22, 2.4, 8), dark, x, -0.4, 49 + i);
  }

  /* ----- Cielo y mar ----- */
  const puff = new THREE.IcosahedronGeometry(1, 3);
  const white = mat(0xffffff, { emissive: 0x8899aa, emissiveIntensity: 0.35, roughness: 1 });
  for (let i = 0; i < 9; i++) {
    const cloud = new THREE.Group();
    for (let k = 0; k < 7; k++) {
      const m = part(cloud, puff, white, (k - 3) * 1.3, rnd(-0.3, 0.7), rnd(-0.9, 0.9));
      m.scale.setScalar(rnd(0.9, 2) * (1 - Math.abs(k - 3) * 0.12));
      m.castShadow = false;
    }
    cloud.userData.keep = true;
    scene.add(cloud);
    const rad = rnd(62, 95);
    const h = rnd(18, 36);
    live.push((t) => { const a = t * 0.012 + i * 0.75; cloud.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad); cloud.rotation.y = -a; });
  }
  [['#ff4d6d', '#ffd23f', -38, -8], ['#2ec4ff', '#ffffff', 42, -30]].forEach(([a, b, x, z], i) => {
    const g = new THREE.Group();
    const skin = canvasTexture(256, 32, (c) => { for (let k = 0; k < 10; k++) { c.fillStyle = k % 2 ? a : b; c.fillRect(k * 26, 0, 26, 32); } });
    part(g, new THREE.SphereGeometry(2.6, 24, 18), mat(0xffffff, { map: skin, roughness: 0.4 }), 0, 3.6, 0).scale.y = 1.15;
    part(g, new THREE.BoxGeometry(1.1, 0.8, 1.1), wood, 0, 0, 0);
    for (const k of [-0.45, 0.45]) part(g, new THREE.CylinderGeometry(0.03, 0.03, 1.6, 4), dark, k, 1, 0);
    g.userData.keep = true;
    scene.add(g);
    live.push((t) => g.position.set(x + Math.sin(t * 0.13 + i * 3) * 6, 20 + Math.sin(t * 0.5 + i) * 1.4, z + Math.cos(t * 0.11 + i) * 5));
  });
  for (let i = 0; i < 4; i++) {
    const boat = new THREE.Group();
    part(boat, new THREE.BoxGeometry(4.2, 1, 1.8), wood, 0, 0.45, 0);
    part(boat, new THREE.ConeGeometry(1.05, 1.6, 4), wood, 2.8, 0.45, 0).rotation.z = -Math.PI / 2;
    part(boat, new THREE.CylinderGeometry(0.1, 0.1, 4.8, 6), dark, 0, 3, 0);
    const shape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(2.6, 0.2), new THREE.Vector2(0, 3.8)]);
    part(boat, new THREE.ShapeGeometry(shape), mat([0xffffff, 0xff6f61, 0xffd23f, 0x2b2b2b][i], { side: THREE.DoubleSide }), 0.15, 1.3, 0);
    if (i === 3) { const s = emoji('🏴‍☠️', 1.8); s.position.y = 6; boat.add(s); }
    boat.userData.keep = true;
    scene.add(boat);
    const rad = 66 + i * 9;
    live.push((t) => {
      const a = t * (0.035 - i * 0.006) + i * 1.9;
      boat.position.set(Math.cos(a) * rad, -0.5 + Math.sin(t * 2 + i) * 0.2, Math.sin(a) * rad);
      boat.rotation.set(Math.sin(t * 1.7 + i) * 0.08, -a - Math.PI / 2, 0);
    });
  }
  const skin = mat(0x5f9fd0, { roughness: 0.3 });
  for (let i = 0; i < 5; i++) {
    const d = new THREE.Group();
    part(d, new THREE.SphereGeometry(0.7, 16, 10), skin).scale.set(2.2, 0.85, 0.75);
    part(d, new THREE.ConeGeometry(0.25, 1, 8), skin, 1.8, 0, 0).rotation.z = -Math.PI / 2;
    part(d, new THREE.ConeGeometry(0.32, 0.8, 4), skin, 0, 0.7, 0).rotation.z = 0.5;
    part(d, new THREE.ConeGeometry(0.65, 0.8, 3), skin, -1.7, 0, 0).rotation.set(Math.PI / 2, 0, Math.PI / 2);
    d.userData.keep = true;
    scene.add(d);
    live.push((t) => {
      const k = ((t * 0.3 + i * 0.23) % 1) * 2.6; // salta y luego bucea un rato
      const a = i * 1.3 + 0.4 + k * 0.07;
      d.visible = k < 1;
      d.position.set(Math.cos(a) * 58, -0.8 + Math.sin(k * Math.PI) * 4, Math.sin(a) * 62);
      d.rotation.set(0, -a - Math.PI / 2, Math.cos(k * Math.PI) * 0.9, 'YXZ');
    });
  }
  const flyer = (c, span, deep) => {
    const g = new THREE.Group();
    const wings = [-1, 1].map((s) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -deep, s * span, 0, 0, 0, 0, deep], 3));
      geo.computeVertexNormals();
      return part(g, geo, mat(c, { side: THREE.DoubleSide }));
    });
    g.userData.keep = true;
    scene.add(g);
    return { g, flap: (v) => { wings[0].rotation.z = -v; wings[1].rotation.z = v; } };
  };
  for (let i = 0; i < 9; i++) {
    const bird = flyer(0xffffff, 1.4, 0.32);
    const rad = rnd(20, 46);
    const h = rnd(17, 27);
    live.push((t) => {
      const a = t * 0.18 + i * 0.7;
      bird.g.position.set(Math.cos(a) * rad, h + Math.sin(t + i), Math.sin(a) * rad);
      bird.g.rotation.y = -a;
      bird.flap(Math.sin(t * 7 + i) * 0.55);
    });
  }
  for (let i = 0; i < 24; i++) {
    const bug = flyer([0xff6fa5, 0xffd23f, 0x6ee7ff, 0xb07cff][i % 4], 0.45, 0.3);
    const home = path[3 + ((i * 3) % 58)];
    live.push((t) => {
      bug.g.position.set(home.x + Math.sin(t * 0.7 + i) * 3, home.y + 2 + Math.sin(t * 2.3 + i) * 0.5, home.z + Math.cos(t * 0.9 + i) * 3);
      bug.g.rotation.y = t + i;
      bug.flap(Math.sin(t * 16 + i) * 1.1);
    });
  }
  for (let i = 0; i < 6; i++) {
    const crab = emoji('🦀', 1.3);
    scene.add(crab);
    const x = -26 + i * 11;
    live.push((t) => {
      const cx = x + Math.sin(t * 0.8 + i * 2) * 3;
      crab.position.set(cx, ground.height(x, 47.5) + 0.7, 47.5);
    });
  }

  return (t) => live.forEach((f) => f(t));
}
