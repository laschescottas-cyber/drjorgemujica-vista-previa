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

  // Encabezado con fondo al bajar. En el celular se esconde al bajar y vuelve al subir, junto con el botón de consulta.
  const flotante = $('.flotante'), cierre = $('.cierre');
  let antes = scrollY;
  const mirar = () => {
    const y = scrollY, d = y - antes;
    cabeza.classList.toggle('fondo', y > innerHeight * 0.55);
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
