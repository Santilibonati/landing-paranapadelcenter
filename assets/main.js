(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement;
  const limitar = (n, a, b) => Math.min(b, Math.max(a, n));

  /* ---------- Aviso del club ----------
     Poner activo: true para mostrar la franja arriba de todo. */
  const AVISO = { activo: false, texto: 'Estamos recuperándonos de la tormenta. Volveremos más fuertes que nunca.' };
  if (AVISO.activo) { const a = $('.aviso'); a.textContent = AVISO.texto; a.hidden = false; }

  /* ---------- Cortina de entrada ---------- */
  const MINIMO = quieto ? 300 : 2700;
  const levantar = () => setTimeout(() => {
    raiz.classList.remove('cargando');
    setTimeout(() => $('.cortina')?.remove(), 1400);
  }, Math.max(0, MINIMO - performance.now()));
  if (document.readyState === 'complete') levantar();
  else { addEventListener('load', levantar, { once: true }); setTimeout(levantar, 5000); }

  /* ---------- Menú ---------- */
  const barra = $('.barra'), menu = $('.menu'), hamb = $('.hamburguesa');
  const abrir = si => { menu.classList.toggle('abierto', si); hamb.setAttribute('aria-expanded', si); hamb.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú'); };
  hamb.addEventListener('click', () => abrir(!menu.classList.contains('abierto')));
  menu.addEventListener('click', () => abrir(false));
  addEventListener('keydown', e => e.key === 'Escape' && abrir(false));

  /* ---------- Títulos que entran ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.plano h2, .turnos h2, .clases h2, .clases figure, .clases__datos, .peloteo h2, .bar h2, .bar li, .pie h2').forEach(el => {
    el.classList.add('sube'); io.observe(el);
  });

  /* ---------- Visor de canchas ---------- */
  const TEXTOS = [
    'Sin postes en el medio del vidrio: la pelota se ve siempre, y el partido también.',
    'Las canchas van en fila y el pasillo las recorre de punta a punta.',
    'Entrás, saludás en el mostrador y ya estás viendo quién juega.'
  ];
  const vistas = $$('.visor > img'), minis = $$('.minis button');
  minis.forEach((b, i) => b.addEventListener('click', () => {
    if (vistas[i].classList.contains('activa')) return;
    vistas.forEach(v => { v.classList.toggle('previa', v.classList.contains('activa')); v.classList.remove('activa'); });
    vistas[i].classList.remove('previa');
    void vistas[i].offsetWidth;
    vistas[i].classList.add('activa');
    minis.forEach((m, j) => m.setAttribute('aria-pressed', i === j));
    $('.visor__texto').textContent = TEXTOS[i];
  }));

  /* ---------- Plano ---------- */
  const maqueta = $('.maqueta'), zonas = $$('.plano li button');
  zonas.forEach(b => ['click', 'pointerenter'].forEach(ev => b.addEventListener(ev, () => {
    maqueta.dataset.zona = b.dataset.zona;
    zonas.forEach(z => z.setAttribute('aria-pressed', z === b));
  })));

  /* ---------- Movimiento con el scroll ---------- */
  const tira = $('.cinta__tira'); tira.innerHTML += tira.innerHTML + tira.innerHTML;
  const remate = $('.remate'), pelota = $('.remate__pelota'), foto = $('.remate__foto'), lima = $('.remate__lima'), palabras = $$('.remate__frase span');
  const fachada = $('.portada__fachada'), pelotaClases = $('.clases__pelota');
  let yAntes = scrollY, corrida = 0, impulso = 0, mx = 0, mxs = 0, tAntes = performance.now();
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mx = e.clientX / innerWidth - .5; }, { passive: true });

  const cuadro = t => {
    const dt = Math.min(50, t - tAntes) / 16.7; tAntes = t;
    const y = scrollY, H = innerHeight, W = innerWidth, dy = y - yAntes;
    if (Math.abs(dy) > 3) barra.classList.toggle('oculta', dy > 0 && y > H * .6 && !menu.classList.contains('abierto'));
    barra.classList.toggle('pegada', y > 40);
    yAntes = y;
    if (!quieto) {
      mxs += (mx - mxs) * .07 * dt;
      impulso += (limitar(dy, -60, 60) - impulso) * .1 * dt;
      corrida = (corrida + (1.3 + Math.abs(impulso) * .5) * dt) % (tira.scrollWidth / 3);
      tira.style.transform = `translateX(${-corrida}px)`;
      if (y < H * 1.2) {
        fachada.style.transform = `translate(${mxs * -22}px, ${y * .22}px)`;
      }
      const m = maqueta.getBoundingClientRect();
      if (m.bottom > 0 && m.top < H) maqueta.style.setProperty('--giro', `${-50 + limitar(1 - m.top / H, 0, 1.6) * 18 + mxs * 16}deg`);
      pelotaClases.style.setProperty('--giro', `${y * .35}deg`);

      const r = remate.getBoundingClientRect();
      if (r.top < H && r.bottom > 0) {
        const p = limitar(-r.top / (r.height - H), 0, 1);
        const angosto = W < 760;
        // sale de la paleta, pasa por arriba y se viene encima de la cámara
        const x0 = W * (angosto ? .16 : .5), y0 = -80, x1 = W * .5, y1 = H * .5;
        const q = limitar((p - .12) / .68, 0, 1), k = q * q * q;
        const esc = .55 + k * (Math.hypot(W, H) / 120 * 1.15);
        const px = x0 + (x1 - x0) * q, py = y0 + (y1 - y0) * q + Math.sin(q * Math.PI) * H * .12;
        pelota.style.transform = `translate(${px - 60}px, ${py - 60}px) scale(${esc}) rotate(${q * 260}deg)`;
        lima.style.opacity = limitar((p - .72) / .1, 0, 1);
        foto.style.setProperty('--zoom', 1 + p * .18);
        palabras.forEach((s, i) => { const e = limitar(((r.top < 0 ? p : 0) + (H - r.top) / H * .5 - .3 - i * .08) / .2, 0, 1); s.style.transform = `translateX(${(1 - e) * (i % 2 ? 40 : -40)}vw)`; s.style.opacity = e; });
      }
      pelotear(dt);
    }
    requestAnimationFrame(cuadro);
  };

  /* ---------- Peloteo ---------- */
  const cancha = $('.peloteo'), bola = $('.peloteo__pelota'), sombra = $('.peloteo__sombra'), cuenta = $('.peloteo output'), marca = $('.peloteo small b');
  let record = 0; try { record = +localStorage.getItem('ppc-record') || 0; } catch {}
  marca.textContent = record;
  const b = { x: null, y: 0, vx: 0, vy: 0, a: 0, va: 0, viva: false, n: 0 };
  let visible = false;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cancha);
  function pelotear(dt) {
    if (!visible) return;
    const W = cancha.clientWidth, H = cancha.clientHeight, d = bola.offsetWidth, piso = H - d - 24;
    if (b.x === null) { b.x = W * .42; b.y = piso * .3; }
    b.vy += .42 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
    if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx) * .85; } else if (b.x > W - d) { b.x = W - d; b.vx = -Math.abs(b.vx) * .85; }
    if (b.y < -d * .3) { b.y = -d * .3; b.vy = Math.abs(b.vy) * .4; }
    if (b.y > piso) {
      b.y = piso; b.vy *= -.68; b.vx *= .9; b.va = b.vx * .8;
      if (b.viva) { b.viva = false; b.n = 0; cancha.classList.remove('jugando'); }
      if (Math.abs(b.vy) < 1.2) b.vy = 0;
    }
    bola.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${b.a}deg)`;
    const alto = limitar(1 - (piso - b.y) / H, .2, 1);
    sombra.style.transform = `translateX(${b.x}px) scale(${alto})`; sombra.style.opacity = alto * .7;
  }
  const pegar = lado => {
    if (quieto) return;
    if (!b.viva) { b.viva = true; b.n = 0; cancha.classList.add('jugando'); }
    b.vy = -limitar(cancha.clientHeight / 52, 11, 16); b.vx = limitar(b.vx * .3 - lado * 9 + (Math.random() - .5) * 4, -10, 10); b.va = b.vx * 1.3;
    cuenta.textContent = ++b.n;
    if (b.n > record) { record = b.n; marca.textContent = record; try { localStorage.setItem('ppc-record', record); } catch {} }
  };
  bola.addEventListener('pointerdown', e => { const r = bola.getBoundingClientRect(); pegar((e.clientX - r.left) / r.width - .5); });
  bola.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) pegar(0); } });
  requestAnimationFrame(cuadro);

  /* ---------- Armador de turnos ----------
     PlayWith no acepta el día por link, así que la elección viaja en el mensaje de WhatsApp. */
  const CERRADO = [0]; // 0 = domingo
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const form = $('.tablero'), lista = $('.dias__lista');
  const hoy = new Date(Date.now() - 3 * 3600e3); // Argentina: UTC-3 todo el año
  const pintarDias = () => {
    const fijo = form.modo.value === 'fijo';
    const dias = fijo ? [1, 2, 3, 4, 5, 6, 0].map(d => ({ d, valor: `los ${DIAS[d]}${/s$/.test(DIAS[d]) ? '' : 's'}`, arriba: '', grande: DIAS[d].slice(0, 3) }))
      : Array.from({ length: 7 }, (_, i) => { const f = new Date(+hoy + i * 864e5), d = f.getUTCDay(); return { d, valor: `el ${DIAS[d]} ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]}`, arriba: i ? DIAS[d].slice(0, 3) : 'hoy', grande: f.getUTCDate() }; });
    const elegido = dias.findIndex((x, i) => !CERRADO.includes(x.d) && (fijo || i > 0));
    lista.innerHTML = dias.map((x, i) => { const no = CERRADO.includes(x.d); return `<label><input type="radio" name="dia" value="${x.valor}" aria-label="${x.valor}${no ? ', cerrado' : ''}"${no ? ' disabled' : ''}${i === elegido ? ' checked' : ''}><span>${x.arriba}<b>${x.grande}</b>${no ? '<small>cerrado</small>' : ''}</span></label>`; }).join('');
  };
  const resumir = () => {
    const fijo = form.modo.value === 'fijo', cuando = `${form.dia.value} ${form.franja.value}`;
    $('.resumen__frase').innerHTML = `${fijo ? 'Cancha fija' : 'Jugás'} <em>${cuando}</em>.`;
    $('#wsp-turno').href = 'https://wa.me/5493434646816?text=' + encodeURIComponent(`¡Hola! Quiero ${fijo ? 'un turno fijo' : 'reservar una cancha'} ${cuando}. ¿Qué horarios tienen?`);
  };
  form.addEventListener('change', e => { if (e.target.name === 'modo') pintarDias(); resumir(); });
  pintarDias(); resumir();
})();
