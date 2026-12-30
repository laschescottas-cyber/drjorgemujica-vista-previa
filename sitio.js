(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const angosta = matchMedia('(max-width:900px)');

  // Menú del celular
  const menu = $('dialog');
  $('.abrir').addEventListener('click', () => menu.showModal());
  menu.addEventListener('click', (e) => e.target.closest('a,.cerrar') && menu.close());
  angosta.addEventListener('change', () => menu.open && menu.close());

  // Menú de procedimientos en pantallas grandes: se abre al pasar el mouse o con clic, y se cierra con Escape o afuera
  const cabeza = $('.cabeza'), mega = $('#mega'), boton = $('[aria-controls=mega]');
  let espera;
  const abrir = (si) => {
    clearTimeout(espera);
    mega.hidden = !si;
    boton.setAttribute('aria-expanded', si);
    cabeza.classList.toggle('abierta', si);
  };
  let porMouse = 0;
  boton.addEventListener('click', () => { if (Date.now() - porMouse > 500) abrir(mega.hidden); });
  boton.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(espera); espera = setTimeout(() => { if (mega.hidden) porMouse = Date.now(); abrir(true); }, 110); } });
  cabeza.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(espera); espera = setTimeout(abrir, 260, false); } });
  mega.addEventListener('pointerenter', () => clearTimeout(espera));
  $$('.barra a').forEach((a) => a.addEventListener('pointerenter', () => { clearTimeout(espera); espera = setTimeout(abrir, 160, false); }));
  mega.addEventListener('click', (e) => e.target.closest('a') && abrir(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mega.hidden) { abrir(false); boton.focus(); } });
  document.addEventListener('click', (e) => { if (!mega.hidden && !cabeza.contains(e.target)) abrir(false); });
  cabeza.addEventListener('focusout', (e) => { if (!mega.hidden && e.relatedTarget && !cabeza.contains(e.relatedTarget)) abrir(false); });

  // Encabezado con fondo desde el primer píxel; en el inicio, el nombre chico aparece cuando el grande ya no se ve. En el celular se esconde al bajar y vuelve al subir, junto con el botón de consulta.
  const flotante = $('.flotante'), cierre = $('.cierre'), nombre = $('.portada h1');
  let antes = scrollY;
  const mirar = () => {
    const y = scrollY, d = y - antes;
    cabeza.classList.toggle('fondo', y > 0);
    if (nombre) cabeza.classList.toggle('con-firma', nombre.getBoundingClientRect().bottom < cabeza.offsetHeight);
    if (angosta.matches && Math.abs(d) > 6) {
      cabeza.classList.toggle('arriba', y > 120 && d > 0);
      flotante?.classList.toggle('ver', d < 0 && y > innerHeight * 0.8 && cierre.getBoundingClientRect().top > innerHeight);
    }
    if (Math.abs(d) > 6) antes = y;
  };
  addEventListener('scroll', mirar, { passive: true });
  mirar();

  // Categorías del inicio: la foto acompaña a la categoría señalada
  const cats = $$('.indice li');
  cats.forEach((li) => ['pointerenter', 'focusin'].forEach((t) => li.addEventListener(t, () => cats.forEach((x) => x.classList.toggle('activa', x === li)))));

  // Aparición al bajar: solo se ocultan los bloques que todavía no se ven, y las clases se sacan al terminar
  const grupo = 'h2,h3,p,li,dl>div,figure,form,iframe,.enlace,.boton,.caso';
  const bloques = $$('main :is(' + grupo + ')').filter((e) => !e.closest('.portada,.apertura,.claves,.titulo-p,.contacto,.ficha-dr')
    && !e.parentElement.closest('li,dl>div,.caso,figure') && e.getBoundingClientRect().top > innerHeight * 0.92);
  const ojo = new IntersectionObserver((vistos) => {
    const orden = new Map();
    vistos.forEach(({ isIntersecting, boundingClientRect: { top }, target: e }) => {
      if (!isIntersecting && top > 0) return;
      const n = orden.get(e.parentElement) ?? 0;
      orden.set(e.parentElement, n + 1);
      e.style.setProperty('--t', `${Math.min(n * 0.11, 0.7)}s`);
      e.classList.add('visto');
      ojo.unobserve(e);
      setTimeout(() => { e.classList.remove('anima', 'visto', 'quieto'); e.style.removeProperty('--t'); }, 2700);
    });
  }, { rootMargin: '0px 0px -7% 0px' });
  bloques.forEach((e) => { e.classList.add('anima'); if (e.closest('.indice ul')) e.classList.add('quieto'); ojo.observe(e); });

  // Fotos que acompañan al cursor y luz suave en el cierre
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const seguir = (zona, mover, salir) => {
      let pedido = 0;
      zona.addEventListener('pointermove', (e) => {
        cancelAnimationFrame(pedido);
        pedido = requestAnimationFrame(() => {
          const r = zona.getBoundingClientRect();
          mover((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        });
      }, { passive: true });
      zona.addEventListener('pointerleave', () => { cancelAnimationFrame(pedido); salir(); });
    };
    const derivar = (zona, foto, px) => {
      if (!zona || !foto) return;
      foto.classList.add('deriva');
      const poner = (x, y) => { foto.style.setProperty('--dx', `${x}px`); foto.style.setProperty('--dy', `${y}px`); };
      seguir(zona, (x, y) => poner(((0.5 - x) * px).toFixed(1), ((0.5 - y) * px).toFixed(1)), () => poner(0, 0));
    };
    derivar($('.portada'), $('.portada picture'), 36);
    derivar($('.ficha-dr'), $('.ficha-dr figure'), 30);
    $$('.apertura>figure,.cat>figure,.reconstructiva>figure').forEach((f) => derivar(f, f, 32));
    if (cierre) seguir(cierre, (x, y) => { cierre.style.setProperty('--gx', `${x * 100}%`); cierre.style.setProperty('--gy', `${y * 100}%`); }, () => { cierre.style.removeProperty('--gx'); cierre.style.removeProperty('--gy'); });
  }

  // Formulario: arma el mensaje y lo abre en WhatsApp. No guarda ni envía datos a otro lado.
  const f = $('form');
  if (!f) return;
  const aviso = $('#estado');
  const pedido = new URLSearchParams(location.search).get('motivo');
  const opcion = pedido && [...f.elements.motivo.options].find((o) => o.dataset.id === pedido);
  if (opcion) opcion.selected = true;
  const error = (campo, texto) => {
    campo.setAttribute('aria-invalid', !!texto);
    $('#' + campo.id + '-error').textContent = texto;
    return !!texto;
  };
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const { nombre, mensaje, motivo, modalidad } = f.elements;
    const a = error(nombre, nombre.value.trim() ? '' : 'Escribí tu nombre.');
    const b = error(mensaje, mensaje.value.trim() ? '' : 'Escribí tu consulta.');
    if (a || b) { (a ? nombre : mensaje).focus(); aviso.textContent = ''; return; }
    const texto = `Hola, doctor. Soy ${nombre.value.trim()}.\nMotivo: ${motivo.value}\nModalidad: ${modalidad.value}\n\n${mensaje.value.trim()}`;
    const link = document.createElement('a');
    link.href = `https://wa.me/${f.dataset.numero}?text=${encodeURIComponent(texto)}`;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Abrir WhatsApp';
    aviso.replaceChildren(link);
    link.click();
  });
  f.addEventListener('input', (e) => e.target.getAttribute('aria-invalid') === 'true' && error(e.target, ''));
})();
