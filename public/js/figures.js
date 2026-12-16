// Fichas del tablero: la foto de cada jugador, botando.
import * as THREE from 'three';
import { mat, part, canvasTexture } from './board3d.js';
import { gradientFor, initials } from './shared.js';

const COLORS = ['#ff4d5e', '#2e9bff', '#35c759', '#ffc400', '#b45cff', '#ff7ac0', '#17c3b2', '#ff8a1f'];

function photoSprite(p, color) {
  let texture = null;
  const draw = (x) => {
    const circle = (fill) => {
      x.save();
      x.beginPath();
      x.arc(128, 128, 112, 0, Math.PI * 2);
      x.clip();
      fill();
      x.restore();
      x.lineWidth = 18;
      x.strokeStyle = color;
      x.beginPath();
      x.arc(128, 128, 114, 0, Math.PI * 2);
      x.stroke();
      x.lineWidth = 6;
      x.strokeStyle = '#fff';
      x.beginPath();
      x.arc(128, 128, 103, 0, Math.PI * 2);
      x.stroke();
    };
    circle(() => {
      x.fillStyle = gradientFor(p.name).match(/#[0-9a-f]{3,8}/i)?.[0] || '#7c5cff';
      x.fillRect(0, 0, 256, 256);
      x.fillStyle = '#fff';
      x.font = '800 100px system-ui';
      x.textAlign = 'center';
      x.fillText(initials(p.name), 128, 164);
    });
    x.font = '900 50px system-ui';
    x.textAlign = 'center';
    x.lineWidth = 12;
    x.strokeStyle = '#241640';
    x.fillStyle = '#fff';
    x.strokeText(p.name, 128, 302);
    x.fillText(p.name, 128, 302);
    if (p.avatar) {
      const img = new Image();
      img.onload = () => {
        const side = Math.min(img.width, img.height); // recorte cuadrado, sin deformar
        circle(() => x.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 16, 16, 224, 224));
        if (texture) texture.needsUpdate = true;
      };
      img.src = p.avatar;
    }
  };
  texture = canvasTexture(256, 320, draw);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.center.set(0.5, 0);
  sprite.renderOrder = 10;
  return sprite;
}

export function makeFigure(p, i) {
  const root = new THREE.Group();
  const color = COLORS[i % COLORS.length];
  const base = part(root, new THREE.CylinderGeometry(0.75, 0.85, 0.16, 28), mat(color), 0, 0.1, 0);
  const photo = photoSprite(p, color);
  root.add(photo);
  const arrow = part(root, new THREE.ConeGeometry(0.45, 0.8, 4), mat(0xffd000, { emissive: 0xaa7700 }), 0, 6, 0);
  arrow.rotation.x = Math.PI;
  arrow.visible = false;

  root.userData = {
    /** k: avance del salto entre casillas (0..1) o null si está quieto. */
    animate(t, k, active) {
      const walking = k !== null;
      const beat = Math.abs(Math.sin(t * (active ? 5 : 3) + i * 1.3));
      const height = walking ? 0 : beat * (active ? 1.1 : 0.45);
      // Se aplasta al tocar el suelo y se estira en el aire
      const squash = walking ? Math.sin(k * Math.PI * 2) * 0.1 : beat < 0.3 ? -(0.3 - beat) * 0.6 : 0.04;
      photo.position.y = 0.25 + height;
      photo.scale.set(2.7 * (1 - squash), 3.375 * (1 + squash), 1);
      photo.material.rotation = walking ? Math.sin(k * Math.PI * 2) * 0.22 : 0;
      base.scale.setScalar(1 - height * 0.18);
      arrow.visible = active && !walking;
      arrow.position.y = 5.6 + Math.sin(t * 4) * 0.25;
      arrow.rotation.y = t * 3;
    }
  };
  return root;
}
