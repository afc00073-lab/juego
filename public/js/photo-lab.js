// PhotoLab: cámara + filtros + emojis pegados + avatar de emoji.
// Se usa para el avatar del jugador y para las selfies del modo "Dibuja la foto".

// Los looks con `warp` deforman la cara píxel a píxel (ver warpImage más abajo).
// Coordenadas del warp: X e Y entre -1 (borde izquierdo/arriba) y 1 (derecho/abajo).
const LOOKS = [
  { id: 'normal', label: 'Normal', filter: 'none', deco: [] },
  { id: 'bigote', label: 'Bigote', filter: 'saturate(1.05)', deco: [{ char: '🥸', x: 0.5, y: 0.56, size: 0.62 }] },
  { id: 'gafas', label: 'Gafas', filter: 'contrast(1.02)', deco: [{ char: '🕶️', x: 0.5, y: 0.4, size: 0.58 }] },
  { id: 'corona', label: 'Corona', filter: 'saturate(1.15)', deco: [{ char: '👑', x: 0.5, y: 0.08, size: 0.42 }] },
  { id: 'fiesta', label: 'Fiesta', filter: 'saturate(1.3)', deco: [{ char: '🥳', x: 0.14, y: 0.18, size: 0.3 }, { char: '🎉', x: 0.87, y: 0.8, size: 0.28 }] },
  { id: 'caos', label: 'Caos', filter: 'hue-rotate(290deg) saturate(1.8)', deco: [{ char: '🤪', x: 0.5, y: 0.56, size: 0.58 }] },
  { id: 'vintage', label: 'Vintage', filter: 'sepia(0.5) contrast(1.06)', deco: [{ char: '🎩', x: 0.55, y: 0.12, size: 0.36 }] },
  { id: 'fuego', label: 'Fuego', filter: 'saturate(1.5) contrast(1.08)', deco: [{ char: '🔥', x: 0.86, y: 0.76, size: 0.32 }] },
  // --- Deformaciones ---
  {
    id: 'pez', label: 'Pez', filter: 'saturate(1.25) contrast(1.05)', deco: [],
    warp: [{ type: 'bulge', cx: 0, cy: -0.05, r: 1.25, k: 0.55 }]
  },
  {
    id: 'cabezon', label: 'Cabezón', filter: 'saturate(1.15)', deco: [],
    warp: [
      { type: 'bulge', cx: 0, cy: -0.25, r: 1.0, k: 0.6 },
      { type: 'pinch', cx: 0, cy: 0.85, r: 0.75, k: 0.35 }
    ]
  },
  {
    id: 'bizco', label: 'Bizco', filter: 'saturate(1.2) contrast(1.04)', deco: [],
    warp: [
      { type: 'bulge', cx: -0.22, cy: -0.16, r: 0.34, k: 0.66 },
      { type: 'bulge', cx: 0.22, cy: -0.16, r: 0.34, k: 0.66 }
    ]
  },
  {
    id: 'cacheton', label: 'Cachetón', filter: 'saturate(1.25)', deco: [],
    warp: [
      { type: 'bulge', cx: -0.38, cy: 0.2, r: 0.4, k: 0.62 },
      { type: 'bulge', cx: 0.38, cy: 0.2, r: 0.4, k: 0.62 },
      { type: 'pinch', cx: 0, cy: -0.22, r: 0.34, k: 0.25 }
    ]
  },
  {
    id: 'ondas', label: 'Ondas', filter: 'saturate(1.2) contrast(1.04)', deco: [],
    warp: [{ type: 'wave', amp: 0.05, freq: 3.2 }, { type: 'wave', amp: 0.025, freq: 6 }]
  },
  {
    id: 'remolino', label: 'Remolino', filter: 'saturate(1.3)', deco: [],
    warp: [{ type: 'twirl', cx: 0, cy: 0, r: 1.2, angle: 2.7 }]
  },
  {
    id: 'espejito', label: 'Espejito', filter: 'saturate(1.1) contrast(1.03)', deco: [],
    warp: [{ type: 'mirror', sx: 0.62, sy: 0.62 }]
  },
  {
    id: 'enanito', label: 'Enanito', filter: 'saturate(1.15)', deco: [],
    warp: [
      { type: 'pinch', cx: 0, cy: -0.1, r: 1.35, k: 0.52 },
      { type: 'bulge', cx: 0, cy: 0.9, r: 0.8, k: 0.3 }
    ]
  },
  {
    id: 'estirado', label: 'Estirado', filter: 'saturate(1.15) contrast(1.04)', deco: [],
    warp: [{ type: 'scale', sx: 0.9, sy: 0.58 }]
  },
  {
    id: 'marciano', label: 'Marciano', filter: 'hue-rotate(110deg) saturate(1.6) contrast(1.06)', deco: [],
    warp: [
      { type: 'bulge', cx: -0.22, cy: -0.16, r: 0.46, k: 0.62 },
      { type: 'bulge', cx: 0.22, cy: -0.16, r: 0.46, k: 0.62 },
      { type: 'twirl', cx: 0, cy: 0.55, r: 0.55, angle: 1.1 }
    ]
  }  ,
  // --- Más caras para reírse ---
  { id: 'payaso', label: 'Payaso', filter: 'saturate(1.6)', deco: [{ char: '🔴', x: 0.5, y: 0.53, size: 0.16 }, { char: '🎪', x: 0.82, y: 0.14, size: 0.26 }] },
  { id: 'diablo', label: 'Demonio', filter: 'sepia(0.5) hue-rotate(320deg) saturate(2.4)', deco: [{ char: '😈', x: 0.5, y: 0.09, size: 0.3 }, { char: '🔥', x: 0.12, y: 0.82, size: 0.3 }] },
  { id: 'cerdito', label: 'Cerdito', filter: 'saturate(1.3)', deco: [{ char: '🐽', x: 0.5, y: 0.56, size: 0.3 }] },
  { id: 'enamorado', label: 'Enamorado', filter: 'saturate(1.3) brightness(1.08)', deco: [{ char: '😍', x: 0.14, y: 0.18, size: 0.26 }, { char: '💘', x: 0.85, y: 0.22, size: 0.28 }, { char: '💋', x: 0.78, y: 0.72, size: 0.22 }] },
  { id: 'negativo', label: 'Radiografía', filter: 'invert(1) hue-rotate(180deg)', deco: [] },
  { id: 'patata', label: 'Móvil patata', filter: 'blur(3px) saturate(2) contrast(1.5)', deco: [{ char: '🥔', x: 0.83, y: 0.83, size: 0.24 }] },
  { id: 'narizon', label: 'Narizón', filter: 'saturate(1.15)', deco: [], warp: [{ type: 'bulge', cx: 0, cy: 0.08, r: 0.45, k: 0.75 }] },
  { id: 'bocazas', label: 'Bocazas', filter: 'saturate(1.2)', deco: [], warp: [{ type: 'bulge', cx: 0, cy: 0.42, r: 0.55, k: 0.68 }] },
  { id: 'frente', label: 'Frentaza', filter: 'saturate(1.1)', deco: [], warp: [{ type: 'bulge', cx: 0, cy: -0.55, r: 0.85, k: 0.65 }] },
  { id: 'chupado', label: 'Chupado', filter: 'contrast(1.12)', deco: [], warp: [{ type: 'pinch', cx: 0, cy: 0.1, r: 0.9, k: 0.75 }] },
  { id: 'aplastado', label: 'Aplastado', filter: 'saturate(1.2)', deco: [], warp: [{ type: 'scale', sx: 0.6, sy: 0.98 }] },
  { id: 'gelatina', label: 'Gelatina', filter: 'saturate(1.4)', deco: [], warp: [{ type: 'wave', amp: 0.11, freq: 1.6 }] },
  { id: 'licuadora', label: 'Licuadora', filter: 'saturate(1.5)', deco: [], warp: [{ type: 'twirl', cx: 0, cy: 0.1, r: 1.0, angle: -4.2 }] },
  { id: 'trillizos', label: 'Tres ojos', filter: 'saturate(1.2)', deco: [{ char: '👁️', x: 0.5, y: 0.25, size: 0.2 }], warp: [{ type: 'bulge', cx: 0, cy: -0.5, r: 0.45, k: 0.4 }] }
];

