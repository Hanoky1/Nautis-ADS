// TROQUE pelo seu número: 55 + DDD + número, só dígitos. Ex.: 5519999999999
const WHATSAPP = '';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const real = (v, c = 0) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: c, maximumFractionDigits: c });
const mouse = { x: -999, y: -999, usado: 0 };
addEventListener('pointermove', e => Object.assign(mouse, { x: e.clientX, y: e.clientY, usado: performance.now() }));

/* os pins usam porcentagem da área do mapa; no celular o mapa tem 420px */
function posicionarPins() {
  $$('.pin, .pessoa').forEach(p => {
    p.dataset.top ||= p.style.top;
    p.style.top = innerWidth <= 720 ? parseFloat(p.dataset.top) * 4.2 + 'px' : p.dataset.top;
  });
}
addEventListener('resize', posicionarPins);
posicionarPins();

/* entrada ao rolar */
if (!calmo) {
  document.documentElement.classList.add('js');
  const obs = new IntersectionObserver(itens => itens.forEach(i => {
    if (i.isIntersecting) { i.target.classList.add('visto'); obs.unobserve(i.target); }
  }), { threshold: .08 });
  $$('.revela').forEach(el => obs.observe(el));
}

/* marcas da bússola */
for (let a = 0; a < 360; a += 6) {
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  Object.entries({ x1: 200, x2: 200, y1: 22, y2: a % 30 ? 29 : 38, transform: `rotate(${a} 200 200)` }).forEach(([k, v]) => l.setAttribute(k, v));
  $('#marcas').appendChild(l);
}

/* constelação de fundo */
const ceu = $('#ceu'), ctx = ceu.getContext('2d');
let estrelas = [];
function montarCeu() {
  ceu.width = innerWidth; ceu.height = innerHeight;
  estrelas = Array.from({ length: Math.min(75, innerWidth / 18) }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, r: Math.random() * 1.6 + .4
  }));
}
function linha(a, b, f) {
  ctx.strokeStyle = `rgba(77,124,255,${f})`;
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
      const dist = Math.hypot(e.x - estrelas[j].x, e.y - estrelas[j].y);
      if (dist < 110) linha(e, estrelas[j], (1 - dist / 110) * .25);
    }
  });
}
montarCeu();
addEventListener('resize', montarCeu);

/* agulha da bússola */
let angulo = 0, giro = 0;
function moverAgulha(t) {
  const r = $('#bussola').getBoundingClientRect();
  const alvo = !mouse.usado || t - mouse.usado > 3000
    ? Math.sin(t / 1300) * 35 + 20
    : Math.atan2(mouse.x - r.left - r.width / 2, -(mouse.y - r.top - r.height / 2)) * 180 / Math.PI;
  giro = (giro + (((alvo - angulo) % 360 + 540) % 360 - 180) * .012) * .88;
  angulo += giro;
  $('#agulha').style.transform = `rotate(${angulo}deg)`;
}

