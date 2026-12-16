// Dados 3D con física real (cannon-es). Se simula antes de dibujar y se colocan los puntos
// para que la cara que queda arriba sea la que ha decidido el servidor.
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const SKINS = { normal: ['#ffffff', '#1b1230'], gold: ['#ffc621', '#5a3200'], silver: ['#c3d0df', '#16233a'], bronze: ['#c8773b', '#2e1200'], wood: ['#dcb27a', '#4a2a0c'] };
const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
// Normales de las caras en el orden de materiales de BoxGeometry.
const NORMALS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((n) => new THREE.Vector3(...n));
const cache = {};

function face(type, n) {
  return (cache[type + n] ||= (() => {
    const [bg, fg] = SKINS[type];
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = bg;
    x.fillRect(0, 0, 128, 128);
    x.fillStyle = fg;
    for (const [px, py] of PIPS[n]) {
      x.beginPath();
      x.arc(32 + px * 32, 32 + py * 32, n === 1 ? 17 : 12, 0, Math.PI * 2);
      x.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, roughness: type === 'normal' || type === 'wood' ? 0.4 : 0.22, metalness: type === 'normal' || type === 'wood' ? 0 : 0.55 });
  })());
}

export function createDiceScene() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 100);
  camera.position.set(0, 13, 8);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445066, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-4, 12, 5);
  sun.castShadow = true;
  sun.shadow.camera.left = sun.shadow.camera.bottom = -10;
  sun.shadow.camera.right = sun.shadow.camera.top = 10;
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.35 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const geometry = new RoundedBoxGeometry(1.5, 1.5, 1.5, 5, 0.22);

  let meshes = [];
  let frames = null;
  let started = 0;
  let resolve = null;
  let shaking = 0;

  const clear = () => {
    meshes.forEach((m) => scene.remove(m));
    meshes = [];
    frames = null;
  };

  function simulate(dice, power) {
    const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -30, 0) });
    const mat = new CANNON.Material();
    world.addContactMaterial(new CANNON.ContactMaterial(mat, mat, { restitution: 0.38, friction: 0.32 }));
    const wall = (pos, rot) => {
      const b = new CANNON.Body({ mass: 0, material: mat, shape: new CANNON.Plane() });
      b.position.set(...pos);
      b.quaternion.setFromEuler(...rot);
      world.addBody(b);
    };
    wall([0, 0, 0], [-Math.PI / 2, 0, 0]);
    wall([-7, 0, 0], [0, Math.PI / 2, 0]);
    wall([7, 0, 0], [0, -Math.PI / 2, 0]);
    wall([0, 0, -4], [0, 0, 0]);
    wall([0, 0, 4.5], [0, Math.PI, 0]);
    const r = () => Math.random() - 0.5;
    const bodies = dice.map((_, i) => {
      const b = new CANNON.Body({ mass: 1, material: mat, shape: new CANNON.Box(new CANNON.Vec3(0.75, 0.75, 0.75)) });
      b.position.set(-4.5 + i * 2.1, 5 + i * 0.6, 3 + r());
      b.quaternion.setFromEuler(r() * 6, r() * 6, r() * 6);
      b.velocity.set(3 + 6 * power + r() * 2, 1 + 3 * power, -(4 + 6 * power) + r() * 2);
      b.angularVelocity.set(r() * 30, r() * 30, r() * 30);
      world.addBody(b);
      return b;
    });
    const out = [];
    for (let step = 0; step < 600; step++) {
      world.step(1 / 60);
      out.push(bodies.map((b) => [b.position.clone(), b.quaternion.clone(), b.velocity.length()]));
      if (step > 60 && bodies.every((b) => b.velocity.length() < 0.08 && b.angularVelocity.length() < 0.08)) break;
    }
    return out;
  }

  return {
    scene,
    camera,
    get active() { return meshes.length > 0; },
    clear,
    /** Los dados tiemblan mientras el jugador agita el móvil. */
    shake(power, types = ['normal']) {
      if (frames) return;
      if (meshes.length !== types.length) {
        clear();
        meshes = types.map((t, i) => {
          const m = new THREE.Mesh(geometry, [1, 2, 3, 4, 5, 6].map((n) => face(t, n)));
          m.castShadow = true;
          m.userData.home = new THREE.Vector3((i - (types.length - 1) / 2) * 2, 3, 1);
          m.position.copy(m.userData.home);
          scene.add(m);
          return m;
        });
      }
      shaking = 0.3 + power;
    },
    roll(dice, power, onBounce) {
      clear();
      frames = simulate(dice, power);
      const last = frames.at(-1);
      meshes = dice.map((die, i) => {
        const q = new THREE.Quaternion().copy(last[i][1]);
        const up = NORMALS.map((n, k) => [n.clone().applyQuaternion(q).y, k]).sort((a, b) => b[0] - a[0])[0][1];
        const rest = [1, 2, 3, 4, 5, 6].filter((n) => n !== die.value);
        const materials = NORMALS.map((_, k) => face(die.type, k === up ? die.value : rest.pop()));
        const m = new THREE.Mesh(geometry, materials);
        m.castShadow = true;
        scene.add(m);
        return m;
      });
      started = performance.now();
      this.onBounce = onBounce;
      this.lastFrame = 0;
      return new Promise((r) => { resolve = r; });
    },
    update(now) {
      if (!frames) {
        meshes.forEach((m, i) => {
          if (shaking <= 0.01) return;
          m.position.copy(m.userData.home).add(new THREE.Vector3(Math.sin(now / 37 + i), Math.cos(now / 29 + i * 2), Math.sin(now / 43)).multiplyScalar(shaking * 0.5));
          m.rotation.x += shaking * 0.25;
          m.rotation.y += shaking * 0.19;
        });
        shaking *= 0.94;
        return;
      }
      const f = Math.max(0, Math.min(frames.length - 1, Math.floor((now - started) / (1000 / 60))));
      meshes.forEach((m, i) => {
        m.position.copy(frames[f][i][0]);
        m.quaternion.copy(frames[f][i][1]);
      });
      for (let k = this.lastFrame + 1; k <= f; k++) {
        if (frames[k].some((d, i) => frames[k - 1][i][2] - d[2] > 2.2)) this.onBounce?.();
      }
      this.lastFrame = f;
      if (f === frames.length - 1 && resolve) {
        const done = resolve;
        resolve = null;
        setTimeout(done, 900);
      }
    }
  };
}
