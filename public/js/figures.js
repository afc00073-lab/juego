// Personajes del tablero: cabezones que andan, saltan y lucen su avatar y su nombre.
import * as THREE from 'three';
import { mat, part, textSprite } from './board3d.js';
import { gradientFor, initials } from './shared.js';

const SHIRTS = [0xff4d5e, 0x2e9bff, 0x35c759, 0xffc400, 0xb45cff, 0xff7ac0, 0x17c3b2, 0xff8a1f];
const SKINS = [0xffd6b0, 0xf2bd8e, 0xc98a5e, 0x8d5a3b];
const HAIR = [0x2b1a10, 0xd9a441, 0x8a3b12, 0x1a1a2e];

function hat(head, style, color) {
  const c = mat(color);
  const hair = mat(HAIR[style % 4], { roughness: 0.9 });
  part(head, new THREE.SphereGeometry(0.66, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), hair, 0, 0.02, -0.03).rotation.x = -0.22;
  const kind = style % 6;
  if (kind === 0) { // gorra
    part(head, new THREE.SphereGeometry(0.69, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.34), c, 0, 0.06, 0);
    part(head, new THREE.CylinderGeometry(0.34, 0.34, 0.07, 20), c, 0, 0.4, 0.58).rotation.x = 0.15;
  } else if (kind === 1) { // fiesta
    part(head, new THREE.ConeGeometry(0.34, 0.9, 18), c, 0, 1.02, 0);
    part(head, new THREE.SphereGeometry(0.13, 10, 8), mat(0xffffff), 0, 1.5, 0);
  } else if (kind === 2) { // corona
    const gold = mat(0xffc400, { metalness: 0.6, roughness: 0.3 });
    part(head, new THREE.CylinderGeometry(0.38, 0.36, 0.24, 16, 1, true), gold, 0, 0.72, 0).material.side = THREE.DoubleSide;
    for (let i = 0; i < 5; i++) part(head, new THREE.ConeGeometry(0.1, 0.24, 8), gold, Math.cos(i * 1.26) * 0.36, 0.95, Math.sin(i * 1.26) * 0.36);
  } else if (kind === 3) { // lazo
    for (const s of [-1, 1]) part(head, new THREE.ConeGeometry(0.2, 0.42, 10), c, s * 0.2, 0.74, 0).rotation.z = s * Math.PI / 2;
    part(head, new THREE.SphereGeometry(0.1, 10, 8), c, 0, 0.74, 0);
  } else if (kind === 4) { // coletas
    for (const s of [-1, 1]) part(head, new THREE.SphereGeometry(0.26, 14, 10), hair, s * 0.68, 0.2, -0.1);
  } else { // cresta
    for (let i = 0; i < 4; i++) part(head, new THREE.ConeGeometry(0.14, 0.45, 8), c, 0, 0.78 - Math.abs(i - 1.3) * 0.08, 0.3 - i * 0.22);
  }
}