const STICKER_PALETTE = ['🥸', '💩', '👅', '🐽', '🎀', '💋', '👁️', '🧠', '🍌', '🤮', '😇', '💸', '⭐', '💥', '😎', '🤡', '👑', '🎩', '😈', '🐶', '💅', '🔥', '🍕', '👽', '💖', '🦄', '🌈', '💀'];

const EMOJI_FACES = ['😎', '🤪', '🥳', '😈', '🤠', '🥸', '👽', '🤖', '🦄', '🐸', '🐙', '💀'];

const EMOJI_BGS = [
  'linear-gradient(145deg, #ff3d8b, #ff9147)',
  'linear-gradient(145deg, #43e7ff, #a078ff)',
  'linear-gradient(145deg, #c8ff4d, #55e28c)',
  'linear-gradient(145deg, #ffd84d, #ff3d8b)',
  'linear-gradient(145deg, #a078ff, #43e7ff)',
  'linear-gradient(145deg, #ff9147, #ffd84d)',
  'linear-gradient(145deg, #55e28c, #43e7ff)',
  'linear-gradient(145deg, #ff5d5d, #ff3d8b)'
];

export function randomEmojiAvatar() {
  const emoji = EMOJI_FACES[Math.floor(Math.random() * EMOJI_FACES.length)];
  const bg = EMOJI_BGS[Math.floor(Math.random() * EMOJI_BGS.length)];
  return { emoji, bg, dataUrl: emojiAvatarDataUrl(emoji, bg) };
}

