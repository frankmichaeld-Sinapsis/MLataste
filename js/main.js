/* ================================================================
   CONSULTORA LATASTE — main.js v2.1 (Rediseño 2026 + Fixes)
   JavaScript ES6+ vanilla — sin dependencias externas

   MÓDULOS:
   0.  Inicialización global
   1.  Lucide Icons
   2.  Theme Toggle (dark/light con persistencia)
   3.  Scroll Progress Bar
   4.  Navbar sticky
   5.  Menú mobile
   6.  Smooth scroll
   7.  Scroll reveal (IntersectionObserver)
   8.  Contadores animados (trust bar)
   9.  Contadores inline (hero dashboard)
   10. Spotlight cursor en hero
   11. Magnetic buttons
   12. Tilt 3D en cards de servicios
   13. Formulario con floating labels + Formspree
   14. Scroll-to-top
   15. Año dinámico en footer
================================================================ */

'use strict';

/* ----------------------------------------------------------------
   MÓDULO 0 — INICIALIZACIÓN GLOBAL
   Punto de entrada único del script. Espera a que el DOM esté listo
   antes de ejecutar cualquier función.
---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  inicializarLucide();
  inicializarTemaToggle();
  inicializarScrollProgress();
  inicializarNavbar();
  inicializarMenuMobile();
  inicializarSmoothScroll();
  inicializarScrollReveal();
  inicializarContadores();
  inicializarContadoresInline();
  inicializarSpotlightHero();
  inicializarMagneticButtons();
  inicializarTiltCards();
  inicializarFormulario();
  inicializarScrollTop();
  inicializarAnioDinamico();
});


/* ================================================================
   MÓDULO 1 — LUCIDE ICONS
   Activa todos los íconos <i data-lucide="..."> del HTML.
   Si el CDN falla, reintenta una vez después de 300ms.
================================================================ */
function inicializarLucide() {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  } else {
    // Reintento por si el CDN aún no cargó cuando se dispara DOMContentLoaded
    setTimeout(() => {
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }, 300);
  }
}


/* ================================================================
   MÓDULO 2 — THEME TOGGLE (dark/light con persistencia)
   Respeta prefers-color-scheme inicial, guarda elección en localStorage
   y actualiza meta theme-color dinámicamente para la barra del navegador.
================================================================ */
function inicializarTemaToggle() {
  const toggle = document.getElementById('theme-toggle');
  const html   = document.documentElement;
  if (!toggle) return;

  const STORAGE_KEY = 'lataste-theme';

  // Leer tema guardado o usar preferencia del sistema como fallback
  function obtenerTemaInicial() {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado === 'dark' || guardado === 'light') return guardado;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  // Aplica el tema al atributo data-theme del <html>
  function aplicarTema(tema) {
    html.setAttribute('data-theme', tema);
    // Actualizar meta theme-color para cambiar el color de la barra del navegador móvil
    const metaTheme = document.querySelector('meta[name="theme-color"]:not([media])')
      || document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', tema === 'dark' ? '#05080F' : '#F8FAFC');
    }
  }

  // Aplicar tema inicial al cargar
  const temaInicial = obtenerTemaInicial();
  aplicarTema(temaInicial);

  // Alternar tema al hacer clic
  toggle.addEventListener('click', () => {
    const temaActual = html.getAttribute('data-theme') || 'dark';
    const nuevoTema  = temaActual === 'dark' ? 'light' : 'dark';
    aplicarTema(nuevoTema);
    localStorage.setItem(STORAGE_KEY, nuevoTema);

    // Animación de rotación en el botón
    toggle.style.transform = 'rotate(360deg)';
    setTimeout(() => { toggle.style.transform = ''; }, 500);
  });

  // Escuchar cambios del sistema si el usuario NO ha elegido manualmente
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      aplicarTema(e.matches ? 'light' : 'dark');
    }
  });
}


