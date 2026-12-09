// TROQUE pelo seu número: 55 + DDD + número, só dígitos. Ex.: 5519999999999
const WHATSAPP = '';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = { x: -999, y: -999, usado: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.usado = performance.now(); });

/* entrada dos blocos ao rolar */
if ('IntersectionObserver' in window && !calmo) {
  document.documentElement.classList.add('js');
  const obs = new IntersectionObserver(itens => itens.forEach(i => {
    if (!i.isIntersecting) return;
    i.target.classList.add('visto');
    obs.unobserve(i.target);
  }), { threshold: .12 });
  $$('.revela').forEach((el, n) => { el.style.transitionDelay = (n % 3) * 90 + 'ms'; obs.observe(el); });
}

/* marcas da bússola */
for (let a = 0; a < 360; a += 6) {
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  Object.entries({ x1: 200, x2: 200, y1: 22, y2: a % 30 ? 29 : 38, transform: `rotate(${a} 200 200)` })
    .forEach(([k, v]) => l.setAttribute(k, v));
  $('#marcas').appendChild(l);
}

/* céu de constelações que se ligam ao cursor */
const ceu = $('#ceu'), ctx = ceu.getContext('2d');
let estrelas = [];
function montarCeu() {
  ceu.width = innerWidth; ceu.height = innerHeight;
  estrelas = Array.from({ length: Math.min(75, innerWidth / 18) }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, r: Math.random() * 1.6 + .4
  }));
}
function linha(a, b, forca) {
  ctx.strokeStyle = `rgba(77,124,255,${forca})`;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
}
function desenharCeu() {
  ctx.clearRect(0, 0, ceu.width, ceu.height);
  estrelas.forEach((e, i) => {
    e.x = (e.x + e.vx + ceu.width) % ceu.width;
    e.y = (e.y + e.vy + ceu.height) % ceu.height;
    ctx.fillStyle = 'rgba(190,210,255,.65)';
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill();
    const d = Math.hypot(e.x - mouse.x, e.y - mouse.y);
    if (d < 170) linha(e, mouse, (1 - d / 170) * .8);
    for (let j = i + 1; j < estrelas.length; j++) {
      const o = estrelas[j], dist = Math.hypot(e.x - o.x, e.y - o.y);
      if (dist < 100) linha(e, o, (1 - dist / 100) * .25);
    }
  });
}
montarCeu();
addEventListener('resize', montarCeu);

/* agulha com inércia: segue o cursor ou oscila sozinha */
const agulha = $('#agulha'), bussola = $('#bussola');
let angulo = 0, giro = 0;
function moverAgulha(t) {
  const r = bussola.getBoundingClientRect();
  const parado = !mouse.usado || t - mouse.usado > 3000;
  const alvo = parado
    ? Math.sin(t / 1300) * 35 + 20
    : Math.atan2(mouse.x - r.left - r.width / 2, -(mouse.y - r.top - r.height / 2)) * 180 / Math.PI;
  const falta = ((alvo - angulo) % 360 + 540) % 360 - 180;
  giro = (giro + falta * .012) * .88;
  angulo += giro;
  agulha.style.transform = `rotate(${angulo}deg)`;
}
function quadro(t) { desenharCeu(); moverAgulha(t); requestAnimationFrame(quadro); }
if (calmo) desenharCeu(); else requestAnimationFrame(quadro);

/* palavra que troca no título */
const palavras = ['você?', 'sua loja?', 'sua clínica?', 'seu delivery?'];
let p = 0;
if (!calmo) setInterval(() => {
  const el = $('#troca');
  el.classList.add('sai');
  setTimeout(() => { el.textContent = palavras[p = (p + 1) % palavras.length]; el.classList.remove('sai'); }, 350);
}, 2800);

/* busca digitada no mapa */
const buscas = ['hamburgueria perto de mim', 'dentista na minha cidade', 'loja aberta agora'];
let b = 0, c = 0, apagando = false;
function digitar() {
  const frase = buscas[b];
  c += apagando ? -1 : 1;
  $('#digita').textContent = frase.slice(0, c);
  let espera = apagando ? 35 : 75;
  if (c === frase.length) { apagando = true; espera = 1800; }
  if (c === 0) { apagando = false; b = (b + 1) % buscas.length; espera = 400; }
  setTimeout(digitar, espera);
}
if (calmo) $('#digita').textContent = buscas[0]; else digitar();

