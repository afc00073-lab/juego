// Lienzo para dibujar encima de una foto. Exporta JPEG cuadrado.

const COLORS = ['#0a0618', '#ffffff', '#ff3d8b', '#c8ff4d', '#43e7ff', '#ffd84d', '#a078ff', '#ff9147'];
const SIZES = [4, 9, 18];

export class DrawPad {
  /**
   * @param {HTMLElement} container
   * @param {{ imageUrl: string, size?: number, onSave?: (dataUrl: string) => void }} options
   */
  constructor(container, { imageUrl, size = 900, onSave }) {
    this.container = container;
    this.size = size;
    this.onSave = onSave;
    this.color = COLORS[2];
    this.brush = SIZES[1];
    this.drawing = false;
    this.last = null;
    this.undoStack = [];
    this.saved = false;
    this.ready = false;

    container.innerHTML = `
      <div class="pad">
        <div class="pad__stage">
          <canvas class="pad__canvas" width="${size}" height="${size}" aria-label="Lienzo para dibujar sobre la foto"></canvas>
          <div class="pad__loading" data-loading>Cargando foto…</div>
        </div>
        <div class="pad__tools">
          <div class="pad__colors" data-colors>
            ${COLORS.map((c) => `<button type="button" data-color="${c}" style="background:${c}" class="${c === this.color ? 'is-active' : ''}" aria-label="Color ${c}"></button>`).join('')}
          </div>
          <div class="pad__sizes" data-sizes>
            ${SIZES.map((s, i) => `<button type="button" data-size="${s}" class="${s === this.brush ? 'is-active' : ''}" aria-label="Grosor ${i + 1}">${i + 1}</button>`).join('')}
          </div>
          <div class="pad__actions">
            <button type="button" data-undo title="Deshacer" aria-label="Deshacer">↶</button>
            <button type="button" data-clear title="Limpiar todo" aria-label="Limpiar todo">🗑</button>
          </div>
        </div>
        <button class="btn btn--lime btn--block" type="button" data-send>Enviar dibujo ✅</button>
        <p class="pad__status" data-status></p>
      </div>`;

    this.canvas = container.querySelector('.pad__canvas');
    this.ctx = this.canvas.getContext('2d');
    this.loadingEl = container.querySelector('[data-loading]');
    this.statusEl = container.querySelector('[data-status]');
    this.sendBtn = container.querySelector('[data-send]');
    this.root = container.querySelector('.pad');

    this.bind();
    this.load(imageUrl);
  }

  bind() {
    this.root.addEventListener('click', (event) => {
      const color = event.target.closest('[data-color]');
      if (color) {
        this.color = color.dataset.color;
        this.root.querySelectorAll('[data-color]').forEach((b) => b.classList.toggle('is-active', b === color));
        return;
      }
      const size = event.target.closest('[data-size]');
      if (size) {
        this.brush = Number(size.dataset.size);
        this.root.querySelectorAll('[data-size]').forEach((b) => b.classList.toggle('is-active', b === size));
        return;
      }
      if (event.target.closest('[data-undo]')) return this.undo();
      if (event.target.closest('[data-clear]')) return this.clear();
      if (event.target.closest('[data-send]')) return this.send();
    });

    this.canvas.addEventListener('pointerdown', (e) => this.down(e));
    this.canvas.addEventListener('pointermove', (e) => this.move(e));
    this.canvas.addEventListener('pointerup', (e) => this.up(e));
    this.canvas.addEventListener('pointerleave', (e) => this.up(e));
    this.canvas.addEventListener('pointercancel', (e) => this.up(e));
  }

  load(url) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.base = img;
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillRect(0, 0, this.size, this.size);
      const scale = Math.max(this.size / img.naturalWidth, this.size / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      this.ctx.drawImage(img, (this.size - w) / 2, (this.size - h) / 2, w, h);
      this.ready = true;
      this.loadingEl.hidden = true;
    };
    img.onerror = () => {
      this.loadingEl.textContent = 'No se pudo cargar la foto.';
    };
    img.src = url;
  }

  pos(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.size,
      y: ((event.clientY - rect.top) / rect.height) * this.size
    };
  }

  down(event) {
    if (!this.ready) return;
    event.preventDefault();
    this.pushUndo();
    this.drawing = true;
    this.last = this.pos(event);
    this.canvas.setPointerCapture?.(event.pointerId);
    this.dot(this.last.x, this.last.y);
  }

  move(event) {
    if (!this.drawing) return;
    event.preventDefault();
    const p = this.pos(event);
    this.ctx.strokeStyle = this.color;
    this.ctx.lineWidth = this.brush;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.beginPath();
    this.ctx.moveTo(this.last.x, this.last.y);
    this.ctx.lineTo(p.x, p.y);
    this.ctx.stroke();
    this.last = p;
  }

  up(event) {
    if (!this.drawing) return;
    this.drawing = false;
    this.canvas.releasePointerCapture?.(event.pointerId);
  }

  dot(x, y) {
    this.ctx.fillStyle = this.color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, this.brush / 2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  pushUndo() {
    try {
      this.undoStack.push(this.ctx.getImageData(0, 0, this.size, this.size));
      if (this.undoStack.length > 6) this.undoStack.shift();
    } catch {
      // Memoria limitada: seguimos sin deshacer.
    }
  }

  undo() {
    const snap = this.undoStack.pop();
    if (!snap) return;
    this.ctx.putImageData(snap, 0, 0);
  }

  clear() {
    if (!this.ready) return;
    this.pushUndo();
    this.ctx.clearRect(0, 0, this.size, this.size);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.size, this.size);
    const img = this.base;
    const scale = Math.max(this.size / img.naturalWidth, this.size / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    this.ctx.drawImage(img, (this.size - w) / 2, (this.size - h) / 2, w, h);
  }

  send() {
    if (!this.ready) return;
    const data = this.canvas.toDataURL('image/jpeg', 0.85);
    this.saved = true;
    this.sendBtn.textContent = 'Dibujo enviado ✅';
    if (this.statusEl) this.statusEl.textContent = 'Puedes seguir dibujando y reenviarlo hasta que acabe el tiempo.';
    this.onSave?.(data);
  }

  destroy() {
    this.container.innerHTML = '';
  }
}