/* gráfico */
const series = {
  contatos: { v: [62, 80, 74, 105, 118, 131, 126, 160, 178, 196, 221, 248], f: n => n + ' contatos' },
  cpl: { v: [41, 36, 37, 31, 29, 27, 28, 24, 22, 21, 19, 18], f: n => real(n) + ' por contato' }
};
const grafico = $('#grafico'), g = grafico.getContext('2d');
let metrica = 'contatos', alturas = Array(12).fill(0), foco = -1, naTela = false;
function desenharGrafico() {
  const d = Math.min(devicePixelRatio || 1, 2), w = grafico.clientWidth, h = grafico.clientHeight;
  if (grafico.width !== w * d) { grafico.width = w * d; grafico.height = h * d; }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  const dados = series[metrica].v, max = Math.max(...dados) * 1.18;
  alturas = alturas.map((v, i) => calmo ? dados[i] / max : v + (dados[i] / max - v) * .09);
  const px = i => 10 + i * (w - 20) / 11, py = v => h - 8 - v * (h - 20);
  g.fillStyle = 'rgba(120,150,255,.12)';
  for (let i = 0; i < 4; i++) g.fillRect(0, 12 + i * (h - 20) / 3, w, 1);
  const curva = () => {
    g.beginPath(); g.moveTo(px(0), py(alturas[0]));
    for (let i = 1; i < 12; i++) {
      const m = (px(i - 1) + px(i)) / 2;
      g.bezierCurveTo(m, py(alturas[i - 1]), m, py(alturas[i]), px(i), py(alturas[i]));
    }
  };
  const area = g.createLinearGradient(0, 0, 0, h);
  area.addColorStop(0, 'rgba(31,209,249,.3)'); area.addColorStop(1, 'rgba(31,209,249,0)');
  curva(); g.lineTo(px(11), h); g.lineTo(px(0), h); g.fillStyle = area; g.fill();
  curva(); g.strokeStyle = '#1fd1f9'; g.lineWidth = 3; g.stroke();
  const i = foco < 0 ? 11 : foco, texto = `Semana ${i + 1}: ${series[metrica].f(dados[i])}`;
  g.fillStyle = '#fff'; g.beginPath(); g.arc(px(i), py(alturas[i]), 5, 0, 7); g.fill();
  g.font = '600 12px Poppins, sans-serif'; g.textAlign = 'center';
  const larg = g.measureText(texto).width + 20, x = Math.max(0, Math.min(w - larg, px(i) - larg / 2));
  const y = py(alturas[i]) > 45 ? py(alturas[i]) - 38 : py(alturas[i]) + 14;
  g.fillStyle = '#eef3ff'; g.fillRect(x, y, larg, 25);
  g.fillStyle = '#0a1040'; g.fillText(texto, x + larg / 2, y + 17);
}
grafico.addEventListener('pointermove', e => {
  foco = Math.max(0, Math.min(11, Math.round((e.offsetX - 10) / ((grafico.clientWidth - 20) / 11))));
  if (calmo) desenharGrafico();
});
grafico.addEventListener('pointerleave', () => foco = -1);
$$('[data-m]').forEach(b => b.addEventListener('click', () => {
  metrica = b.dataset.m;
  $$('[data-m]').forEach(o => o.setAttribute('aria-pressed', o === b));
  desenharGrafico();
}));
new IntersectionObserver(([i]) => naTela = i.isIntersecting).observe(grafico);

function quadro(t) {
  desenharCeu();
  if (scrollY < innerHeight) moverAgulha(t);
  if (naTela) desenharGrafico();
  requestAnimationFrame(quadro);
}
if (calmo) { desenharCeu(); desenharGrafico(); addEventListener('resize', desenharGrafico); }
else requestAnimationFrame(quadro);

/* mapa */
const buscas = ['hamburgueria perto de mim', 'dentista perto de mim', 'loja aberta agora'];
let b = 0, c = 0, apagando = false;
function digitar() {
  c += apagando ? -1 : 1;
  $('#digita').textContent = buscas[b].slice(0, c);
  let espera = apagando ? 35 : 75;
  if (c === buscas[b].length) { apagando = true; espera = 1800; }
  if (c === 0) { apagando = false; b = (b + 1) % buscas.length; espera = 400; }
  setTimeout(digitar, espera);
}
if (calmo) $('#digita').textContent = buscas[0]; else digitar();

let tocou = false;
function anuncios(ligar) {
  $('#area').classList.toggle('ligado', ligar);
  $('#anunciar').setAttribute('aria-pressed', ligar);
  $('#anunciar').textContent = ligar ? 'Desligar anúncios' : 'Ligar meus anúncios';
}
$('#anunciar').addEventListener('click', () => { tocou = true; anuncios(!$('#area').classList.contains('ligado')); });
// se a pessoa não clicar, o mapa liga sozinho uma vez para mostrar o efeito
const mostrar = new IntersectionObserver(([i]) => {
  if (!i.isIntersecting) return;
  mostrar.disconnect();
  setTimeout(() => { if (!tocou) anuncios(true); }, 2500);
}, { threshold: .6 });
mostrar.observe($('#area'));

