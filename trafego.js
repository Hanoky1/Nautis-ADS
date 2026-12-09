/* rastreamento, link UTM e painel de validação */
let fila = 0;
$$('.celular button').forEach(b => b.addEventListener('click', () => {
  const vez = ++fila, d = b.dataset;
  const destinos = { '#d-ga': d.ga, '#d-ads': d.ads, '#d-meta': d.meta };
  $$('.no').forEach(n => n.classList.remove('disparou'));
  $('#gtm').classList.add('disparou');
  $('#gtm span').textContent = d.nome;
  const cabo = $('.cabo');
  cabo.classList.remove('envia'); void cabo.offsetWidth; cabo.classList.add('envia');
  setTimeout(() => {
    if (vez !== fila) return;
    Object.entries(destinos).forEach(([id, evento]) => {
      $(id + ' span').textContent = evento || 'não é conversão';
      $(id).classList.toggle('disparou', !!evento);
    });
  }, calmo ? 0 : 450);
  $('#log .vazio')?.remove();
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString('pt-BR')}  ${d.ga}  (${d.nome})`;
  $('#log').prepend(li);
  while ($('#log').children.length > 5) $('#log').lastChild.remove();
}));

const limpar = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
function montarLink() {
  $('#u-link').textContent = `https://seusite.com.br/?utm_source=${$('#u-origem').value}&utm_medium=${$('#u-midia').value}&utm_campaign=${limpar($('#u-campanha').value) || 'campanha'}`;
  $('#u-copiar').textContent = 'Copiar link';
}
$$('.campos select, .campos input').forEach(el => el.addEventListener('input', montarLink));
montarLink();
$('#u-copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#u-link').textContent); $('#u-copiar').textContent = 'Copiado ✓'; }
  catch { $('#u-copiar').textContent = 'Selecione e copie o link acima'; }
});

const canais = $$('.canal');
const maisVendas = Math.max(...canais.map(c => +c.dataset.s));
canais.forEach(c => c.insertAdjacentHTML('beforeend', '<i></i><span></span><em></em>'));
function validar() {
  const meta = +$('#meta').value;
  $('#o-meta').textContent = real(meta);
  let bons = 0;
  canais.forEach(c => {
    const custo = c.dataset.v / c.dataset.s;
    const [classe, rotulo] = custo <= meta ? ['escalar', 'Escalar'] : custo <= meta * 1.3 ? ['ajustar', 'Ajustar'] : ['revisar', 'Revisar'];
    if (classe === 'escalar') bons++;
    c.querySelector('i').style.transform = `scaleX(${c.dataset.s / maisVendas})`;
    c.querySelector('span').textContent = `${c.dataset.s} vendas · ${real(custo)} por venda`;
    const selo = c.querySelector('em');
    selo.className = classe; selo.textContent = rotulo;
  });
  $('#veredito').textContent = `${bons} de ${canais.length} canais dentro da meta.`;
}
$('#meta').addEventListener('input', validar);
validar();

$('#cruzar').addEventListener('click', () => {
  const f = $('.fontes');
  f.classList.remove('cruzado'); void f.offsetWidth; f.classList.add('cruzado');
});