export function emojiAvatarDataUrl(emoji, bg, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawGradient(ctx, bg, size);
  ctx.font = `${size * 0.56}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, size * 0.5, size * 0.54);
  return canvas.toDataURL('image/jpeg', 0.86);
}

function drawGradient(ctx, bg, size) {
  // Interpretamos los strings linear-gradient(...) de EMOJI_BGS para pintarlos con canvas.
  const colors = bg.match(/#[0-9a-f]{6}/gi) || ['#a078ff', '#ff3d8b'];
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, colors[1] || colors[0]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
}

function drawCover(ctx, source, size, mirror = false) {
  const sw = source.videoWidth || source.naturalWidth || source.width;
  const sh = source.videoHeight || source.naturalHeight || source.height;
  if (!sw || !sh) return;
  const scale = Math.max(size / sw, size / sh);
  const w = sw * scale;
  const h = sh * scale;
  const x = (size - w) / 2;
  const y = (size - h) / 2;
  ctx.save();
  if (mirror) {
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, x, y, w, h);
  ctx.restore();
}

export class PhotoLab {
  /**
   * @param {HTMLElement} container
   * @param {{ size?: number, mode?: 'camera'|'upload'|'emoji', reto?: string|null,
   *           onSave?: (dataUrl: string) => void, saveLabel?: string,
   *           showSave?: boolean, initialImage?: string|null }} options
   */
  constructor(container, options = {}) {
    this.container = container;
    this.size = options.size || 512;
    this.onSave = options.onSave || null;
    this.saveLabel = options.saveLabel || 'Usar esta foto';
    this.showSave = options.showSave !== false;
    this.reto = options.reto || null;
    this.mode = options.mode || 'emoji';
    this.look = LOOKS[0];
    this.stickers = [];
    this.selected = -1;
    this.stream = null;
    this.video = null;
    this.cameraToken = 0;
    this.img = null;
    this.frozen = null;
    this.drag = null;
    this.raf = 0;
    this.editMode = Boolean(options.initialImage);
    this.emoji = EMOJI_FACES[Math.floor(Math.random() * EMOJI_FACES.length)];
    this.emojiBg = EMOJI_BGS[Math.floor(Math.random() * EMOJI_BGS.length)];
    this.shutterFlash = false;

    this.build();
    if (options.initialImage) this.loadInitial(options.initialImage);
    else if (this.mode === 'camera') this.setMode('camera');
    else this.render();
  }

  build() {
    this.container.innerHTML = `
      <div class="lab">
        <div class="lab__stage">
          <canvas class="lab__canvas" width="${this.size}" height="${this.size}" aria-label="Vista previa de tu foto"></canvas>
          ${this.reto ? `<div class="lab__reto">🎭 Reto: ${escapeText(this.reto)}</div>` : ''}
          <div class="lab__flash" hidden></div>
        </div>
        <div class="lab__tabs" role="tablist" aria-label="Fuente de la foto">
          <button type="button" data-tab="camera">🤳 Cámara</button>
          <button type="button" data-tab="upload">🖼️ Foto</button>
          <button type="button" data-tab="emoji">😎 Emoji</button>
        </div>
        <div class="lab__error" hidden></div>
        <div class="lab__section">
          <p class="lab__label">Filtro <span>· elige el nivel de vergüenza</span></p>
          <div class="lab__chips" data-looks></div>
        </div>
        <div class="lab__section" data-sticker-section>
          <p class="lab__label">Pega emojis <span>· toca y arrastra</span></p>
          <div class="lab__emojis" data-palette></div>
          <div class="lab__sticker-tools">
            <button type="button" data-sticker-size="-">A−</button>
            <button type="button" data-sticker-size="+">A+</button>
            <button type="button" data-remove-sticker>Quitar</button>
          </div>
        </div>
        <div class="lab__camera-actions">
          <button class="btn btn--dark btn--sm" type="button" data-shoot>📸 Hacer foto</button>
          <button class="btn btn--ghost btn--sm" type="button" data-retake hidden>↺ Repetir</button>
          <button class="btn btn--ghost btn--sm" type="button" data-random>🎲 Sorpréndeme</button>
        </div>
        <div class="lab__emoji-panel" data-emoji-panel hidden>
          <p class="lab__label">Cara</p>
          <div class="lab__emoji-faces" data-faces></div>
          <p class="lab__label">Fondo</p>
          <div class="lab__emoji-bgs" data-bgs></div>
        </div>
        ${this.showSave ? `<button class="btn btn--lime btn--block lab__save" type="button" data-save>${escapeText(this.saveLabel)}</button>` : ''}
        <p class="lab__status" data-status></p>
      </div>`;

    this.root = this.container.querySelector('.lab');
    this.canvas = this.container.querySelector('.lab__canvas');
    this.ctx = this.canvas.getContext('2d');
    this.statusEl = this.container.querySelector('[data-status]');
    this.errorEl = this.container.querySelector('.lab__error');
    this.flashEl = this.container.querySelector('.lab__flash');
    this.fileInput = document.createElement('input');
    this.fileInput.type = 'file';
    this.fileInput.accept = 'image/*';
    this.fileInput.hidden = true;
    this.container.appendChild(this.fileInput);

    // Filtros
    this.container.querySelector('[data-looks]').innerHTML = LOOKS.map(
      (l) => `<button type="button" class="look-chip ${l.id === this.look.id ? 'is-active' : ''}" data-look="${l.id}">${escapeText(l.label)}</button>`
    ).join('');

    // Paleta de stickers
    this.container.querySelector('[data-palette]').innerHTML = STICKER_PALETTE.map(
      (e) => `<button type="button" class="emoji-add" data-add-emoji="${e}" aria-label="Añadir ${e}">${e}</button>`
    ).join('');

    // Emoji faces y fondos
    this.container.querySelector('[data-faces]').innerHTML = EMOJI_FACES.map(
      (e) => `<button type="button" data-face="${e}" class="${e === this.emoji ? 'is-active' : ''}" aria-label="Cara ${e}">${e}</button>`
    ).join('');
    this.container.querySelector('[data-bgs]').innerHTML = EMOJI_BGS.map(
      (bg, i) => `<button type="button" data-bg="${i}" style="background:${bg}" class="${bg === this.emojiBg ? 'is-active' : ''}" aria-label="Fondo ${i + 1}"></button>`
    ).join('');

    this.bind();
    this.syncTabs();
  }

  bind() {
    this.root.addEventListener('click', (event) => {
      const tab = event.target.closest('[data-tab]');
      if (tab) return this.setMode(tab.dataset.tab);

      const look = event.target.closest('[data-look]');
      if (look) {
        this.look = LOOKS.find((l) => l.id === look.dataset.look) || LOOKS[0];
        this.container.querySelectorAll('[data-look]').forEach((b) => b.classList.toggle('is-active', b === look));
        return this.render();
      }

      const add = event.target.closest('[data-add-emoji]');
      if (add) return this.addSticker(add.dataset.addEmoji);

      const sizeBtn = event.target.closest('[data-sticker-size]');
      if (sizeBtn) return this.resizeSticker(sizeBtn.dataset.stickerSize === '+' ? 1.12 : 0.89);

      const remove = event.target.closest('[data-remove-sticker]');
      if (remove) return this.removeSticker();

      if (event.target.closest('[data-shoot]')) return this.shoot();
      if (event.target.closest('[data-retake]')) return this.retake();
      if (event.target.closest('[data-random]')) return this.randomize();
      if (event.target.closest('[data-save]')) return this.save();

      const face = event.target.closest('[data-face]');
      if (face) {
        this.emoji = face.dataset.face;
        this.container.querySelectorAll('[data-face]').forEach((b) => b.classList.toggle('is-active', b === face));
        return this.render();
      }

      const bg = event.target.closest('[data-bg]');
      if (bg) {
        this.emojiBg = EMOJI_BGS[Number(bg.dataset.bg)] || EMOJI_BGS[0];
        this.container.querySelectorAll('[data-bg]').forEach((b) => b.classList.toggle('is-active', b === bg));
        return this.render();
      }
    });

    this.fileInput.addEventListener('change', () => {
      const file = this.fileInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          this.img = img;
          this.frozen = null;
          this.mode = 'upload';
          this.syncTabs();
          this.render();
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
      this.fileInput.value = '';
    });

    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
    this.canvas.addEventListener('pointerup', (e) => this.onPointerUp(e));
    this.canvas.addEventListener('pointercancel', (e) => this.onPointerUp(e));
  }

  loadInitial(src) {
    const img = new Image();
    img.onload = () => {
      this.img = img;
      this.mode = 'upload';
      this.editMode = false;
      this.syncTabs();
      this.render();
    };
    img.onerror = () => {
      this.editMode = false;
      this.render();
    };
    img.src = src;
  }

  setMode(mode) {
    if (mode === 'camera') {
      this.mode = 'camera';
      this.frozen = null;
      this.startCamera();
      if (this.stream) this.loop();
    } else if (mode === 'upload') {
      this.mode = 'upload';
      this.stopCamera();
      this.frozen = null;
      this.fileInput.click();
    } else {
      this.mode = 'emoji';
      this.stopCamera();
      this.frozen = null;
    }
    this.syncTabs();
    this.render();
  }

  syncTabs() {
    this.container.querySelectorAll('[data-tab]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.tab === this.mode);
      b.setAttribute('aria-selected', String(b.dataset.tab === this.mode));
    });
    const emojiPanel = this.container.querySelector('[data-emoji-panel]');
    if (emojiPanel) emojiPanel.hidden = this.mode !== 'emoji';
    const actions = this.container.querySelector('.lab__camera-actions');
    if (actions) actions.hidden = this.mode === 'emoji';
    const shoot = this.container.querySelector('[data-shoot]');
    const retake = this.container.querySelector('[data-retake]');
    if (shoot) shoot.hidden = this.mode !== 'camera' || Boolean(this.frozen) || Boolean(this.editMode);
    if (retake) retake.hidden = this.mode !== 'camera' || !this.frozen;
  }

  async startCamera() {
    if (this.stream) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      this.showError('Este navegador no deja usar la cámara aquí (hace falta abrir la página con HTTPS). Usa la pestaña “Foto” para subir una imagen.');
      return;
    }
    const token = ++this.cameraToken;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false
      });
      // Si mientras pedían permiso cambiaron de pestaña o cerraron el editor, soltamos la cámara.
      if (token !== this.cameraToken || this.mode !== 'camera') {
        for (const track of stream.getTracks()) track.stop();
        return;
      }
      this.stream = stream;
      const video = document.createElement('video');
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.autoplay = true;
      video.srcObject = stream;
      // En iOS/Safari el vídeo debe estar en el DOM (aunque sea invisible) para que el canvas reciba fotogramas.
      video.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;z-index:-1;';
      document.body.appendChild(video);
      this.video = video;
      try { await video.play(); } catch { /* si el móvil exige un toque, el bucle pinta igual cuando lleguen fotogramas */ }
      if (token !== this.cameraToken || this.mode !== 'camera') return;
      this.showError('');
      this.loop();
      this.render();
    } catch (err) {
      if (token !== this.cameraToken) return;
      const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
      this.showError(denied
        ? 'No diste permiso a la cámara. Actívalo en el navegador o usa la pestaña “Foto” para subir una.'
        : 'No pudimos abrir la cámara. Revisa el permiso o usa “Foto” para subir una.');
    }
  }

  stopCamera() {
    this.cameraToken += 1;
    cancelAnimationFrame(this.raf);
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
    }
    this.stream = null;
    if (this.video) {
      try { this.video.pause(); } catch { /* nada */ }
      this.video.srcObject = null;
      this.video.remove?.();
    }
    this.video = null;
  }

  loop() {
    cancelAnimationFrame(this.raf);
    let last = 0;
    const tick = (ts) => {
      if (this.mode !== 'camera' || this.frozen) return;
      // Las deformaciones recorren todos los píxeles: en directo basta con ~25 fps.
      const gap = this.look.warp ? 40 : 0;
      if (!gap || !last || ts - last >= gap) {
        last = ts;
        this.render();
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  shoot() {
    const video = this.video;
    if (!video || !video.videoWidth) return;
    const snap = document.createElement('canvas');
    snap.width = snap.height = this.size;
    const sctx = snap.getContext('2d');
    drawCover(sctx, video, this.size, true);
    this.frozen = snap;
    this.flashEl.hidden = false;
    this.flashEl.classList.remove('is-on');
    void this.flashEl.offsetWidth;
    this.flashEl.classList.add('is-on');
    setTimeout(() => { this.flashEl.hidden = true; }, 260);
    this.syncTabs();
    this.render();
  }

  retake() {
    this.frozen = null;
    this.syncTabs();
    if (this.mode === 'camera' && this.stream) this.loop();
    this.render();
  }

  randomize() {
    this.look = LOOKS[Math.floor(Math.random() * (LOOKS.length - 1)) + 1];
    this.container.querySelectorAll('[data-look]').forEach((b) => b.classList.toggle('is-active', b.dataset.look === this.look.id));
    this.emoji = EMOJI_FACES[Math.floor(Math.random() * EMOJI_FACES.length)];
    this.emojiBg = EMOJI_BGS[Math.floor(Math.random() * EMOJI_BGS.length)];
    this.container.querySelectorAll('[data-face]').forEach((b) => b.classList.toggle('is-active', b.dataset.face === this.emoji));
    this.container.querySelectorAll('[data-bg]').forEach((b, i) => b.classList.toggle('is-active', EMOJI_BGS[i] === this.emojiBg));
    if (this.stickers.length < 2 && Math.random() > 0.4) {
      this.stickers.push({ emoji: STICKER_PALETTE[Math.floor(Math.random() * STICKER_PALETTE.length)], x: 0.3 + Math.random() * 0.4, y: 0.3 + Math.random() * 0.4, size: 0.2 });
    }
    this.render();
  }

  addSticker(emoji) {
    this.stickers.push({
      emoji,
      x: 0.5 + (Math.random() - 0.5) * 0.16,
      y: 0.5 + (Math.random() - 0.5) * 0.16,
      size: 0.22
    });
    this.selected = this.stickers.length - 1;
    this.render();
  }

  resizeSticker(factor) {
    const s = this.stickers[this.selected] || this.stickers[this.stickers.length - 1];
    if (!s) return;
    s.size = Math.max(0.08, Math.min(0.85, s.size * factor));
    this.render();
  }

  removeSticker() {
    if (!this.stickers.length) return;
    if (this.selected >= 0) this.stickers.splice(this.selected, 1);
    else this.stickers.pop();
    this.selected = this.stickers.length - 1;
    this.render();
  }

  onPointerDown(event) {
    const p = this.pointer(event);
    let hit = -1;
    for (let i = this.stickers.length - 1; i >= 0; i--) {
      const s = this.stickers[i];
      const radius = s.size * 0.48;
      if (Math.hypot(p.x - s.x, p.y - s.y) <= radius) {
        hit = i;
        break;
      }
    }
    this.selected = hit;
    if (hit >= 0) {
      const s = this.stickers[hit];
      this.drag = { index: hit, dx: p.x - s.x, dy: p.y - s.y };
      this.canvas.setPointerCapture?.(event.pointerId);
      this.render();
    }
  }

  onPointerMove(event) {
    if (!this.drag) return;
    const p = this.pointer(event);
    const s = this.stickers[this.drag.index];
    if (!s) return;
    s.x = Math.max(0.02, Math.min(0.98, p.x - this.drag.dx));
    s.y = Math.max(0.02, Math.min(0.98, p.y - this.drag.dy));
    this.render();
  }

  onPointerUp(event) {
    if (this.drag) {
      this.drag = null;
      this.canvas.releasePointerCapture?.(event.pointerId);
    }
  }

  pointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height
    };
  }

  showError(message) {
    this.errorEl.textContent = message;
    this.errorEl.hidden = !message;
  }

  render() {
    const S = this.size;
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = '#120c22';
    ctx.fillRect(0, 0, S, S);

    if (this.mode === 'emoji') {
      ctx.filter = this.look.filter;
      drawGradient(ctx, this.emojiBg, S);
      ctx.save();
      ctx.font = `${S * 0.56}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.emoji, S * 0.5, S * 0.54);
      ctx.restore();
      ctx.filter = 'none';
      for (const d of this.look.deco) this.drawEmoji(d.char, d.x, d.y, d.size, false);
    } else {
      const source = this.frozen || (this.mode === 'camera' ? this.video : this.img);
      const ready = this.frozen
        || (this.mode === 'camera' && this.video && this.video.readyState >= 2)
        || (this.mode === 'upload' && this.img);
      if (source && ready) {
        if (this.look.warp) {
          drawWarped(ctx, source, S, this.mode === 'camera' && !this.frozen, this.look);
        } else {
          ctx.filter = this.look.filter;
          drawCover(ctx, source, S, this.mode === 'camera' && !this.frozen);
          ctx.filter = 'none';
        }
      } else {
        ctx.fillStyle = 'rgba(248,242,230,.5)';
        ctx.font = `600 ${Math.round(S * 0.036)}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const msg = this.mode === 'camera' ? 'Pidiendo permiso a la cámara…' : 'Elige una foto para empezar';
        ctx.fillText(msg, S / 2, S / 2);
      }
      // Decoración del look
      for (const d of this.look.deco) this.drawEmoji(d.char, d.x, d.y, d.size, false);
    }

    // Stickers del usuario
    this.stickers.forEach((s, i) => this.drawEmoji(s.emoji, s.x, s.y, s.size, i === this.selected));

    ctx.restore();
  }

  drawEmoji(char, x, y, size, selected) {
    const S = this.size;
    const ctx = this.ctx;
    ctx.save();
    ctx.font = `${S * size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(char, x * S, y * S);
    if (selected) {
      ctx.strokeStyle = 'rgba(200,255,77,.95)';
      ctx.lineWidth = Math.max(2, S * 0.006);
      ctx.setLineDash([S * 0.02, S * 0.016]);
      ctx.beginPath();
      ctx.arc(x * S, y * S, S * size * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  toDataUrl() {
    this.render();
    const data = this.canvas.toDataURL('image/jpeg', 0.86);
    this.render();
    return data;
  }

  save() {
    const data = this.toDataUrl();
    this.setSaved('Enviada ✔');
    this.onSave?.(data);
  }

  setSaved(message) {
    if (this.statusEl) this.statusEl.textContent = message || '';
  }

  destroy() {
    this.stopCamera();
    this.canvas?.removeEventListener('pointerdown', this.onPointerDown);
    this.container.innerHTML = '';
  }
}

/* ---------------------------------------------------------------- Deformaciones de cara */

// Dos lienzos auxiliares reutilizables: uno recibe la foto con el filtro de color y el otro
// guarda el resultado deformado. Se recrean solo si cambia el tamaño.
let warpScratch = null;
let warpDest = null;

function ensureWarpCanvases(S) {
  if (!warpScratch || warpScratch.width !== S) {
    warpScratch = document.createElement('canvas');
    warpScratch.width = warpScratch.height = S;
    warpDest = document.createElement('canvas');
    warpDest.width = warpDest.height = S;
  }
  return { scratch: warpScratch, dest: warpDest };
}

/**
 * Dibuja la fuente en el lienzo principal aplicando el filtro de color y, después,
 * una deformación píxel a píxel. La deformación se calcula "al revés": para cada píxel
 * del resultado se busca de qué punto de la foto original viene.
 */
function drawWarped(ctx, source, S, mirror, look) {
  const { scratch, dest } = ensureWarpCanvases(S);
  const sctx = scratch.getContext('2d', { willReadFrequently: true });
  sctx.save();
  sctx.clearRect(0, 0, S, S);
  sctx.filter = look.filter || 'none';
  drawCover(sctx, source, S, mirror);
  sctx.restore();
  sctx.filter = 'none';

  const dctx = dest.getContext('2d', { willReadFrequently: true });
  warpImage(sctx.getImageData(0, 0, S, S), dctx, S, look.warp);
  ctx.drawImage(dest, 0, 0);
}

/** Aplica las operaciones de `ops` a la imagen de `srcCtx` y la pinta en `dctx`. */
export function warpImage(srcImage, dctx, S, ops) {
  const src = srcImage.data;
  const out = dctx.createImageData(S, S);
  const dst = out.data;
  const src32 = new Uint32Array(src.buffer, src.byteOffset, S * S);
  const dst32 = new Uint32Array(dst.buffer, dst.byteOffset, S * S);
  const inv = 2 / (S - 1);
  const half = (S - 1) / 2;
  const PI = Math.PI;

  for (let py = 0; py < S; py++) {
    const y0 = py * inv - 1;
    const row = py * S;
    for (let px = 0; px < S; px++) {
      const x0 = px * inv - 1;
      let X = x0;
      let Y = y0;

      for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        if (op.type === 'bulge' || op.type === 'pinch') {
          // Abultar (bulge) o encoger (pinch) una zona circular alrededor de (cx, cy).
          const dx = X - op.cx;
          const dy = Y - op.cy;
          const d2 = dx * dx + dy * dy;
          const r2 = op.r * op.r;
          if (d2 < r2) {
            const d = Math.sqrt(d2);
            const t = 1 - d / op.r;
            const fac = op.type === 'bulge' ? 1 - op.k * t * t : 1 + op.k * t * t;
            X = op.cx + dx * fac;
            Y = op.cy + dy * fac;
          }
        } else if (op.type === 'twirl') {
          // Remolino: gira la muestra alrededor de (cx, cy) según la distancia.
          const dx = X - op.cx;
          const dy = Y - op.cy;
          const d2 = dx * dx + dy * dy;
          if (d2 < op.r * op.r) {
            const t = 1 - Math.sqrt(d2) / op.r;
            const a = op.angle * t * t;
            const c = Math.cos(a);
            const s = Math.sin(a);
            X = op.cx + dx * c + dy * s;
            Y = op.cy - dx * s + dy * c;
          }
        } else if (op.type === 'wave') {
          // Ondas: desplazamiento senoidal en ambos ejes.
          const nx = X + op.amp * Math.sin(Y * op.freq * PI + 0.7);
          const ny = Y + op.amp * Math.sin(X * op.freq * PI + 0.3);
          X = nx;
          Y = ny;
        } else if (op.type === 'mirror') {
          // Espejito: copia la mitad derecha sobre la izquierda con un poco de zoom.
          X = Math.abs(X) * (op.sx ?? 1);
          Y = Y * (op.sy ?? op.sx ?? 1);
        } else if (op.type === 'scale') {
          X *= op.sx;
          Y *= op.sy;
        }
      }

      let sx = Math.round((X + 1) * half);
      let sy = Math.round((Y + 1) * half);
      if (sx < 0) sx = 0; else if (sx >= S) sx = S - 1;
      if (sy < 0) sy = 0; else if (sy >= S) sy = S - 1;
      dst32[row + px] = src32[sy * S + sx];
    }
  }

  dctx.putImageData(out, 0, 0);
}

function escapeText(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