/* ================================================================
   MÓDULO 3 — SCROLL PROGRESS BAR
   Barra superior que crece horizontalmente según el avance del scroll.
================================================================ */
function inicializarScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  let ticking = false;

  function actualizar() {
    const total  = document.documentElement.scrollHeight - window.innerHeight;
    const actual = window.scrollY;
    const porcentaje = total > 0 ? (actual / total) * 100 : 0;
    bar.style.width = porcentaje + '%';
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(actualizar);
      ticking = true;
    }
  }, { passive: true });

  actualizar();
}


/* ================================================================
   MÓDULO 4 — NAVBAR STICKY
   Añade/quita clase .scrolled según posición de scroll.
================================================================ */
function inicializarNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const UMBRAL = 40;
  let ticking = false;

  function actualizar() {
    navbar.classList.toggle('scrolled', window.scrollY > UMBRAL);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(actualizar);
      ticking = true;
    }
  }, { passive: true });

  actualizar();
}


/* ================================================================
   MÓDULO 5 — MENÚ MOBILE
   Hamburguesa animada + cierre con Escape, click fuera y resize.
================================================================ */
function inicializarMenuMobile() {
  const toggle = document.getElementById('navbar-toggle');
  const menu   = document.getElementById('navbar-menu');
  if (!toggle || !menu) return;

  function cambiarMenu(forzarCierre = false) {
    const abierto = toggle.getAttribute('aria-expanded') === 'true';
    const nuevo   = forzarCierre ? false : !abierto;

    toggle.setAttribute('aria-expanded', String(nuevo));
    menu.classList.toggle('menu-open', nuevo);
    // Bloquear scroll del body cuando el menú está abierto
    document.body.style.overflow = nuevo ? 'hidden' : '';
  }

  toggle.addEventListener('click', () => cambiarMenu());

  // Cerrar al clickear un link del menú
  menu.querySelectorAll('.navbar__link').forEach(link => {
    link.addEventListener('click', () => cambiarMenu(true));
  });

  // Cerrar al clickear fuera de la navbar
  document.addEventListener('click', (e) => {
    const nav = document.getElementById('navbar');
    if (nav && !nav.contains(e.target) && toggle.getAttribute('aria-expanded') === 'true') {
      cambiarMenu(true);
    }
  });

  // Cerrar con tecla Escape (accesibilidad)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      cambiarMenu(true);
      toggle.focus();
    }
  });

  // Cerrar al pasar a resolución desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) cambiarMenu(true);
  });
}


/* ================================================================
   MÓDULO 6 — SMOOTH SCROLL
   Navegación suave entre anclas, compensando altura del navbar.
================================================================ */
function inicializarSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');

      // Si el href es solo "#", ir al tope
      if (href === '#') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const destino = document.querySelector(href);
      if (!destino) return;

      e.preventDefault();

      // Leer altura del navbar desde la variable CSS (responsive automático)
      const navH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-h')
      ) || 84;

      const pos = destino.getBoundingClientRect().top + window.scrollY - navH - 20;

      window.scrollTo({ top: pos, behavior: 'smooth' });

      // Actualizar URL sin recargar
      if (history.pushState) history.pushState(null, null, href);
    });
  });
}


/* ================================================================
   MÓDULO 7 — SCROLL REVEAL
   Aplica .reveal + IntersectionObserver para fade-up al entrar al viewport.
   Stagger automático entre elementos vecinos.
================================================================ */
function inicializarScrollReveal() {
  const SELECTORES = [
    '.trust__item',
    '.service-card',
    '.bento__cell',
    '.testimonial',
    '.contact-form',
    '.contact-info',
    '.section-header',
    '.trust__header',
    '.marquee',
    '.footer__top',
  ].join(', ');

  const elementos = document.querySelectorAll(SELECTORES);
  elementos.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada, i) => {
      if (entrada.isIntersecting) {
        // Stagger: retraso progresivo entre elementos
        setTimeout(() => {
          entrada.target.classList.add('visible');
        }, i * 60);
        observer.unobserve(entrada.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -50px 0px',
  });

  elementos.forEach(el => observer.observe(el));
}