$('#anunciar').addEventListener('click', e => {
  const ligado = $('#area').classList.toggle('ligado');
  e.target.setAttribute('aria-pressed', ligado);
  e.target.textContent = ligado ? 'Desligar anúncios' : 'Ligar meus anúncios';
  $('.voce i').textContent = ligado ? '★' : '?';
});

/* brilho nos cartões e botões magnéticos */
$$('.card').forEach(card => card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', e.clientX - r.left + 'px');
  card.style.setProperty('--y', e.clientY - r.top + 'px');
}));
if (!calmo && matchMedia('(pointer: fine)').matches) $$('.magnetico').forEach(botao => {
  botao.addEventListener('pointermove', e => {
    const r = botao.getBoundingClientRect();
    botao.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
  });
  botao.addEventListener('pointerleave', () => botao.style.transform = '');
});

/* teste dos 5 pontos */
const checks = $$('.checks button');
checks.forEach(botao => botao.addEventListener('click', () => {
  botao.setAttribute('aria-pressed', botao.getAttribute('aria-pressed') !== 'true');
  const feitos = checks.filter(x => x.getAttribute('aria-pressed') === 'true').length;
  const falta = checks.find(x => x.getAttribute('aria-pressed') !== 'true');
  $('#pontos').textContent = `${feitos}/5`;
  $('#nivel').style.transform = `scaleX(${feitos / 5})`;
  $('#dica').textContent = falta ? 'Próximo passo: ' + falta.dataset.dica : 'Base completa. Hora de pensar em escalar.';
}));

/* simulador */
const real = (v, casas = 0) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas });
function simular() {
  const verba = +$('#verba').value, cpc = +$('#cpc').value, taxa = +$('#taxa').value;
  const cliques = Math.round(verba / cpc), contatos = Math.round(cliques * taxa / 100);
  $('#o-verba').textContent = real(verba);
  $('#o-cpc').textContent = real(cpc, 2);
  $('#o-taxa').textContent = taxa + '%';
  $('#cliques').textContent = cliques.toLocaleString('pt-BR');
  $('#contatos').textContent = contatos.toLocaleString('pt-BR');
  $('#custo').textContent = contatos ? real(verba / contatos, 2) : '-';
}
$$('input[type=range]').forEach(i => i.addEventListener('input', simular));
simular();

/* rolagem: barra de progresso, linha do método e menu ativo */
function aoRolar() {
  const total = document.documentElement.scrollHeight - innerHeight;
  $('#progresso').style.transform = `scaleX(${total ? scrollY / total : 0})`;
  const r = $('#trilha').getBoundingClientRect();
  $('#trilha').style.setProperty('--avanco', Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (innerHeight * .5))));
  let atual = '';
  $$('main section').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) atual = s.id; });
  $$('.menu a').forEach(a => a.classList.toggle('ativo', a.hash === '#' + atual));
}
addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

/* menu no celular */
function menu(abrir) {
  $('#menu').classList.toggle('aberto', abrir);
  $('#hamburguer').setAttribute('aria-expanded', abrir);
}
$('#hamburguer').addEventListener('click', () => menu(!$('#menu').classList.contains('aberto')));
$$('.menu a').forEach(a => a.addEventListener('click', () => menu(false)));

/* formulário: abre o WhatsApp com a mensagem pronta */
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const texto = `Olá! Sou ${d.get('nome')}, da empresa ${d.get('empresa')}. Investimento em anúncios: ${d.get('verba')}. Quero conversar sobre tráfego pago.` + (window.extraMensagem ? extraMensagem() : '');
  if (!WHATSAPP) { $('#aviso').textContent = 'Modo de teste: o número do WhatsApp ainda não foi configurado.'; return; }
  location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
});

$('#ano').textContent = new Date().getFullYear();
