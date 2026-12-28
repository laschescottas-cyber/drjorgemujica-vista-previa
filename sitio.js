(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

  // Menú
  const menu = $('dialog'), abrir = $('.abrir');
  abrir.addEventListener('click', () => menu.showModal());
  menu.addEventListener('click', (e) => e.target.closest('a,button') && menu.close());

  // Encabezado: se esconde al bajar y vuelve al subir
  const cabeza = $('.cabeza'), flotante = $('.flotante'), portada = $('.portada'), sedes = $('.sedes');
  const angosta = matchMedia('(max-width:900px)');
  let antes = 0;
  addEventListener('scroll', () => {
    const y = scrollY, pasada = y > innerHeight * 0.75;
    cabeza.classList.toggle('fondo', pasada);
    // En el celular el botón se esconde al bajar, para no tapar la lectura, y vuelve al subir
    const libre = pasada && portada.getBoundingClientRect().bottom < innerHeight * 0.3 && sedes.getBoundingClientRect().top > innerHeight;
    if (!libre) flotante.classList.remove('ver');
    else if (!angosta.matches || y < antes - 6) flotante.classList.add('ver');
    else if (y > antes + 6) flotante.classList.remove('ver');
    if (Math.abs(y - antes) > 6 || !pasada) { cabeza.classList.toggle('arriba', y > 120 && y > antes); antes = y; }
  }, { passive: true });

  // Especialidades: un panel abierto por vez
  const paneles = $$('.panel'), grande = matchMedia('(min-width:901px)');
  const mostrar = (p) => paneles.forEach((x) => {
    const si = x === p;
    x.classList.toggle('abierto', si);
    x.querySelector('button').setAttribute('aria-expanded', si);
  });
  paneles.forEach((p) => {
    p.querySelector('button').addEventListener('click', () => mostrar(!grande.matches && p.classList.contains('abierto') ? null : p));
    let espera;
    p.addEventListener('pointerenter', (e) => { if (grande.matches && e.pointerType === 'mouse') espera = setTimeout(mostrar, 160, p); });
    p.addEventListener('pointerleave', () => clearTimeout(espera));
  });

  // Procedimientos: cada tarjeta despliega su ficha debajo de la grilla; una sola abierta por vez
  const fichas = $$('.ficha'), tarjetas = $$('[data-ficha]');
  const abrirFicha = (id, { alternar = false, mover = false } = {}) => {
    const ficha = document.getElementById(id);
    if (!ficha) return;
    const estaba = !ficha.hidden;
    fichas.forEach((x) => { x.hidden = true; });
    tarjetas.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (estaba && alternar) return;
    ficha.hidden = false;
    document.querySelector(`[data-ficha="${id}"]`)?.setAttribute('aria-expanded', 'true');
    if (mover || alternar) ficha.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };
  tarjetas.forEach((b) => b.addEventListener('click', () => abrirFicha(b.dataset.ficha, { alternar: true })));
  $$('.detalle li a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); abrirFicha(a.hash.slice(1), { mover: true }); }));
  const desdeHash = () => { if (/^#ficha-/.test(location.hash)) abrirFicha(location.hash.slice(1), { mover: true }); };
  addEventListener('hashchange', desdeHash);
  desdeHash();

  // Formulario: arma el mensaje y lo abre en WhatsApp. No guarda ni envía datos a otro lado.
  const f = $('form'), aviso = $('#estado');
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