/* ================================================================
   MÓDULO 8 — CONTADORES ANIMADOS (trust bar)
   Anima desde 0 hasta el data-target con easing cuadrático.
   Se activa solo cuando la sección entra al viewport.
================================================================ */
function inicializarContadores() {
  const contadores = document.querySelectorAll('.trust__number[data-target]');
  if (!contadores.length) return;

  let yaAnimado = false;

  // Función de easing — desacelera al final para sensación natural
  function easeOutQuad(t) { return t * (2 - t); }

  function animarContador(el) {
    const objetivo = parseInt(el.dataset.target, 10);
    const prefijo  = el.dataset.prefix ?? '';
    const sufijo   = el.dataset.suffix ?? '';
    const duracion = 2000;
    let inicio = null;

    function paso(timestamp) {
      if (!inicio) inicio = timestamp;
      const progreso = Math.min((timestamp - inicio) / duracion, 1);
      const valor = Math.round(easeOutQuad(progreso) * objetivo);

      el.textContent = prefijo + valor + sufijo;

      if (progreso < 1) {
        requestAnimationFrame(paso);
      } else {
        el.textContent = prefijo + objetivo + sufijo;
      }
    }

    requestAnimationFrame(paso);
  }

  const seccion = document.getElementById('estadisticas');
  if (!seccion) return;

  const observer = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting && !yaAnimado) {
        yaAnimado = true;
        setTimeout(() => {
          contadores.forEach((c, i) => {
            // Stagger entre contadores — 120ms de diferencia
            setTimeout(() => animarContador(c), i * 120);
          });
        }, 200);
        observer.unobserve(seccion);
      }
    });
  }, { threshold: 0.3 });

  observer.observe(seccion);
}


/* ================================================================
   MÓDULO 9 — CONTADORES INLINE (hero dashboard)
   Anima números pequeños dentro del dashboard del hero.
================================================================ */
function inicializarContadoresInline() {
  const contadores = document.querySelectorAll('.counter-inline[data-value]');
  if (!contadores.length) return;

  function animar(el, retraso = 0) {
    const objetivo = parseInt(el.dataset.value, 10);
    const duracion = 1600;

    setTimeout(() => {
      let inicio = null;

      function paso(timestamp) {
        if (!inicio) inicio = timestamp;
        const progreso = Math.min((timestamp - inicio) / duracion, 1);
        // Ease-out cúbico para sensación más fluida
        const ease = 1 - Math.pow(1 - progreso, 3);
        const valor = Math.round(ease * objetivo);
        el.textContent = valor;
        if (progreso < 1) requestAnimationFrame(paso);
        else el.textContent = objetivo;
      }

      requestAnimationFrame(paso);
    }, retraso);
  }

  const hero = document.getElementById('home');
  if (!hero) return;

  let animado = false;
  const observer = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting && !animado) {
        animado = true;
        contadores.forEach((c, i) => animar(c, 800 + i * 200));
        observer.unobserve(hero);
      }
    });
  }, { threshold: 0.3 });

  observer.observe(hero);
}