function badge(p, color) {
  const s = textSprite((x, size, update) => {
    const css = gradientFor(p.name).match(/#[0-9a-f]{3,8}/i)?.[0] || '#7c5cff';
    const circle = (fill) => {
      x.save();
      x.beginPath();
      x.arc(size / 2, 82, 70, 0, Math.PI * 2);
      x.clip();
      fill();
      x.restore();
      x.lineWidth = 11;
      x.strokeStyle = `#${color.toString(16).padStart(6, '0')}`;
      x.beginPath();
      x.arc(size / 2, 82, 70, 0, Math.PI * 2);
      x.stroke();
    };
    circle(() => {
      x.fillStyle = css;
      x.fillRect(0, 0, size, size);
      x.fillStyle = '#fff';
      x.font = '800 62px system-ui';
      x.textAlign = 'center';
      x.fillText(initials(p.name), size / 2, 104);
    });
    x.font = '900 46px system-ui';
    x.textAlign = 'center';
    x.lineWidth = 11;
    x.strokeStyle = '#241640';
    x.fillStyle = '#fff';
    x.strokeText(p.name, size / 2, 210);
    x.fillText(p.name, size / 2, 210);
    if (p.avatar) {
      const img = new Image();
      img.onload = () => { circle(() => x.drawImage(img, size / 2 - 70, 12, 140, 140)); update(); };
      img.src = p.avatar;
    }
  }, 256, 2.1);
  s.material.depthTest = false;
  s.renderOrder = 10;
  return s;
}

export function makeFigure(p, i) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const color = SHIRTS[i % SHIRTS.length];
  const shirt = mat(color, { roughness: 0.55 });
  const skin = mat(SKINS[i % SKINS.length], { roughness: 0.6 });
  const pants = mat(0x2b2f5c);
  const black = mat(0x1b1020, { roughness: 0.2 });

  const limb = (x, y, material, tip, length) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    part(pivot, new THREE.CapsuleGeometry(0.14, length, 4, 10), material, 0, -length / 2 - 0.06, 0);
    part(pivot, new THREE.SphereGeometry(0.19, 12, 10), tip, 0, -length - 0.14, tip === black ? 0.08 : 0);
    body.add(pivot);
    return pivot;
  };
  const legs = [limb(-0.22, 0.72, pants, black, 0.4), limb(0.22, 0.72, pants, black, 0.4)];
  part(body, new THREE.CylinderGeometry(0.36, 0.5, 0.85, 18), shirt, 0, 1.12, 0);
  part(body, new THREE.SphereGeometry(0.36, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), shirt, 0, 1.53, 0);
  const arms = [limb(-0.52, 1.5, shirt, skin, 0.45), limb(0.52, 1.5, shirt, skin, 0.45)];

  const head = new THREE.Group();
  head.position.y = 2.25;
  part(head, new THREE.SphereGeometry(0.62, 28, 20), skin);
  for (const s of [-1, 1]) {
    part(head, new THREE.SphereGeometry(0.115, 14, 10), mat(0xffffff), s * 0.21, 0.04, 0.54).scale.set(1, 1.2, 0.6);
    part(head, new THREE.SphereGeometry(0.066, 12, 8), black, s * 0.2, 0.035, 0.61);
    part(head, new THREE.SphereGeometry(0.1, 10, 8), mat(0xff8f8f, { transparent: true, opacity: 0.6 }), s * 0.36, -0.15, 0.47).scale.z = 0.35;
    part(head, new THREE.SphereGeometry(0.12, 10, 8), skin, s * 0.62, -0.02, 0);
  }
  const mouth = part(head, new THREE.TorusGeometry(0.15, 0.035, 8, 16, Math.PI), mat(0x7a2234), 0, -0.19, 0.57);
  mouth.rotation.z = Math.PI;
  hat(head, i, color);
  body.add(head);

  const tag = badge(p, color);
  tag.position.y = 4.35;
  root.add(tag);
  const arrow = part(root, new THREE.ConeGeometry(0.42, 0.75, 4), mat(0xffd000, { emissive: 0xaa7700 }), 0, 5.8, 0);
  arrow.rotation.x = Math.PI;
  arrow.visible = false;
  body.scale.setScalar(1.05);
  root.scale.setScalar(1.22);

  root.userData = {
    body,
    facing: 0,
    /** k: avance del salto (0..1) o null si está quieto. */
    animate(t, k, active) {
      const walking = k !== null;
      const swing = walking ? Math.sin(k * Math.PI * 2) * 0.9 : 0;
      legs[0].rotation.x = swing;
      legs[1].rotation.x = -swing;
      const cheer = !walking && active ? Math.sin(t * 6) * 0.3 + 2.4 : 0;
      arms[0].rotation.set(walking ? -swing : 0, 0, -0.18 - cheer);
      arms[1].rotation.set(walking ? swing : 0, 0, 0.18 + cheer);
      head.rotation.z = Math.sin(t * 1.7 + i) * 0.06;
      body.position.y = walking ? 0 : active ? Math.abs(Math.sin(t * 5)) * 0.45 : Math.sin(t * 2.4 + i) * 0.04;
      body.rotation.y += (this.facing - body.rotation.y) * 0.2;
      arrow.visible = active && !walking;
      arrow.position.y = 5.8 + Math.sin(t * 4) * 0.25;
      arrow.rotation.y = t * 3;
    }
  };
  return root;
}
