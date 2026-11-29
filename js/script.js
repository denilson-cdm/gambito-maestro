document.addEventListener('DOMContentLoaded', () => {
  // Año automático
  const anioEl = document.getElementById('anio');
  if (anioEl) anioEl.textContent = new Date().getFullYear();

  // Fallback para imágenes que aún no existan en img/ (evita ícono de imagen rota)
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', function onImgError() {
      this.removeEventListener('error', onImgError);
      const svg = encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="320" viewBox="0 0 600 320">
          <rect width="600" height="320" fill="#0d2747"/>
          <text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" fill="#38bdf8" font-size="64" font-family="sans-serif">♞</text>
          <text x="50%" y="68%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-size="22" font-family="sans-serif">${(this.alt || 'Gambito Maestro').replace(/[<>&"]/g, '')}</text>
        </svg>`
      );
      this.src = `data:image/svg+xml,${svg}`;
    });
  });

  // Cambio de tema claro / oscuro
  const btnTema = document.getElementById('themeToggle');
  const temaGuardado = localStorage.getItem('temaGambito') || 'light';
  aplicarTema(temaGuardado);

  function aplicarTema(tema) {
    document.documentElement.setAttribute('data-bs-theme', tema);
    localStorage.setItem('temaGambito', tema);
    if (btnTema) {
      btnTema.textContent = tema === 'dark' ? '☀️ Claro' : '🌙 Oscuro';
    }
  }

  if (btnTema) {
    btnTema.addEventListener('click', () => {
      const actual = document.documentElement.getAttribute('data-bs-theme');
      const nuevo = actual === 'dark' ? 'light' : 'dark';
      aplicarTema(nuevo);
      if (typeof window.notificar === 'function') {
        window.notificar(nuevo === 'dark' ? '🌙 Tema oscuro activado' : '☀️ Tema claro activado');
      }
    });
  }

  // Filtros de cursos
  let filtroActual = 'todos';
  const botonesFiltro = document.querySelectorAll('.btn-filtro');

  function aplicarFiltro(filtro) {
    filtroActual = filtro;
    document.querySelectorAll('.item-card').forEach(card => {
      const cat = card.dataset.categoria;
      card.style.display = (filtro === 'todos' || cat === filtro) ? '' : 'none';
    });
  }

  function activarBotonFiltro(filtro) {
    botonesFiltro.forEach(b => b.classList.toggle('active', b.dataset.filtro === filtro));
    aplicarFiltro(filtro);
  }

  if (botonesFiltro.length) {
    botonesFiltro.forEach(btn => {
      btn.addEventListener('click', () => activarBotonFiltro(btn.dataset.filtro));
    });
    aplicarFiltro('todos');
  }

  // Modal de detalles de curso
  const modalDetalle = document.getElementById('modalDetalle');
  if (modalDetalle) {
    modalDetalle.addEventListener('show.bs.modal', (event) => {
      const trigger = event.relatedTarget;
      if (!trigger) return;
      document.getElementById('modalTitulo').textContent = trigger.dataset.titulo || 'Curso';
      document.getElementById('modalTexto').textContent = trigger.dataset.texto || '';
      document.getElementById('modalNivel').textContent = trigger.dataset.nivel || 'General';
      document.getElementById('modalDuracion').textContent = trigger.dataset.duracion || 'A definir';
    });
  }

  // Sección "Otros": el usuario coloca su propio curso y se añade como tarjeta
  const formOtro = document.getElementById('formOtroCurso');
  const contenedorCursos = document.getElementById('contenedorCursos');
  const alertaOtro = document.getElementById('alertaOtroCurso');
  const btnVerOtros = document.getElementById('btnVerOtros');

  function crearTarjetaOtro(titulo, nivel, descripcion) {
    const col = document.createElement('div');
    col.className = 'col-12 col-md-6 col-lg-4 item-card';
    col.dataset.categoria = 'otros';

    const imgSrc = `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="320" viewBox="0 0 600 320">
        <rect width="600" height="320" fill="#0d2747"/>
        <text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" fill="#38bdf8" font-size="60" font-family="sans-serif">♞</text>
        <text x="50%" y="68%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-size="22" font-family="sans-serif">${titulo.replace(/[<>&"]/g, '')}</text>
      </svg>`
    )}`;

    col.innerHTML = `
      <article class="card card-ajedrez h-100">
        <img src="${imgSrc}" class="card-img-top" alt="${titulo.replace(/"/g, '&quot;')}">
        <div class="card-body d-flex flex-column">
          <span class="badge mb-2 align-self-start">Otros</span>
          <h3 class="card-title h5"></h3>
          <p class="card-text"></p>
          <button class="btn btn-dorado mt-auto" data-bs-toggle="modal" data-bs-target="#modalDetalle">Ver detalles</button>
        </div>
      </article>
    `;

    col.querySelector('.card-title').textContent = titulo;
    col.querySelector('.card-text').textContent = descripcion;
    const btnModal = col.querySelector('[data-bs-target="#modalDetalle"]');
    btnModal.dataset.titulo = titulo;
    btnModal.dataset.texto = descripcion;
    btnModal.dataset.nivel = nivel;
    btnModal.dataset.duracion = 'A medida';

    return col;
  }

  if (formOtro && contenedorCursos) {
    formOtro.addEventListener('submit', (e) => {
      e.preventDefault();
      const titulo = document.getElementById('tituloOtroCurso').value.trim();
      const nivel = document.getElementById('nivelOtroCurso').value;
      const descripcion = document.getElementById('descOtroCurso').value.trim() || 'Curso solicitado por el usuario para entrenamiento personalizado.';

      if (!titulo) {
        alertaOtro.innerHTML = '<div class="alert alert-warning py-2">Escribe el nombre del curso o tema que deseas colocar.</div>';
        return;
      }

      const tarjeta = crearTarjetaOtro(titulo, nivel, descripcion);
      contenedorCursos.appendChild(tarjeta);
      activarBotonFiltro('otros');

      alertaOtro.innerHTML = `<div class="alert alert-success py-2">Curso "<strong>${titulo}</strong>" agregado en <strong>Otros</strong>.</div>`;
      if (typeof window.notificar === 'function') {
        window.notificar('♞ Agregado a Otros: ' + titulo);
      }

      formOtro.reset();
    });
  }

  if (btnVerOtros) {
    btnVerOtros.addEventListener('click', () => activarBotonFiltro('otros'));
  }

  // Validación completa del formulario de contacto (#formContacto)
  const formContacto = document.getElementById('formContacto');
  const alertaForm = document.getElementById('alertaForm');
  if (formContacto && alertaForm) {
    formContacto.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = document.getElementById('nombre')?.value.trim() || '';
      const email = document.getElementById('email')?.value.trim() || '';
      const nivel = document.getElementById('nivel')?.value || '';
      const mensaje = document.getElementById('mensaje')?.value.trim() || '';
      const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (nombre.length < 2) {
        alertaForm.innerHTML = '<div class="alert alert-danger">Por favor, ingresa tu nombre completo (mínimo 2 caracteres).</div>';
        return;
      }
      if (!correoValido) {
        alertaForm.innerHTML = '<div class="alert alert-danger">Ingresa un correo electrónico válido.</div>';
        return;
      }
      if (!nivel) {
        alertaForm.innerHTML = '<div class="alert alert-danger">Selecciona tu nivel de juego.</div>';
        return;
      }
      if (mensaje.length < 8) {
        alertaForm.innerHTML = '<div class="alert alert-danger">Escribe un mensaje de al menos 8 caracteres.</div>';
        return;
      }

      alertaForm.innerHTML = `<div class="alert alert-success">¡Mensaje enviado, ${nombre}! Te contactaremos pronto.</div>`;
      if (typeof window.notificar === 'function') {
        window.notificar('✉️ Mensaje enviado correctamente');
      }
      formContacto.reset();
    });
  }
});