/* ================================================================
   MÓDULO 10 — SPOTLIGHT CURSOR EN HERO
   Radial gradient dorado que sigue al cursor (solo desktop).
   Usa interpolación lineal (lerp) para movimiento suave.
================================================================ */
function inicializarSpotlightHero() {
  const hero      = document.getElementById('home');
  const spotlight = document.getElementById('hero-spotlight');
  if (!hero || !spotlight) return;

  // Desactivar en dispositivos táctiles
  const esTactil = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (esTactil) return;

  // Respetar preferencia de reducir movimiento
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;
  let dentroDelHero = false;
  let rafId = null;

  function onMove(e) {
    const rect = hero.getBoundingClientRect();
    targetX = e.clientX - rect.left;
    targetY = e.clientY - rect.top;
  }

  function onEnter() {
    dentroDelHero = true;
    hero.classList.add('spotlight-active');
    if (!rafId) animar();
  }

  function onLeave() {
    dentroDelHero = false;
    hero.classList.remove('spotlight-active');
  }

  function animar() {
    if (!dentroDelHero) {
      rafId = null;
      return;
    }
    // Interpolación lineal — el spotlight "persigue" al cursor suavemente
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    spotlight.style.left = currentX + 'px';
    spotlight.style.top  = currentY + 'px';
    rafId = requestAnimationFrame(animar);
  }

  hero.addEventListener('mousemove', onMove);
  hero.addEventListener('mouseenter', onEnter);
  hero.addEventListener('mouseleave', onLeave);
}