/* rastreamento */
const acoes = $$('.acoes-cliente button');
acoes.forEach(botao => botao.addEventListener('click', () => {
  const d = botao.dataset;
  acoes.forEach(o => o.setAttribute('aria-pressed', o === botao));
  $('#gtm').textContent = d.nome;
  [['#d-ga', d.ga], ['#d-ads', d.ads], ['#d-meta', d.meta]].forEach(([id, evento]) => {
    $(id + ' span').textContent = evento || 'não é conversão';
    $(id).classList.toggle('on', !!evento);
  });
}));

/* validação por canal */
const canais = $$('.canal');
canais.forEach(el => el.insertAdjacentHTML('beforeend', '<span></span><em></em>'));
function validar() {
  const meta = +$('#meta').value;
  $('#o-meta').textContent = real(meta);
  canais.forEach(el => {
    const custo = el.dataset.v / el.dataset.s, selo = el.querySelector('em');
    const [classe, rotulo] = custo <= meta ? ['escalar', 'Escalar'] : custo <= meta * 1.3 ? ['ajustar', 'Ajustar'] : ['revisar', 'Revisar'];
    el.querySelector('span').textContent = `${el.dataset.s} vendas · ${real(custo)} por venda`;
    selo.className = classe; selo.textContent = rotulo;
  });
}
$('#meta').addEventListener('input', validar);
validar();

/* simulador */
function simular() {
  const v = id => +$('#' + id).value;
  const cliques = Math.round(v('verba') / v('cpc')), contatos = Math.round(cliques * v('taxa') / 100), vendas = Math.round(contatos * v('fecha') / 100);
  $('#o-verba').textContent = real(v('verba'));
  $('#o-cpc').textContent = real(v('cpc'), 2);
  $('#o-taxa').textContent = v('taxa') + '%';
  $('#o-fecha').textContent = v('fecha') + '%';
  $('#o-ticket').textContent = real(v('ticket'));
  $('#cliques').textContent = cliques.toLocaleString('pt-BR');
  $('#contatos').textContent = contatos.toLocaleString('pt-BR');
  $('#vendas').textContent = vendas.toLocaleString('pt-BR');
  $('#fatura').textContent = real(vendas * v('ticket'));
}
$$('#simulador input').forEach(i => i.addEventListener('input', simular));
simular();

/* botões, cartões, rolagem, menu e formulário */
if (!calmo && matchMedia('(pointer: fine)').matches) {
  $$('.magnetico, .card').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = el.classList.contains('card')
        ? `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`
        : `translate(${x * 14}px,${y * 10}px)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
}
function aoRolar() {
  const total = document.documentElement.scrollHeight - innerHeight;
  $('#progresso').style.transform = `scaleX(${total ? scrollY / total : 0})`;
  let atual = '';
  $$('main section').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) atual = s.id; });
  $$('.menu a').forEach(a => a.classList.toggle('ativo', a.hash === '#' + atual));
}
addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

function menu(abrir) {
  $('#menu').classList.toggle('aberto', abrir);
  $('#hamburguer').setAttribute('aria-expanded', abrir);
}
$('#hamburguer').addEventListener('click', () => menu(!$('#menu').classList.contains('aberto')));
$$('.menu a').forEach(a => a.addEventListener('click', () => menu(false)));

$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const texto = `Olá! Sou ${d.get('nome')}, da empresa ${d.get('empresa')}. Quero conversar sobre tráfego pago.`;
  if (!WHATSAPP) { $('#aviso').textContent = 'Modo de teste: o número do WhatsApp ainda não foi configurado.'; return; }
  location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
});

/* botão flutuante: aparece depois do topo e some no contato */
const naVista = new Set();
const vigia = new IntersectionObserver(itens => {
  itens.forEach(i => naVista[i.isIntersecting ? 'add' : 'delete'](i.target));
  $('#flutuante').classList.toggle('some', naVista.size > 0);
});
[$('#inicio'), $('#contato')].forEach(el => vigia.observe(el));
