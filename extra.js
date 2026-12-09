/* painel, globo, funil e microinterações (usa $, $$, calmo, mouse e real do script.js) */

// prepara um canvas nítido e só anima enquanto ele está na tela
function tela(el, desenhar) {
  const c = el.getContext('2d');
  let w = 0, h = 0, visivel = false, id = 0;
  function medir() {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = el.clientWidth; h = el.clientHeight;
    el.width = w * d; el.height = h * d;
    c.setTransform(d, 0, 0, d, 0, 0);
  }
  function pintar(t) { c.clearRect(0, 0, w, h); desenhar(c, w, h, t); }
  function laco(t) { pintar(t); id = visivel && !calmo ? requestAnimationFrame(laco) : 0; }
  new ResizeObserver(() => { medir(); pintar(performance.now()); }).observe(el);
  new IntersectionObserver(([i]) => {
    visivel = i.isIntersecting;
    if (visivel && !id) id = requestAnimationFrame(laco);
  }).observe(el);
  return () => pintar(performance.now());
}

/* ---------- gráfico ---------- */
const series = {
  contatos: { v: [62, 80, 74, 105, 118, 131, 126, 160, 178, 196, 221, 248], f: n => Math.round(n) + ' contatos' },
  cliques: { v: [1900, 2300, 2200, 2750, 3000, 3350, 3300, 3800, 4100, 4300, 4700, 4960], f: n => Math.round(n).toLocaleString('pt-BR') + ' cliques' },
  cpl: { v: [41, 36, 37, 31, 29, 27, 28, 24, 22, 21, 19, 18], f: n => real(n) + ' por contato' }
};
let metrica = 'contatos', atuais = series.contatos.v.map(v => v / (Math.max(...series.contatos.v) * 1.18)), foco = -1;
const grafico = $('#grafico');
const pintarGrafico = tela(grafico, (c, w, h, t) => {
  const alvo = series[metrica].v, max = Math.max(...alvo) * 1.18;
  // as alturas ficam entre 0 e 1 para a troca de indicador não sair do gráfico
  atuais = atuais.map((v, i) => calmo ? alvo[i] / max : v + (alvo[i] / max - v) * .09);
  const px = i => 12 + i * (w - 24) / 11, py = v => h - 30 - v * (h - 50);
  c.font = '11px Poppins, sans-serif'; c.textAlign = 'center';
  for (let g = 0; g < 4; g++) {
    c.fillStyle = 'rgba(120,150,255,.12)';
    c.fillRect(0, 20 + g * (h - 50) / 3, w, 1);
  }
  atuais.forEach((v, i) => {
    c.fillStyle = i === foco ? 'rgba(31,209,249,.45)' : 'rgba(77,124,255,.18)';
    c.fillRect(px(i) - 7, py(v), 14, h - 30 - py(v));
    c.fillStyle = '#9aa8d4';
    c.fillText('S' + (i + 1), Math.min(w - 12, px(i)), h - 10);
  });
  const curva = () => {
    c.beginPath(); c.moveTo(px(0), py(atuais[0]));
    for (let i = 1; i < 12; i++) {
      const m = (px(i - 1) + px(i)) / 2;
      c.bezierCurveTo(m, py(atuais[i - 1]), m, py(atuais[i]), px(i), py(atuais[i]));
    }
  };
  const area = c.createLinearGradient(0, 0, 0, h);
  area.addColorStop(0, 'rgba(31,209,249,.28)'); area.addColorStop(1, 'rgba(31,209,249,0)');
  curva(); c.lineTo(px(11), h - 30); c.lineTo(px(0), h - 30); c.fillStyle = area; c.fill();
  curva(); c.strokeStyle = '#1fd1f9'; c.lineWidth = 3; c.shadowColor = '#1fd1f9'; c.shadowBlur = 14; c.stroke(); c.shadowBlur = 0;

  const i = foco >= 0 ? foco : calmo ? 11 : Math.floor(t / 700) % 12;
  const x = px(i), y = py(atuais[i]), texto = 'Semana ' + (i + 1) + ': ' + series[metrica].f(alvo[i]);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
  c.font = '600 12px Poppins, sans-serif';
  const larg = c.measureText(texto).width + 20, bx = Math.max(0, Math.min(w - larg, x - larg / 2)), by = Math.max(0, y - 40);
  c.fillStyle = '#eef3ff'; c.fillRect(bx, by, larg, 26);
  c.fillStyle = '#0a1040'; c.fillText(texto, bx + larg / 2, by + 17);
});
grafico.addEventListener('pointermove', e => {
  foco = Math.max(0, Math.min(11, Math.round((e.offsetX - 12) / ((grafico.clientWidth - 24) / 11))));
  if (calmo) pintarGrafico();
});
grafico.addEventListener('pointerleave', () => foco = -1);
$$('.abas button').forEach(b => b.addEventListener('click', () => {
  metrica = b.dataset.m;
  $$('.abas button').forEach(o => o.setAttribute('aria-pressed', o === b));
  pintarGrafico();
}));

