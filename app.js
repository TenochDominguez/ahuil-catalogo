{
const CFG = window.AHUIL || { whatsapp: "", rutas: [] };
const CATS = window.CATEGORIAS || [];
const TOYS = window.JUGUETES || [];
const COLORES = ['var(--c0)','var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)'];
const CORTOS = ['Bebés','Princesas','Gabby y más','Vehículos','Superhéroes','Dinos y diversión'];
const byId = new Map(TOYS.map(t => [t.id, t]));
const $ = id => document.getElementById(id);
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LLAVE = 'ahuil-pedido-v1';

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pesos = n => '$' + n.toLocaleString('es-MX');
const visible = n => n.replace(/ \(modelo \d+\)$/, '');
const normal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Estado: carrito {id: {q, modelo}}, día, hora, nombre, punto, nota
let st = { carrito: {}, dia: '', hora: '', horaTexto: '', nombre: '', punto: '', nota: '', cat: -1, busca: '' };
try { const g = JSON.parse(localStorage.getItem(LLAVE) || 'null'); if (g && g.carrito) st = Object.assign(st, g); } catch (e) {}
for (const k of Object.keys(st.carrito)) if (!byId.has(+k)) delete st.carrito[k];

function guardar() {
  try { localStorage.setItem(LLAVE, JSON.stringify(st)); } catch (e) {}
}

// ---------- Precios ----------
function subtotal(t, q) {
  if (t.promo && q >= t.promo.n) return Math.floor(q / t.promo.n) * t.promo.p + (q % t.promo.n) * t.p;
  return t.p * q;
}
function lineas() {
  return Object.entries(st.carrito).map(([id, v]) => ({ t: byId.get(+id), q: v.q, modelo: v.modelo || '' })).filter(l => l.t && l.q > 0);
}
const piezas = () => lineas().reduce((a, l) => a + l.q, 0);
const total = () => lineas().reduce((a, l) => a + subtotal(l.t, l.q), 0);

// ---------- Fechas y rutas ----------
function hoyLocal() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function fechaDe(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const fechaLarga = s => { const d = fechaDe(s); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
function hora12(hhmm) {
  let [h, m] = hhmm.split(':').map(Number);
  const suf = h < 12 ? 'a. m.' : 'p. m.';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${suf}`;
}
function rutasAbiertas() {
  const hoy = hoyLocal();
  return (CFG.rutas || []).filter(r => r.fecha && fechaDe(r.fecha) >= hoy && (!r.desde || horasDe(r).length))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}
function horasDe(r) {
  if (!r.desde) return [];
  const toMin = s => { const [h, m] = (s || '0:0').split(':').map(Number); return h * 60 + m; };
  const out = [], paso = Math.max(10, r.cada || 30);
  const ahora = new Date();
  const esHoy = fechaDe(r.fecha).getTime() === hoyLocal().getTime();
  const minimo = esHoy ? ahora.getHours() * 60 + ahora.getMinutes() + 60 : -1;
  for (let m = toMin(r.desde); m <= toMin(r.hasta); m += paso) {
    if (m < minimo) continue;
    out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return out;
}
const llaveRuta = r => r.fecha + '|' + r.ruta;
const OTRA = 'otra-zona';
const conHorario = r => !!(r && r.desde && !r.sinEntregas);
const pideZona = () => st.dia === OTRA || !!(rutaElegida() || {}).zonaLibre;
function rutaElegida() { return rutasAbiertas().find(r => !r.sinEntregas && llaveRuta(r) === st.dia); }

// ---------- Catálogo ----------
function vitrina() {
  const ids = [39, 59, 92, 97, 36].filter(i => byId.has(i));
  const pos = [[2, 30, -8], [24, 4, 5], [46, 26, -3], [64, 2, 9], [76, 34, -6]];
  $('vitrina').innerHTML = ids.map((id, i) => `<img src="img/${id}.jpg" alt="" style="left:${pos[i][0]}%;top:${pos[i][1]}%;transform:rotate(${pos[i][2]}deg)">`).join('');
}
function chips() {
  const b = (i, txt) => `<button type="button" data-cat="${i}" aria-pressed="${st.cat === i}">${esc(txt)}</button>`;
  $('chips').innerHTML = b(-1, 'Todos') + CORTOS.map((c, i) => b(i, c)).join('');
}
function tarjeta(t) {
  const l = st.carrito[t.id];
  const q = l ? l.q : 0;
  const control = q
    ? `<div class="cant"><button type="button" data-menos="${t.id}" aria-label="Quitar uno">−</button><b>${q}</b><button type="button" data-mas="${t.id}" aria-label="Agregar otro">+</button></div>`
    : `<button type="button" class="agregar" data-agregar="${t.id}">Agregar</button>`;
  return `<article class="tarjeta${q ? ' en' : ''}" data-id="${t.id}">
    ${t.promo ? `<span class="promo">${t.promo.n} por<br>${pesos(t.promo.p)}</span>` : ''}
    <div class="foto"><img src="img/${t.id}.jpg" alt="${esc(visible(t.n))}" loading="lazy" width="300" height="400"></div>
    <p class="nombre">${esc(visible(t.n))}</p>
    <div class="precio">${pesos(t.p)}${t.cu ? '<small>c/u</small>' : ''}</div>
    ${control}
  </article>`;
}
function catalogo() {
  const q = normal(st.busca.trim());
  let n = 0;
  const html = CATS.map((c, i) => {
    if (st.cat !== -1 && st.cat !== i) return '';
    const lista = TOYS.filter(t => t.c === i && (!q || normal(t.n + ' ' + c).includes(q)));
    n += lista.length;
    if (!lista.length) return '';
    return `<section class="seccion" id="cat-${i}" style="--cc:${COLORES[i]}">
      <div class="seccion-cab"><h2>${esc(c)}</h2><span>${lista.length} juguetes</span></div>
      <div class="rejilla">${lista.map(tarjeta).join('')}</div>
    </section>`;
  }).join('');
  $('catalogo').innerHTML = html;
  $('nada').hidden = n > 0;
}
function refrescarTarjeta(id) {
  const vieja = document.querySelector(`.tarjeta[data-id="${id}"]`);
  if (!vieja) return null;
  const tmp = document.createElement('div');
  tmp.innerHTML = tarjeta(byId.get(id)).trim();
  const nueva = tmp.firstChild;
  vieja.replaceWith(nueva);
  return nueva;
}

// ---------- Barra ----------
function barra() {
  const n = piezas();
  const g = $('globo');
  g.textContent = n; g.dataset.n = n;
  $('barra').classList.toggle('vacia', !n);
  $('barra-total').textContent = n ? `${n} ${n === 1 ? 'juguete' : 'juguetes'} · ${pesos(total())}` : 'Tu carrito está vacío';
  $('barra-sub').textContent = n ? 'Escoge tu día y hora de entrega' : 'Agrega juguetes para empezar';
}
function brinco() {
  const el = $('carrito-ico');
  el.classList.remove('salto'); void el.offsetWidth; el.classList.add('salto');
}
function chispas(x, y) {
  const cols = ['#E8231E', '#F7861B', '#FFD400', '#2DB34A', '#1E7FE0', '#8E44E0'];
  cols.forEach((c, i) => {
    const s = document.createElement('span');
    s.className = 'chispa'; s.style.background = c; s.style.left = x + 'px'; s.style.top = y + 'px';
    document.body.appendChild(s);
    const a = (i / cols.length) * Math.PI * 2 - Math.PI / 2, d = 34 + (i % 2) * 14;
    s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
               { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.3)`, opacity: 0 }],
              { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove();
  });
}
function volar(img, fin) {
  const ico = $('carrito-ico');
  if (reducido || !img || !img.animate) { brinco(); fin && fin(); return; }
  const r = img.getBoundingClientRect(), t = ico.getBoundingClientRect();
  if (!r.width) { brinco(); fin && fin(); return; }
  const c = img.cloneNode();
  c.removeAttribute('loading'); c.className = 'vuela';
  Object.assign(c.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  document.body.appendChild(c);
  const dx = t.left + t.width / 2 - (r.left + r.width / 2);
  const dy = t.top + t.height / 2 - (r.top + r.height / 2);
  const alto = Math.min(160, Math.abs(dy) * 0.35 + 60);
  c.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - alto}px) scale(.62) rotate(-14deg)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(18deg)`, opacity: .7 }
  ], { duration: 760, easing: 'cubic-bezier(.45,.05,.55,.95)' }).onfinish = () => {
    c.remove(); brinco(); chispas(t.left + t.width / 2, t.top + t.height / 2); fin && fin();
  };
}

function cambiar(id, d, desde) {
  const l = st.carrito[id] || { q: 0, modelo: '' };
  l.q = Math.max(0, Math.min(20, l.q + d));
  if (l.q) st.carrito[id] = l; else delete st.carrito[id];
  guardar(); barra();
  const img = desde ? desde.closest('.tarjeta')?.querySelector('.foto img') : null;
  if (d > 0 && img) volar(img); else if (d > 0) brinco();
  refrescarTarjeta(id);
  if (!$('hoja').hidden) hoja();
}

// ---------- Hoja del pedido ----------
function hoja() {
  const ls = lineas();
  $('vacio').hidden = ls.length > 0;
  $('lista').innerHTML = ls.map(l => `
    <div class="item">
      <img src="img/${l.t.id}.jpg" alt="">
      <div>
        <div class="item-n">${esc(visible(l.t.n))}</div>
        <div class="item-p">${pesos(subtotal(l.t, l.q))}${l.t.promo && l.q >= l.t.promo.n ? ` · ${l.t.promo.n} por ${pesos(l.t.promo.p)}` : l.q > 1 ? ` · ${pesos(l.t.p)} c/u` : ''}</div>
        ${l.t.cu ? `<input type="text" data-modelo="${l.t.id}" value="${esc(l.modelo)}" placeholder="¿Cuál modelo o personaje?" aria-label="Modelo de ${esc(visible(l.t.n))}">` : ''}
      </div>
      <div class="cant"><button type="button" data-menos="${l.t.id}" aria-label="Quitar uno">−</button><b>${l.q}</b><button type="button" data-mas="${l.t.id}" aria-label="Agregar otro">+</button></div>
    </div>`).join('');
  $('total').textContent = pesos(total());

  const rs = rutasAbiertas();
  if (st.dia && st.dia !== OTRA && !rs.some(r => !r.sinEntregas && llaveRuta(r) === st.dia)) { st.dia = ''; st.hora = ''; }
  $('sin-rutas').hidden = rs.some(r => !r.sinEntregas);
  const horario = r => conHorario(r) ? `${hora12(horasDe(r)[0])} a ${hora12(r.hasta)}` : 'hora por confirmar';
  $('dias').innerHTML = rs.map(r => r.sinEntregas
    ? `<div class="dia cerrado"><b>${esc(mayus(fechaLarga(r.fecha)))}</b><span>${esc(r.ruta || 'No hay entregas')}</span></div>`
    : `<button type="button" class="dia" data-dia="${esc(llaveRuta(r))}" aria-pressed="${st.dia === llaveRuta(r)}"><b>${esc(mayus(fechaLarga(r.fecha)))}</b><span>${esc(r.ruta)} · ${esc(horario(r))}</span></button>`).join('')
    + (CFG.otraZona ? `<button type="button" class="dia" data-dia="${OTRA}" aria-pressed="${st.dia === OTRA}"><b>Mi zona no aparece</b><span>Dinos tu zona y vemos qué día se junta ruta para allá</span></button>` : '');
  const r = rutaElegida();
  const hs = conHorario(r) ? horasDe(r) : [];
  if (conHorario(r) && st.hora && !hs.includes(st.hora)) st.hora = '';
  $('horas-titulo').hidden = !r;
  $('horas').innerHTML = hs.map(h => `<button type="button" class="hora" data-hora="${h}" aria-pressed="${st.hora === h}">${esc(hora12(h))}</button>`).join('');
  $('hora-libre').hidden = !r || conHorario(r);
  $('punto-titulo').textContent = pideZona() ? '¿En qué zona o colonia te entregamos?' : 'Punto de entrega o colonia';
  for (const k of ['nombre', 'punto', 'nota']) if ($(k).value !== st[k]) $(k).value = st[k];
  if ($('hora-texto').value !== (st.horaTexto || '')) $('hora-texto').value = st.horaTexto || '';
  validar();
}
function faltantes() {
  const f = [];
  if (!lineas().length) f.push('agrega al menos un juguete');
  if (!st.dia) f.push('escoge el día');
  else if (conHorario(rutaElegida()) && !st.hora) f.push('escoge la hora');
  if (!st.nombre.trim()) f.push('escribe tu nombre');
  if (pideZona() && !st.punto.trim()) f.push('escribe tu zona o colonia');
  return f;
}
function folio() {
  const d = new Date();
  return 'AH-' + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
}
function mensaje() {
  const r = rutaElegida();
  const out = ['¡Hola! Quiero hacer este pedido de Ahuil Juguetes:', ''];
  for (const l of lineas()) {
    out.push(`• ${l.q} × ${l.t.n} — ${pesos(subtotal(l.t, l.q))}${l.modelo.trim() ? ` (modelo: ${l.modelo.trim()})` : ''}`);
  }
  out.push('', `Total: ${pesos(total())} (${piezas()} ${piezas() === 1 ? 'pieza' : 'piezas'})`, '');
  if (r) {
    out.push(`Entrega: ${fechaLarga(r.fecha)}`, `Ruta: ${r.ruta}`);
    const ht = (st.horaTexto || '').trim();
    out.push(conHorario(r) ? `Hora: ${hora12(st.hora)}` : `Hora: ${ht ? ht + ' (por confirmar)' : 'por confirmar'}`);
  } else if (st.dia === OTRA) out.push('Entrega: mi zona no aparece. ¿Qué día se junta ruta para allá?');
  if (st.nombre.trim()) out.push(`Nombre: ${st.nombre.trim()}`);
  if (st.punto.trim()) out.push(`${pideZona() ? 'Zona' : 'Punto de entrega'}: ${st.punto.trim()}`);
  if (CFG.pago) out.push(`Pago: ${CFG.pago}`);
  if (st.nota.trim()) out.push(`Nota: ${st.nota.trim()}`);
  out.push(`Pedido: ${folio()}`);
  return out.join('\n');
}
function enlace() {
  const num = String(CFG.whatsapp || '').replace(/\D/g, '');
  const completo = num.length === 10 ? '52' + num : num;
  return `https://wa.me/${completo}?text=${encodeURIComponent(mensaje())}`;
}
function validar() {
  const f = faltantes();
  const a = $('enviar');
  $('falta').textContent = f.length ? 'Falta: ' + f.join(', ') + '.' : '';
  a.setAttribute('aria-disabled', f.length ? 'true' : 'false');
  a.href = f.length ? '#' : enlace();
}
function abrir() {
  hoja();
  $('velo').hidden = false; $('hoja').hidden = false;
  document.body.style.overflow = 'hidden';
  $('cerrar').focus();
}
function cerrar() {
  $('velo').hidden = true; $('hoja').hidden = true;
  document.body.style.overflow = '';
  $('abrir-carrito').focus();
}

