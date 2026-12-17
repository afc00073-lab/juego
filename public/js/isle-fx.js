// Acabado visual de la isla: mar con espuma, resplandores (bloom) y color de atardecer.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const SPAN = 170; // lado del mapa de costa, en unidades de la isla

/** Textura con la distancia de cada punto del mar a la tierra más cercana. */
function shoreMap(height) {
  const N = 256;
  const dist = new Float32Array(N * N).fill(1e6);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (height((i / (N - 1) - 0.5) * SPAN, (j / (N - 1) - 0.5) * SPAN) > -0.7) dist[j * N + i] = 0;
  }
  const step = SPAN / N;
  const relax = (i, j, di, dj) => {
    const a = i + di, b = j + dj;
    if (a >= 0 && b >= 0 && a < N && b < N) dist[j * N + i] = Math.min(dist[j * N + i], dist[b * N + a] + step * Math.hypot(di, dj));
  };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (const [a, b] of [[-1, 0], [0, -1], [-1, -1], [1, -1]]) relax(i, j, a, b);
  for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) relax(i, j, a, b);
  const data = new Uint8Array(N * N);
  dist.forEach((d, k) => { data[k] = Math.min(255, (d / 30) * 255); });
  const tex = new THREE.DataTexture(data, N, N, THREE.RedFormat);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createSea(height) {
  const uniforms = { uTime: { value: 0 }, uShore: { value: shoreMap(height) }, uSpan: { value: SPAN } };
  const material = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog]),
    fog: true,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorld;
      #include <fog_pars_vertex>
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        world.y += sin(world.x * 0.22 + uTime * 1.5) * 0.18 + cos(world.z * 0.27 + uTime * 1.1) * 0.15;
        vWorld = world.xyz;
        vec4 mvPosition = viewMatrix * world;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime, uSpan;
      uniform sampler2D uShore;
      varying vec3 vWorld;
      #include <fog_pars_fragment>
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        vec2 uv = vWorld.xz / uSpan + 0.5;
        float d = 30.0;
        if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) d = texture2D(uShore, uv).r * 30.0;
        vec2 p = vWorld.xz;
        float n1 = noise(p * 0.16 + vec2(uTime * 0.22, uTime * 0.13));
        float n2 = noise(p * 0.45 - vec2(uTime * 0.3, -uTime * 0.21));
        vec3 shallow = vec3(0.16, 0.93, 0.80), mid = vec3(0.01, 0.55, 0.78), deep = vec3(0.015, 0.16, 0.45);
        vec3 col = mix(shallow, mid, smoothstep(0.5, 9.0, d + n1 * 3.0));
        col = mix(col, deep, smoothstep(8.0, 29.0, d + n1 * 6.0));
        // Reflejos en la arena del fondo
        float caustic = pow(1.0 - abs(noise(p * 0.7 + n2 * 2.0 + uTime * 0.35) - 0.5) * 2.0, 7.0);
        col += vec3(0.5, 0.9, 0.8) * caustic * 0.28 * (1.0 - smoothstep(1.0, 10.0, d));
        col += (n1 + n2 - 1.0) * 0.05;
        // Espuma en la orilla y olas que llegan
        float wave = smoothstep(0.82, 1.0, sin(d * 2.1 + uTime * 2.2 + n1 * 3.0)) * (1.0 - smoothstep(1.0, 6.5, d));
        float foam = (1.0 - smoothstep(0.35, 1.5, d + n2 * 0.9)) + wave * 0.75 * step(0.32, n2);
        col = mix(col, vec3(1.0, 0.99, 0.95), clamp(foam, 0.0, 1.0));
        // Destellos del sol
        float spark = smoothstep(0.86, 0.95, noise(p * 1.7 + uTime * 0.8) * 0.55 + noise(p * 2.3 - uTime * 0.9) * 0.45);
        col += vec3(2.2, 1.9, 1.3) * spark * smoothstep(3.0, 9.0, d);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  Object.assign(material.uniforms, uniforms);
  const geo = new THREE.PlaneGeometry(520, 520, 160, 160);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = -0.75;
  mesh.userData.keep = true;
  return { mesh, tick: (t) => { uniforms.uTime.value = t; } };
}

const GRADE = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse;
    varying vec2 vUv;
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, 1.14);
      c += mix(vec3(-0.012, -0.004, 0.028), vec3(0.028, 0.008, -0.022), smoothstep(0.2, 0.85, l));
      vec2 q = vUv - 0.5;
      c *= 1.0 - smoothstep(0.32, 0.86, length(q)) * 0.34;
      gl_FragColor = vec4(c, 1.0);
    }`
};

export function createPost(renderer, scene, camera) {
  const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.55, 0.92));
  composer.addPass(new OutputPass());
  composer.addPass(new ShaderPass(GRADE));
  return {
    resize(w, h) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); },
    render() { composer.render(); }
  };
}
