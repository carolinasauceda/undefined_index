// Menú móvil
const toggle = document.querySelector('.nav-toggle');
const menu = document.getElementById('menu');

if (toggle && menu) {
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? 'Abrir menú' : 'Cerrar menú');
    menu.classList.toggle('open', !open);
  });

  menu.querySelectorAll('a').forEach((link) =>
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
    })
  );
}

// Animación de aparición al hacer scroll
const targets = document.querySelectorAll('.service-card, .experience-grid li, .local-list li, .steps li, .section-head, .faq details, .contact-form');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
}

// ---------------------------------------------------------
// Correo protegido: se arma aquí para que no aparezca en el HTML
// ---------------------------------------------------------
let contactEmail = '';
document.querySelectorAll('.js-email').forEach((link) => {
  contactEmail = `${link.dataset.u}@${link.dataset.d}`;
  link.href = `mailto:${contactEmail}`;
  link.textContent = contactEmail;
});

// ---------------------------------------------------------
// Formulario de contacto con protección anti-spam
// ---------------------------------------------------------
const form = document.getElementById('contact-form');
if (form) {
  const status = form.querySelector('.form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const loadedAt = Date.now();
  const MIN_SECONDS = 4;          // una persona tarda más que esto en llenar el formulario
  const MAX_LINKS = 2;            // el spam suele traer muchos enlaces
  const COOLDOWN_MS = 60 * 1000;  // evita envíos repetidos seguidos
  const SPAM_WORDS = /\b(viagra|casino|crypto|bitcoin|forex|loan|seo services|backlinks?|porn|xxx)\b/i;

  // El botón se habilita solo cuando hubo interacción real (teclado, ratón o toque)
  submitBtn.disabled = true;
  const enable = () => { submitBtn.disabled = false; };
  ['keydown', 'pointerdown', 'touchstart'].forEach((ev) =>
    form.addEventListener(ev, enable, { once: true, passive: true })
  );

  const showStatus = (msg, type) => {
    status.textContent = msg;
    status.className = `form-status ${type}`;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const nombre = data.get('nombre').trim();
    const correo = data.get('correo').trim();
    const mensaje = data.get('mensaje').trim();

    // 1. Campo trampa: si un bot lo llenó, se descarta en silencio
    if (data.get('_gotcha')) {
      showStatus('¡Gracias! Tu mensaje fue enviado.', 'ok');
      form.reset();
      return;
    }

    // 2. Demasiado rápido para ser una persona
    if ((Date.now() - loadedAt) / 1000 < MIN_SECONDS) {
      showStatus('Parece que fue muy rápido. Revisa tus datos e inténtalo de nuevo.', 'error');
      return;
    }

    // 3. Límite de envíos seguidos
    const last = Number(localStorage.getItem('ui_last_submit') || 0);
    if (Date.now() - last < COOLDOWN_MS) {
      showStatus('Ya recibimos un mensaje tuyo hace un momento. Espera un minuto antes de enviar otro.', 'error');
      return;
    }

    // 4. Validación de campos
    form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
    const invalid = [...form.querySelectorAll('input, textarea')].filter((el) => !el.checkValidity());
    if (invalid.length) {
      invalid.forEach((el) => el.classList.add('invalid'));
      invalid[0].focus();
      showStatus('Por favor completa correctamente los campos marcados.', 'error');
      return;
    }

    // 5. Contenido típico de spam
    const links = (mensaje.match(/https?:\/\/|www\./gi) || []).length;
    if (links > MAX_LINKS || SPAM_WORDS.test(`${nombre} ${mensaje}`) || /https?:\/\//i.test(nombre)) {
      showStatus('Tu mensaje no pudo enviarse. Evita incluir muchos enlaces o escríbenos directamente por correo.', 'error');
      return;
    }

    // Todo bien: abre el correo con el mensaje listo
    localStorage.setItem('ui_last_submit', String(Date.now()));

    // Evento para Google Tag Manager / Analytics (solo envíos válidos, sin datos personales)
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'generate_lead', form_name: 'contacto', service: data.get('servicio') });
    const subject = `Solicitud de ${data.get('servicio')} – ${nombre}`;
    const body = `Nombre: ${nombre}\nCorreo: ${correo}\nServicio: ${data.get('servicio')}\n\n${mensaje}`;
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showStatus('Se abrió tu aplicación de correo con el mensaje listo. Solo presiona "Enviar".', 'ok');
  });
}

// Año actual en el pie de página
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