/* ================================================================
   MÓDULO 11 — MAGNETIC BUTTONS
   Los botones .btn--magnetic siguen sutilmente el cursor.
   Desactivado en táctil y con reduced-motion.
================================================================ */
function inicializarMagneticButtons() {
  const esTactil = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (esTactil) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const botones = document.querySelectorAll('.btn--magnetic');
  if (!botones.length) return;

  const FUERZA = 0.25; // 0 = nada, 1 = mucho desplazamiento

  botones.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width  / 2;
      const y = e.clientY - rect.top  - rect.height / 2;
      btn.style.transform = `translate(${x * FUERZA}px, ${y * FUERZA}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}


/* ================================================================
   MÓDULO 12 — TILT 3D EN CARDS DE SERVICIOS
   Efecto de inclinación 3D al pasar el cursor sobre las tarjetas
   con atributo data-tilt.
================================================================ */
function inicializarTiltCards() {
  const esTactil = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (esTactil) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = document.querySelectorAll('[data-tilt]');
  if (!cards.length) return;

  const MAX_TILT = 6; // grados máximos de inclinación

  cards.forEach(card => {
    card.style.transformStyle = 'preserve-3d';

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;   // 0 → 1
      const y = (e.clientY - rect.top)  / rect.height;  // 0 → 1

      const rotY =  (x - 0.5) * 2 * MAX_TILT;  // Eje Y (horizontal)
      const rotX = -(y - 0.5) * 2 * MAX_TILT;  // Eje X (vertical, invertido)

      card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}


/* ================================================================
   MÓDULO 13 — FORMULARIO DE CONTACTO
   Validación tiempo real + Formspree + estados visuales.
   Floating labels gestionadas con :placeholder-shown en CSS.
================================================================ */
function inicializarFormulario() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const btnSubmit = document.getElementById('submit-btn');
  const divExito  = document.getElementById('form-success');
  const divError  = document.getElementById('form-error-msg');

  // Reglas de validación por campo
  const reglas = {
    nombre: {
      validar: (v) => v.trim().length >= 3,
      mensaje: 'Ingresa tu nombre completo (mínimo 3 caracteres).',
    },
    email: {
      validar: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      mensaje: 'Ingresa un correo electrónico válido.',
    },
    celular: {
      validar: (v) => /^[\d\s\+\-\(\)]{7,15}$/.test(v.trim()),
      mensaje: 'Ingresa un número de celular válido.',
    },
    mensaje: {
      validar: (v) => v.trim().length >= 20,
      mensaje: 'El mensaje debe tener al menos 20 caracteres.',
    },
  };

  function mostrarError(campo, mensaje) {
    const input = form.querySelector(`#${campo}`);
    const err   = form.querySelector(`#${campo}-error`);
    if (!input) return;
    input.classList.add('invalid');
    input.classList.remove('valid');
    if (err) err.textContent = mensaje;
  }

  function limpiarError(campo) {
    const input = form.querySelector(`#${campo}`);
    const err   = form.querySelector(`#${campo}-error`);
    if (!input) return;
    input.classList.remove('invalid');
    input.classList.add('valid');
    if (err) err.textContent = '';
  }

  function validarCampo(campo) {
    const input = form.querySelector(`#${campo}`);
    if (!input) return true;
    const regla = reglas[campo];
    if (!regla) return true;

    if (!regla.validar(input.value)) {
      mostrarError(campo, regla.mensaje);
      return false;
    }
    limpiarError(campo);
    return true;
  }

  // Validación al perder foco + limpieza al escribir
  Object.keys(reglas).forEach(campo => {
    const input = form.querySelector(`#${campo}`);
    if (!input) return;

    input.addEventListener('blur', () => {
      // Solo validar si hay algo escrito — no molestar con campos vacíos
      if (input.value.trim() !== '') validarCampo(campo);
    });

    input.addEventListener('input', () => {
      // Si ya estaba marcado como inválido, re-validar al escribir
      if (input.classList.contains('invalid')) validarCampo(campo);
    });
  });

  function validarTodo() {
    let ok = true;
    Object.keys(reglas).forEach(c => { if (!validarCampo(c)) ok = false; });
    return ok;
  }

  function setEstadoBoton(estado) {
    if (!btnSubmit) return;
    const texto = btnSubmit.querySelector('.btn__text');
    const estados = {
      enviando: { t: 'Enviando...',     dis: true  },
      exito:    { t: '¡Enviado!',       dis: true  },
      error:    { t: 'Reintentar',      dis: false },
      inicial:  { t: 'Enviar mensaje',  dis: false },
    };
    const cfg = estados[estado] || estados.inicial;
    if (texto) texto.textContent = cfg.t;
    btnSubmit.disabled = cfg.dis;
    btnSubmit.style.opacity = cfg.dis ? '0.7' : '1';
  }

  function ocultarFeedback() {
    if (divExito) divExito.hidden = true;
    if (divError) divError.hidden = true;
  }

  // Envío del formulario
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    ocultarFeedback();

    if (!validarTodo()) {
      // Hacer scroll al primer campo inválido
      const primerInvalido = form.querySelector('.invalid');
      if (primerInvalido) {
        primerInvalido.scrollIntoView({ behavior: 'smooth', block: 'center' });
        primerInvalido.focus();
      }
      return;
    }

    setEstadoBoton('enviando');

    try {
      const datos = new FormData(form);
      const respuesta = await fetch(form.action, {
        method: 'POST',
        body: datos,
        headers: { 'Accept': 'application/json' },
      });

      if (respuesta.ok) {
        // Éxito: mostrar confirmación, limpiar, reset botón
        setEstadoBoton('exito');
        if (divExito) {
          divExito.hidden = false;
          divExito.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        form.reset();
        form.querySelectorAll('.form-input').forEach(i => {
          i.classList.remove('valid', 'invalid');
        });

        // Volver al estado inicial después de 5 segundos
        setTimeout(() => {
          setEstadoBoton('inicial');
          ocultarFeedback();
        }, 5000);
      } else {
        throw new Error(`HTTP ${respuesta.status}`);
      }
    } catch (err) {
      console.error('[Lataste] Error al enviar:', err);
      setEstadoBoton('error');
      if (divError) {
        divError.hidden = false;
        divError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });
}


/* ================================================================
   MÓDULO 14 — BOTÓN SCROLL-TO-TOP
   Aparece cuando el usuario baja más de 400px.
================================================================ */
function inicializarScrollTop() {
  const btn = document.getElementById('scroll-top');
  if (!btn) return;

  const UMBRAL = 400;
  let ticking = false;

  function actualizar() {
    btn.classList.toggle('visible', window.scrollY > UMBRAL);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(actualizar);
      ticking = true;
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  actualizar();
}


/* ================================================================
   MÓDULO 15 — AÑO DINÁMICO
   Actualiza el año del copyright en el footer automáticamente.
================================================================ */
function inicializarAnioDinamico() {
  const span = document.getElementById('footer-year');
  if (span) span.textContent = new Date().getFullYear();
}