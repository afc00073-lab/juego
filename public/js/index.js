const form = document.getElementById('join-form');
const input = document.getElementById('code');
const error = document.getElementById('join-error');

input?.addEventListener('input', () => {
  input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  error.textContent = '';
});

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const code = input.value.trim().toUpperCase();
  if (code.length !== 4) {
    error.textContent = 'El código tiene 4 letras o números. Está en la pantalla del anfitrión.';
    input.focus();
    return;
  }
  window.location.href = `/play?room=${encodeURIComponent(code)}`;
});

// Si alguien llega con ?room=XXXX desde un enlace, lo llevamos directo al móvil.
const params = new URLSearchParams(window.location.search);
const room = params.get('room');
if (room) window.location.replace(`/play?room=${encodeURIComponent(room.toUpperCase())}`);
