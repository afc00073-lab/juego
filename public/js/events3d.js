// Animaciones de los sucesos sobre el mapa: cada uno llega de su sitio y golpea a sus víctimas.
import * as THREE from 'three';
import { mat, part, canvasTexture, VOLCANO } from './board3d.js';

const tween = (ms, fn) => new Promise((done) => {
  const start = performance.now();
  const step = (now) => {
    const k = Math.max(0, Math.min(1, (now - start) / ms));
    fn(k);
    if (k < 1) requestAnimationFrame(step);
    else done();
  };
  requestAnimationFrame(step);
});

const ball = (r, color, glow = 0) => new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color, glow ? { emissive: glow } : undefined));

async function fly(scene, obj, from, to, height, ms) {
  scene.add(obj);
  await tween(ms, (k) => {
    obj.position.lerpVectors(from, to, k);
    obj.position.y += Math.sin(k * Math.PI) * height;
    obj.rotation.x += 0.2;
  });
  scene.remove(obj);
}

function ship() {
  const g = new THREE.Group();
  part(g, new THREE.BoxGeometry(7, 1.8, 2.8), mat(0x6b3f22), 0, 0.9, 0);
  part(g, new THREE.CylinderGeometry(0.18, 0.18, 6, 8), mat(0x3d2414), 0, 4.6, 0);
  part(g, new THREE.BoxGeometry(0.2, 3.4, 3.8), mat(0x22202a), 0, 5, 0);
  const flag = canvasTexture(128, 128, (x) => { x.font = '100px serif'; x.textAlign = 'center'; x.fillText('☠️', 64, 100); });
  const skull = new THREE.Sprite(new THREE.SpriteMaterial({ map: flag }));
  skull.position.set(0, 8.4, 0);
  skull.scale.setScalar(2.4);
  g.add(skull);
  return g;
}

function eagle() {
  const g = new THREE.Group();
  part(g, new THREE.SphereGeometry(1, 16, 12), mat(0x6b4226), 0, 0, 0).scale.set(1, 0.8, 1.6);
  part(g, new THREE.SphereGeometry(0.65, 16, 12), mat(0xf5f0e6), 0, 0.5, 1.6);
  part(g, new THREE.ConeGeometry(0.28, 0.9, 8), mat(0xffb400), 0, 0.4, 2.4).rotation.x = Math.PI / 2;
  g.wings = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    part(pivot, new THREE.BoxGeometry(3.6, 0.18, 1.3), mat(0x4e2f1b), side * 2.2, 0, 0);
    g.add(pivot);
    return pivot;
  });
  return g;
}

/** Devuelve una promesa que acaba cuando el golpe ya se ha visto. */
export async function stageEvent(scene, kind, tokens, sound) {
  const at = tokens.map((t) => t.position.clone());
  if (!at.length) return;
  const squash = async (token) => {
    sound();
    await tween(500, (k) => token.scale.set(1 + Math.sin(k * Math.PI) * 0.5, 1 - Math.sin(k * Math.PI) * 0.5, 1));
  };
  if (kind === 'cocos') {
    await Promise.all(tokens.map(async (token, i) => {
      const top = at[i].clone().add(new THREE.Vector3(0, 20, 0));
      await fly(scene, ball(0.9, 0x7a4a22), top, at[i].clone().add(new THREE.Vector3(0, 2.5, 0)), 0, 900 + i * 200);
      await squash(token);
    }));
  } else if (kind === 'volcan') {
    const mouth = new THREE.Vector3(VOLCANO.x, 4 + VOLCANO.h, VOLCANO.z);
    await Promise.all(tokens.map(async (token, i) => {
      await fly(scene, ball(1.3, 0xff5a1f, 0xff3300), mouth, at[i].clone(), 14, 1500 + i * 180);
      await squash(token);
    }));
  } else if (kind === 'pirata') {
    const boat = ship();
    const side = at[0].clone().setY(0).normalize();
    const moor = at[0].clone().add(side.clone().multiplyScalar(16)).setY(0.3);
    const far = moor.clone().add(side.clone().multiplyScalar(30));
    scene.add(boat);
    await tween(1100, (k) => { boat.position.lerpVectors(far, moor, k); boat.lookAt(at[0].x, 0.3, at[0].z); boat.rotateY(Math.PI / 2); });
    for (let n = 0; n < 3; n++) {
      sound();
      await fly(scene, ball(0.6, 0x222222), moor.clone().add(new THREE.Vector3(0, 2, 0)), at[0].clone().add(new THREE.Vector3(0, 1.5, 0)), 7, 550);
      await squash(tokens[0]);
    }
    scene.remove(boat);
  } else if (kind === 'marea') {
    const wave = new THREE.Group();
    for (let i = -4; i <= 4; i++) {
      part(wave, new THREE.SphereGeometry(1.7, 14, 10), mat(0x2aa7e0), i * 1.6, Math.abs(i) * -0.15, 0);
      part(wave, new THREE.SphereGeometry(0.8, 10, 8), mat(0xffffff), i * 1.6, 1.4 - Math.abs(i) * 0.15, 0.5);
    }
    scene.add(wave);
    const dir = at[0].clone().setY(0).normalize();
    const from = at[0].clone().add(dir.clone().multiplyScalar(18));
    const to = at[0].clone().sub(dir.clone().multiplyScalar(3));
    wave.lookAt(to.clone().sub(from));
    let hit = false;
    await tween(1700, (k) => {
      wave.position.lerpVectors(from, to, k);
      wave.position.y += Math.sin(k * 14) * 0.4;
      wave.scale.setScalar(0.5 + Math.sin(k * Math.PI) * 0.8);
      if (k > 0.75 && !hit) { hit = true; tokens.forEach(squash); }
    });
    scene.remove(wave);
  } else if (kind === 'aguila') {
    const bird = eagle();
    scene.add(bird);
    const over = at[0].clone().add(new THREE.Vector3(0, 6, 0));
    const from = over.clone().add(new THREE.Vector3(-30, 16, -10));
    const away = over.clone().add(new THREE.Vector3(24, 14, 8));
    const flap = () => bird.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(performance.now() / 110) * 0.6; });
    await tween(1400, (k) => { bird.position.lerpVectors(from, over, k); bird.lookAt(over.clone().add(new THREE.Vector3(30, 0, 10))); flap(); });
    sound();
    await tween(900, (k) => { bird.position.y = over.y - Math.sin(k * Math.PI) * 2.5; tokens[0].position.y = at[0].y + k * 3; flap(); });
    await tween(900, (k) => { bird.position.lerpVectors(over, away, k); tokens[0].position.y = at[0].y + 3 * (1 - k); flap(); });
    scene.remove(bird);
  }
  tokens.forEach((t) => t.scale.set(1, 1, 1));
}
