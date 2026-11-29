/* =====================================================
   EFECTOS - Gambito Maestro
   (se carga DESPUÉS de script.js)
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Barra de progreso, navbar compacta y botón volver arriba */
  const barra = document.createElement('div');
  barra.id = 'barraProgreso';
  document.body.appendChild(barra);

  const btnSubir = document.createElement('button');
  btnSubir.id = 'btnSubir';
  btnSubir.type = 'button';
  btnSubir.setAttribute('aria-label', 'Volver arriba');
  btnSubir.textContent = '♜';
  btnSubir.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(btnSubir);

  const nav = document.querySelector('.navbar-ajedrez');

  function alScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = window.scrollY;
    barra.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (nav) nav.classList.toggle('compacta', y > 60);
    btnSubir.classList.toggle('visible', y > 400);
  }
  window.addEventListener('scroll', alScroll, { passive: true });
  alScroll();

  /* 2. Aparición al hacer scroll */
  const grupos = [
    ['aside .caja-valor', 'der'],
    ['#formContacto', 'izq'],
    ['.titulo-seccion', ''],
    ['#carruselAjedrez', 'zoom'],
    ['.banda-dorada .container', ''],
    ['.caja-valor', 'zoom'],
    ['.item-card', ''],
    ['.accordion-item', 'izq'],
    ['.ratio', 'zoom'],
    ['.galeria .col-6', 'zoom'],
    ['main img.img-fluid', 'izq']
  ];

  const cuentaPorFila = new Map();
  const objetivos = [];

  grupos.forEach(([selector, direccion]) => {
    document.querySelectorAll(selector).forEach(el => {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      if (direccion) el.classList.add(direccion);
      const fila = el.closest('.row') || el.parentElement;
      const n = cuentaPorFila.get(fila) || 0;
      cuentaPorFila.set(fila, n + 1);
      el.style.setProperty('--delay', Math.min(n * 0.12, 0.6) + 's');
      objetivos.push(el);
    });
  });

  function mostrar(el) {
    el.classList.add('visible');
    const retardo = parseFloat(el.style.getPropertyValue('--delay')) || 0;
    setTimeout(() => {
      el.classList.remove('reveal', 'visible', 'izq', 'der', 'zoom');
      el.style.removeProperty('--delay');
    }, 1800 + retardo * 1000);
  }

  if ('IntersectionObserver' in window && !reducir) {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
          mostrar(entrada.target);
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12 });
    objetivos.forEach(el => observador.observe(el));
  } else {
    objetivos.forEach(el => mostrar(el));
  }

  /* 3. Hero en todas las páginas: damas/piezas flotantes + letras escribiéndose */
  const heroes = document.querySelectorAll('.hero');
  if (heroes.length && !reducir) {
    const piezas = ['♛', '♕', '♛', '♞', '♜', '♝', '♚', '♟'];
    heroes.forEach((hero) => {
      if (hero.querySelector('.pieza-flota')) return;
      for (let i = 0; i < 12; i++) {
        const p = document.createElement('span');
        p.className = 'pieza-flota';
        p.setAttribute('aria-hidden', 'true');
        p.textContent = piezas[i % piezas.length];
        p.style.left = (4 + Math.random() * 92) + '%';
        p.style.fontSize = (28 + Math.random() * 48) + 'px';
        p.style.animationDuration = (8 + Math.random() * 8) + 's';
        p.style.animationDelay = (-Math.random() * 12) + 's';
        hero.appendChild(p);
      }
    });
  }

  const leads = document.querySelectorAll('.hero .lead');
  if (leads.length && !reducir) {
    leads.forEach((lead, idx) => {
      if (lead.dataset.animado === '1') return;
      lead.dataset.animado = '1';
      const texto = lead.textContent.trim();
      if (!texto) return;
      lead.setAttribute('aria-label', texto);
      lead.style.minHeight = lead.offsetHeight + 'px';
      lead.textContent = '';

      const nodo = document.createTextNode('');
      const cursor = document.createElement('span');
      cursor.className = 'cursor-escribe';
      lead.append(nodo, cursor);

      let i = 0;
      const escribir = () => {
        if (i < texto.length) {
          nodo.data = texto.slice(0, ++i);
          setTimeout(escribir, 32);
        } else {
          setTimeout(() => cursor.remove(), 1600);
        }
      };
      setTimeout(escribir, 500 + idx * 150);
    });
  }

  /* 4. Tarjetas holográficas 3D */
  if (!reducir) {
    document.querySelectorAll('.card-ajedrez, .caja-valor').forEach(card => {
      if (card.closest('aside')) return;
      if (card.parentElement) card.parentElement.style.perspective = '1050px';
      card.classList.add('holo-card');

      if (!card.querySelector('.holo-glare')) {
        const glare = document.createElement('div');
        glare.className = 'holo-glare';
        card.prepend(glare);
      }
      const glare = card.querySelector('.holo-glare');

      const inclinar = (cx, cy) => {
        const r = card.getBoundingClientRect();
        const x = cx - r.left, y = cy - r.top;
        const rotY = ((x / r.width) - 0.5) * 26;
        const rotX = ((y / r.height) - 0.5) * -26;
        card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.03,1.03,1.03)`;
        glare.style.opacity = '1';
        glare.style.background = `radial-gradient(circle at ${(x / r.width) * 100}% ${(y / r.height) * 100}%, rgba(255,255,255,.45), rgba(56,189,248,.25) 40%, transparent 70%)`;
      };
      const reiniciar = () => {
        card.style.transform = '';
        glare.style.opacity = '0';
      };
      card.addEventListener('mousemove', e => inclinar(e.clientX, e.clientY));
      card.addEventListener('mouseleave', reiniciar);
      card.addEventListener('touchmove', e => { if (e.touches[0]) inclinar(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
      card.addEventListener('touchend', reiniciar);
    });
  }

  /* 5. Aviso emergente (toast) */
  if (!document.getElementById('toast')) {
    const toast = document.createElement('div');
    toast.id = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML = '<span class="toast-punto"></span><span id="toastMsg"></span>';
    document.body.appendChild(toast);
  }
  const toast = document.getElementById('toast');
  let temporizadorToast;
  window.notificar = (mensaje) => {
    const msgEl = document.getElementById('toastMsg');
    if (!msgEl || !toast) return;
    msgEl.textContent = mensaje;
    toast.classList.add('mostrar');
    clearTimeout(temporizadorToast);
    temporizadorToast = setTimeout(() => toast.classList.remove('mostrar'), 2800);
  };

  document.querySelectorAll('.btn-filtro').forEach(btn => {
    btn.addEventListener('click', () => {
      notificar('♟️ Mostrando: ' + btn.textContent.trim());
      let n = 0;
      document.querySelectorAll('.item-card').forEach(card => {
        if (card.style.display === 'none') return;
        card.classList.remove('filtrada');
        void card.offsetWidth;
        card.style.setProperty('--delay', (n++ * 0.07) + 's');
        card.classList.add('filtrada');
      });
    });
  });

  document.querySelectorAll('[data-bs-target="#modalDetalle"]').forEach(btn => {
    btn.addEventListener('click', () => notificar('♞ ' + (btn.dataset.titulo || 'Detalles del curso')));
  });

  /* 6. Interruptor Mensual / Anual */
  document.querySelectorAll('[data-modo]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modo = btn.dataset.modo;
      document.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('activo', b === btn));
      document.querySelectorAll('.precio-val').forEach(el => { el.textContent = el.dataset[modo]; });
      document.querySelectorAll('.precio-per').forEach(el => { el.textContent = modo === 'mensual' ? '/ mes' : '/ mes (anual)'; });
      notificar(modo === 'mensual' ? '💰 Precios mensuales' : '💰 Precios anuales (-20%)');
    });
  });

  /* 7. Lightbox para la galería */
  const imgsGaleria = document.querySelectorAll('.galeria img');
  if (imgsGaleria.length) {
    const lb = document.createElement('div');
    lb.id = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-label', 'Imagen ampliada');
    const imgGrande = document.createElement('img');
    lb.appendChild(imgGrande);
    document.body.appendChild(lb);

    const cerrar = () => lb.classList.remove('abierto');
    imgsGaleria.forEach(img => {
      img.addEventListener('click', () => {
        imgGrande.src = img.src;
        imgGrande.alt = img.alt;
        lb.classList.add('abierto');
      });
    });
    lb.addEventListener('click', cerrar);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  }

  /* 8. Chispas al hacer clic */
  if (!reducir) {
    const simbolos = ['♛', '♞', '♟', '♝', '♜', '♚'];
    document.addEventListener('click', (e) => {
      const c = document.createElement('span');
      c.className = 'chispa';
      c.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
      c.style.left = e.clientX + 'px';
      c.style.top = e.clientY + 'px';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 900);
    });
  }

  /* 9. Transición suave entre páginas */
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!/^[\w\-]+\.html(#.*)?$/.test(href)) return;
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || a.target === '_blank') return;
      e.preventDefault();
      document.body.classList.add('saliendo');
      setTimeout(() => { window.location.href = a.href; }, 350);
    });
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) document.body.classList.remove('saliendo');
  });
});