// ---------- Eventos ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-dia],[data-hora]');
  if (!b) return;
  if (b.dataset.agregar) {
    const id = +b.dataset.agregar;
    const img = b.closest('.tarjeta').querySelector('.foto img');
    const l = st.carrito[id] || { q: 0, modelo: '' };
    l.q = 1; st.carrito[id] = l; guardar(); barra();
    volar(img, () => {});
    refrescarTarjeta(id);
    return;
  }
  if (b.dataset.mas) { cambiar(+b.dataset.mas, 1, b.closest('.tarjeta') ? b : null); return; }
  if (b.dataset.menos) { cambiar(+b.dataset.menos, -1); return; }
  if (b.dataset.cat !== undefined) {
    st.cat = +b.dataset.cat; guardar(); chips(); catalogo();
    const top = document.querySelector('.filtros').getBoundingClientRect().top + scrollY;
    if (scrollY > top) scrollTo({ top, behavior: reducido ? 'auto' : 'smooth' });
    return;
  }
  if (b.dataset.dia) { st.dia = b.dataset.dia; st.hora = ''; guardar(); hoja(); $('horas-titulo').scrollIntoView({ block: 'nearest', behavior: reducido ? 'auto' : 'smooth' }); return; }
  if (b.dataset.hora) { st.hora = b.dataset.hora; guardar(); hoja(); return; }
});
$('abrir-carrito').addEventListener('click', abrir);
$('cerrar').addEventListener('click', cerrar);
$('velo').addEventListener('click', cerrar);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('hoja').hidden) cerrar(); });