// números que sobem quando aparecem
const contador = new IntersectionObserver(itens => itens.forEach(({ isIntersecting, target: el }) => {
  if (!isIntersecting) return;
  contador.unobserve(el);
  if (calmo) return;
  const fim = +el.dataset.conta, inicio = performance.now();
  (function passo(t) {
    const k = Math.min(1, Math.max(0, (t - inicio) / 1600));
    el.textContent = (el.dataset.pre || '') + Math.round(fim * (1 - Math.pow(1 - k, 3))).toLocaleString('pt-BR') + (el.dataset.suf || '');
    if (k < 1) requestAnimationFrame(passo);
  })(inicio);
}));
$$('[data-conta]').forEach(el => contador.observe(el));

/* ---------- globo de constelação ---------- */
const pontos = Array.from({ length: 130 }, (_, i) => {
  const y = 1 - (i / 129) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, k: (i * 37 % 100) / 100 };
});
let rot = 0, incl = -.35, arrasto = null, fatia = .18;
const globo = $('#globo');
const pintarGlobo = tela(globo, (c, w, h, t) => {
  if (!arrasto && !calmo) rot += .0028;
  const R = Math.min(w, h) * .4, cx = w / 2, cy = h / 2;
  const halo = c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
  halo.addColorStop(0, 'rgba(30,60,220,.45)'); halo.addColorStop(1, 'rgba(30,60,220,0)');
  c.fillStyle = halo; c.fillRect(0, 0, w, h);
  const proj = pontos.map(p => {
    const x = p.x * Math.cos(rot) + p.z * Math.sin(rot), z0 = p.z * Math.cos(rot) - p.x * Math.sin(rot);
    const y = p.y * Math.cos(incl) - z0 * Math.sin(incl), z = p.y * Math.sin(incl) + z0 * Math.cos(incl);
    return { x: cx + x * R, y: cy + y * R, z, aceso: p.k < fatia };
  });
  proj.forEach((a, i) => {
    for (let j = i + 1; j < proj.length; j++) {
      const b = proj[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > R * .31 || a.z < -.2) continue;
      c.strokeStyle = a.aceso && b.aceso ? 'rgba(31,209,249,.8)' : 'rgba(90,130,255,' + (.08 + (a.z + 1) * .1) + ')';
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
  });
  proj.forEach((p, i) => {
    const prof = (p.z + 1) / 2;
    c.fillStyle = p.aceso ? '#1fd1f9' : 'rgba(210,222,255,' + (.2 + prof * .6) + ')';
    c.beginPath(); c.arc(p.x, p.y, (p.aceso ? 3 : 1.6) * (.5 + prof), 0, 7); c.fill();
    if (p.aceso && p.z > 0 && i % 4 === 0) {
      const pulso = (t / 1400 + i * .13) % 1;
      c.strokeStyle = 'rgba(31,209,249,' + (1 - pulso) + ')';
      c.beginPath(); c.arc(p.x, p.y, 4 + pulso * 16, 0, 7); c.stroke();
    }
  });
});
globo.addEventListener('pointerdown', e => { arrasto = { x: e.clientX, y: e.clientY }; globo.setPointerCapture(e.pointerId); });
globo.addEventListener('pointermove', e => {
  if (!arrasto) return;
  rot += (e.clientX - arrasto.x) * .008;
  incl = Math.max(-1.2, Math.min(1.2, incl - (e.clientY - arrasto.y) * .006));
  arrasto = { x: e.clientX, y: e.clientY };
  if (calmo) pintarGlobo();
});
['pointerup', 'pointercancel'].forEach(n => globo.addEventListener(n, () => arrasto = null));
$$('.publicos button').forEach(b => b.addEventListener('click', () => {
  $$('.publicos button').forEach(o => o.setAttribute('aria-pressed', o === b));
  fatia = +b.dataset.f;
  $('#legenda').textContent = b.dataset.t;
  pintarGlobo();
}));

/* ---------- funil ligado ao simulador ---------- */
let pContato = .05, pVenda = .15;
const gotas = Array.from({ length: 130 }, (_, i) => ({ y: i / 130, lado: Math.random() * 2 - 1, v: .0016 + Math.random() * .0018, s: Math.random(), q: Math.random() }));
const pintarFunil = tela($('#funil'), (c, w, h) => {
  const meia = y => w * (.46 - .37 * y);
  [0, 1, 2].forEach(n => {
    const a = n / 3, b = (n + 1) / 3 - .015;
    c.beginPath();
    c.moveTo(w / 2 - meia(a), a * h); c.lineTo(w / 2 + meia(a), a * h);
    c.lineTo(w / 2 + meia(b), b * h); c.lineTo(w / 2 - meia(b), b * h); c.closePath();
    c.fillStyle = 'rgba(40,70,220,' + (.14 + n * .09) + ')'; c.fill();
    c.strokeStyle = 'rgba(120,150,255,.4)'; c.stroke();
    c.fillStyle = '#eef3ff'; c.font = '600 13px Poppins, sans-serif'; c.textAlign = 'center';
    c.fillText(['Cliques', 'Contatos', 'Vendas'][n], w / 2, a * h + 22);
  });
  // a proporção de partículas que avança é ampliada para continuar visível
  const passaA = Math.min(.9, .2 + pContato * 3), passaB = Math.min(.9, .15 + pVenda * 1.5);
  gotas.forEach(g => {
    if (!calmo) g.y += g.v;
    const fora = (g.y > .33 && g.s > passaA) || (g.y > .66 && g.q > passaB);
    if (g.y > 1) { g.y = 0; g.lado = Math.random() * 2 - 1; g.s = Math.random(); g.q = Math.random(); }
    if (fora) return;
    c.fillStyle = g.y > .66 ? '#8ff0ff' : g.y > .33 ? '#1fd1f9' : '#5b8cff';
    c.beginPath(); c.arc(w / 2 + g.lado * meia(g.y) * .88, g.y * h, g.y > .66 ? 3.5 : 2.5, 0, 7); c.fill();
  });
});
let cenario = '';
function calcularFunil() {
  const verba = +$('#verba').value, cliques = Math.round(verba / +$('#cpc').value);
  pContato = +$('#taxa').value / 100; pVenda = +$('#fecha').value / 100;
  const contatos = Math.round(cliques * pContato), vendas = Math.round(contatos * pVenda);
  const ticket = +$('#ticket').value, fatura = vendas * ticket;
  $('#o-fecha').textContent = $('#fecha').value + '%';
  $('#o-ticket').textContent = real(ticket);
  $('#f-cliques').textContent = cliques.toLocaleString('pt-BR');
  $('#f-contatos').textContent = contatos.toLocaleString('pt-BR');
  $('#f-vendas').textContent = vendas.toLocaleString('pt-BR');
  $('#fatura').textContent = real(fatura);
  $('#roas').textContent = (fatura / verba).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'x a verba em anúncios (sem custos do produto e da gestão)';
  cenario = ` Simulei no site: ${real(verba)} de verba e cerca de ${contatos} contatos por mês.`;
  pintarFunil();
}
['verba', 'cpc', 'taxa', 'fecha', 'ticket'].forEach(id => $('#' + id).addEventListener('input', calcularFunil));
calcularFunil();

// o cenário simulado vai junto na mensagem do WhatsApp se a pessoa pedir
let levar = false;
$('#levar').addEventListener('click', () => {
  levar = true;
  $('#aviso').textContent = 'Seu cenário simulado vai junto na mensagem.';
});
function extraMensagem() { return levar ? cenario : ''; }

/* ---------- microinterações ---------- */
if (!calmo && matchMedia('(pointer: fine)').matches) {
  const aura = $('#aura');
  addEventListener('pointermove', e => { aura.style.opacity = 1; aura.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
  addEventListener('pointerdown', e => {
    const o = document.createElement('i');
    o.className = 'onda-clique';
    o.style.left = e.clientX + 'px'; o.style.top = e.clientY + 'px';
    document.body.appendChild(o);
    o.addEventListener('animationend', () => o.remove());
  });
  $$('.card, .inclina').forEach(el => {
    const forca = el.classList.contains('card') ? 9 : 3;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateX(${-y * forca}deg) rotateY(${x * forca}deg)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
}
new IntersectionObserver(([i]) => $('#flutuante').classList.toggle('some', i.isIntersecting)).observe($('#contato'));