$('busca').addEventListener('input', e => { st.busca = e.target.value; catalogo(); });
for (const k of ['nombre', 'punto', 'nota']) $(k).addEventListener('input', e => { st[k] = e.target.value; guardar(); validar(); });
$('hora-texto').addEventListener('input', e => { st.horaTexto = e.target.value; guardar(); validar(); });
$('lista').addEventListener('input', e => {
  const id = e.target.dataset.modelo;
  if (id && st.carrito[id]) { st.carrito[id].modelo = e.target.value; guardar(); validar(); }
});

$('enviar').addEventListener('click', e => {
  if (faltantes().length) { e.preventDefault(); $('falta').classList.remove('salto'); void $('falta').offsetWidth; $('falta').classList.add('salto'); return; }
  e.currentTarget.href = enlace();
  setTimeout(() => { cerrar(); $('aviso-envio').hidden = false; }, 400);
});
$('copiar').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(mensaje()); b.textContent = 'Pedido copiado'; }
  catch (err) { b.textContent = 'No se pudo copiar'; }
  setTimeout(() => { b.textContent = 'Copiar el pedido'; }, 2000);
});
$('vaciar').addEventListener('click', () => {
  st.carrito = {}; st.dia = ''; st.hora = ''; st.nota = '';
  guardar(); barra(); catalogo(); $('aviso-envio').hidden = true;
});
$('seguir').addEventListener('click', () => { $('aviso-envio').hidden = true; });

// Recargas de la vista previa en Claude: conservar lo que la persona llevaba
window.claude?.hot?.snapshot?.(() => st);

// ---------- Inicio ----------
function iniciar(d) {
  if (d && d.carrito) st = Object.assign(st, d);
  if (CFG.pago) { $('pago').textContent = 'Pago al entregar: ' + CFG.pago.replace(/ al entregar$/, '') + '.'; $('pago').hidden = false; }
  const prueba = [];
  if (CFG.ejemplo) prueba.push('las rutas son de ejemplo');
  if (!CFG.whatsapp) prueba.push('el botón de WhatsApp te deja escoger a quién mandarlo');
  $('aviso-prueba').hidden = !prueba.length;
  $('aviso-prueba').textContent = 'Vista de prueba: ' + prueba.join(' y ') + '.';
  $('busca').value = st.busca || '';
  vitrina(); chips(); catalogo(); barra();
}
const h = window.claude?.hot;
if (h && h.ready) h.ready(iniciar); else iniciar(h?.data);
}
