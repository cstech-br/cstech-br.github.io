// CS Desk: quadro de pedidos e atendimentos
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { h, limpar, icone, brl, dataCurta, hoje, lerValor, valorParaCampo, normalizar, abrirFolha, confirmar, campo, selecao, avisar, linkWhats, duracao, haQuanto } from '../util.js';
import { pavio, situacaoPrazo, avatar, historico, secao, opcoesContato } from './comum.js';

let filtro = { texto: '', resp: 'todos', parados: false };
let rolagem = 0;
let ativo = null; // arraste em andamento (um só por vez)
document.addEventListener('touchmove', (e) => { if (ativo) { e.preventDefault(); ativo.andar(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
document.addEventListener('keydown', (e) => { if (ativo && e.key === 'Escape') ativo.terminar(true); });
const PRAZOS = [[null, 'Sem prazo'], [1, '1 hora'], [2, '2 horas'], [4, '4 horas'], [8, '8 horas'], [24, '1 dia'], [48, '2 dias'], [72, '3 dias'], [168, '7 dias'], [720, '30 dias']];
export { PRAZOS };

export async function render(el, ctx, params) {
  const [etapas, itens, contatos] = await Promise.all([ctx.dados('etapas'), ctx.dados('itens', true), ctx.dados('contatos')]);
  const usuarios = ctx.cache.usuarios || [];
  const porId = Object.fromEntries(contatos.map((c) => [c.id, c]));
  const emAndamento = itens.filter((i) => etapas.find((e) => e.id === i.etapa_id)?.tipo !== 'final').length;

  const busca = h('input', { type: 'search', placeholder: 'Buscar cartão ou contato', value: filtro.texto, 'aria-label': 'Buscar cartão ou contato', on: { input: (e) => { filtro.texto = e.target.value; desenhar(); } } });
  const resp = selecao([['todos', 'Todas as pessoas'], ['meus', 'Só os meus'], ['ninguem', 'Sem responsável'], ...usuarios.filter((u) => u.ativo).map((u) => [u.id, u.nome])], filtro.resp, { 'aria-label': 'Filtrar por responsável', on: { change: (e) => { filtro.resp = e.target.value; desenhar(); } } });
  resp.style.width = 'auto';
  const parados = h('button', { type: 'button', class: 'btn', 'aria-pressed': String(filtro.parados), on: { click: () => { filtro.parados = !filtro.parados; parados.setAttribute('aria-pressed', String(filtro.parados)); desenhar(); } } }, icone('alerta', 18), h('span', { text: 'Só os parados' }));
  const quadro = h('div', { class: 'quadro', role: 'list', 'aria-label': 'Etapas', on: { scroll: () => { rolagem = quadro.scrollLeft; marcarSalto(); } } });
  const saltos = h('div', { class: 'saltos', 'aria-label': 'Ir para a etapa' });

  el.append(
    h('div', { class: 'cabeca' },
      h('div', null, h('h1', { text: 'Quadro' }), h('p', { class: 'sub', text: emAndamento === 1 ? '1 cartão em andamento' : emAndamento + ' cartões em andamento' })),
      ctx.editor ? h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn primario', on: { click: () => novoCartao(ctx, etapas[0]?.id) } }, icone('novo', 18), h('span', { text: 'Novo cartão' }))) : null),
    h('div', { class: 'quadro-barra' }, h('label', { class: 'busca' }, icone('busca', 18), busca), resp, parados),
    saltos, quadro,
    ctx.editor ? h('p', { class: 'ajuda', css: { 'margin-top': '4px' }, text: 'Arraste os cartões para mudar de etapa. No celular, segure o cartão por um instante antes de arrastar. No teclado, use Alt e as setas.' }) : null);

  function passa(i) {
    if (filtro.resp === 'meus' && i.responsavel_id !== ctx.usuario.id) return false;
    if (filtro.resp === 'ninguem' && i.responsavel_id) return false;
    if (!['todos', 'meus', 'ninguem'].includes(filtro.resp) && i.responsavel_id !== filtro.resp) return false;
    if (filtro.parados && situacaoPrazo(i, etapas.find((e) => e.id === i.etapa_id)).nivel !== 'critico') return false;
    if (filtro.texto) {
      const t = normalizar(filtro.texto), c = porId[i.contato_id];
      if (!normalizar(i.titulo + ' ' + (c?.nome || '') + ' ' + Object.values(i.campos_custom || {}).join(' ')).includes(t)) return false;
    }
    return true;
  }
  function desenhar() {
    limpar(quadro); limpar(saltos);
    for (const etapa of etapas) {
      const todosDaEtapa = itens.filter((i) => i.etapa_id === etapa.id).sort((a, b) => a.posicao - b.posicao);
      const lista = todosDaEtapa.filter(passa);
      const nParados = todosDaEtapa.filter((i) => situacaoPrazo(i, etapa).nivel === 'critico').length;
      const cartoes = h('div', { class: 'cartoes' }, lista.map((i) => cartao(i, etapa)));
      if (!lista.length) cartoes.append(h('p', { class: 'ajuda', css: { padding: '10px 6px' }, text: todosDaEtapa.length ? 'Nenhum cartão com esse filtro.' : etapa.tipo === 'final' ? 'Os concluídos dos últimos 30 dias aparecem aqui.' : 'Nada nesta etapa.' }));
      const col = h('section', { class: 'coluna' + (etapa.tipo === 'final' ? ' concluido' : ''), role: 'listitem', 'data-etapa': etapa.id, 'aria-label': etapa.nome + ', ' + lista.length + ' cartões' },
        h('header', { class: 'coluna-topo' },
          h('div', { class: 'l1' }, h('span', { class: 'ponto', css: { '--cor': etapa.cor } }), h('h2', { text: etapa.nome }), h('span', { class: 'qtd', text: String(lista.length) })),
          h('div', { class: 'l2' }, h('span', { class: 'prazo', title: 'Tempo que um cartão pode ficar nesta etapa', text: etapa.tipo === 'final' ? 'Últimos 30 dias' : etapa.sla_horas ? 'Prazo de ' + duracao(etapa.sla_horas) : 'Sem prazo' }),
            nParados ? h('span', { class: 'chip critico', title: 'Cartões que passaram do prazo desta etapa' }, icone('alerta', 14), nParados === 1 ? '1 parado' : nParados + ' parados') : null)),
        cartoes,
        ctx.editor ? h('div', { class: 'coluna-pe' }, h('button', { type: 'button', class: 'btn p', on: { click: () => novoCartao(ctx, etapa.id) } }, icone('novo', 16), h('span', { text: 'Adicionar' }))) : null);
      quadro.append(col);
      saltos.append(h('button', { type: 'button', 'data-etapa': etapa.id, on: { click: () => col.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' }) } }, h('span', { class: 'ponto', css: { '--cor': etapa.cor } }), etapa.nome, h('span', { class: 'n', text: String(lista.length) })));
    }
    quadro.scrollLeft = rolagem;
    marcarSalto();
  }
  function marcarSalto() {
    const cols = [...quadro.children];
    const i = cols.findIndex((c) => c.offsetLeft + c.offsetWidth / 2 > quadro.scrollLeft + 10);
    [...saltos.children].forEach((b, j) => b.setAttribute('aria-current', String(j === Math.max(0, i))));
  }
  function cartao(item, etapa) {
    const c = porId[item.contato_id], resp = usuarios.find((u) => u.id === item.responsavel_id);
    const campo1 = (ctx.empresa.config?.campos || []).map((f) => [f, item.campos_custom?.[f.chave]]).find(([, v]) => v);
    const atrasado = item.data_limite && item.data_limite < hoje() && etapa.tipo !== 'final';
    const el = h('article', { class: 'cartao', tabindex: '0', role: 'button', 'data-id': item.id, 'aria-label': item.titulo + (c ? ', ' + c.nome : '') + ', ' + etapa.nome,
      on: {
        click: () => { if (!ignorarClique) abrirCartao(ctx, item); },
        keydown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirCartao(ctx, item); return; }
          if (!ctx.editor || !e.altKey) return;
          const idx = etapas.findIndex((x) => x.id === item.etapa_id);
          if (e.key === 'ArrowRight' && idx < etapas.length - 1) { e.preventDefault(); moverPara(item, etapas[idx + 1].id, 'fim'); }
          if (e.key === 'ArrowLeft' && idx > 0) { e.preventDefault(); moverPara(item, etapas[idx - 1].id, 'fim'); }
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); reordenar(item, e.key === 'ArrowUp' ? -1 : 1); }
        },
      } },
      h('p', { class: 't', text: item.titulo }),
      (c || item.valor_previsto != null) ? h('div', { class: 'm' }, h('span', { class: 'quem', text: c?.nome || '' }), item.valor_previsto != null ? h('b', { text: brl(item.valor_previsto) }) : null) : null,
      campo1 ? h('p', { class: 'extra', text: campo1[0].rotulo + ': ' + (campo1[0].tipo === 'data' ? dataCurta(campo1[1]) : campo1[1]) }) : null,
      atrasado ? h('span', { class: 'chip critico' }, icone('calendario', 14), 'Prazo era ' + dataCurta(item.data_limite)) : item.data_limite && etapa.tipo !== 'final' ? h('span', { class: 'chip' }, icone('calendario', 14), 'Até ' + dataCurta(item.data_limite)) : null,
      h('div', { class: 'pe' }, pavio(item, etapa), avatar(resp?.nome, true)));
    if (ctx.editor) arrastavel(el, item);
    return el;
  }

  // mover: grava aqui na hora e confirma no banco
  async function gravarPosicao(item, etapaId, posicao) {
    const antes = { etapa_id: item.etapa_id, posicao: item.posicao, entrou_na_etapa_em: item.entrou_na_etapa_em };
    const mudouEtapa = antes.etapa_id !== etapaId;
    Object.assign(item, { etapa_id: etapaId, posicao }, mudouEtapa ? { entrou_na_etapa_em: new Date().toISOString() } : {});
    desenhar();
    if (mudouEtapa) requestAnimationFrame(() => quadro.querySelector('[data-id="' + item.id + '"]')?.focus({ preventScroll: true }));
    try {
      Object.assign(item, await ctx.api.moverItem(item.id, etapaId, posicao));
      if (mudouEtapa) avisar('Movido para ' + etapas.find((e) => e.id === etapaId).nome, 'ok', { texto: 'Desfazer', fn: () => gravarPosicao(item, antes.etapa_id, antes.posicao) });
      desenhar();
    } catch (e) { Object.assign(item, antes); desenhar(); ctx.erro(e); }
  }
  function posicaoEntre(antesId, depoisId) {
    const a = itens.find((i) => i.id === antesId), d = itens.find((i) => i.id === depoisId);
    if (!a && !d) return 1;
    if (!a) return d.posicao - 1;
    if (!d) return a.posicao + 1;
    return (a.posicao + d.posicao) / 2;
  }
  function moverPara(item, etapaId, onde) {
    const col = itens.filter((i) => i.etapa_id === etapaId && i.id !== item.id).sort((a, b) => a.posicao - b.posicao);
    gravarPosicao(item, etapaId, onde === 'fim' ? (col.length ? col[col.length - 1].posicao + 1 : 1) : posicaoEntre(null, col[0]?.id));
  }
  function reordenar(item, direcao) {
    const col = itens.filter((i) => i.etapa_id === item.etapa_id && passa(i)).sort((a, b) => a.posicao - b.posicao);
    const j = col.findIndex((i) => i.id === item.id), alvo = j + direcao;
    if (alvo < 0 || alvo >= col.length) return;
    const resto = col.filter((i) => i.id !== item.id);
    gravarPosicao(item, item.etapa_id, posicaoEntre(resto[alvo - 1]?.id, resto[alvo]?.id));
    requestAnimationFrame(() => quadro.querySelector('[data-id="' + item.id + '"]')?.focus());
  }

  // arrastar: mouse direto; no toque, segurar antes de arrastar (assim a tela continua rolando)
  let ignorarClique = false, arraste = null;
  function arrastavel(el, item) {
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const x0 = e.clientX, y0 = e.clientY;
      const mover = (ev) => {
        if (!arraste && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 5) comecar(el, item, ev.clientX, ev.clientY);
        if (arraste) andar(ev.clientX, ev.clientY);
      };
      const soltar = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); if (arraste) terminar(false); };
      window.addEventListener('pointermove', mover);
      window.addEventListener('pointerup', soltar);
    });
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0], x0 = t.clientX, y0 = t.clientY;
      let ultimo = { x: x0, y: y0 };
      const relogio = setTimeout(() => { comecar(el, item, ultimo.x, ultimo.y); navigator.vibrate?.(12); }, 380);
      const mover = (ev) => { const p = ev.touches[0]; ultimo = { x: p.clientX, y: p.clientY }; if (!arraste && Math.hypot(p.clientX - x0, p.clientY - y0) > 8) clearTimeout(relogio); };
      const fim = (ev) => { clearTimeout(relogio); el.removeEventListener('touchmove', mover); el.removeEventListener('touchend', fim); el.removeEventListener('touchcancel', fim); if (arraste) terminar(ev.type === 'touchcancel'); };
      el.addEventListener('touchmove', mover, { passive: true });
      el.addEventListener('touchend', fim);
      el.addEventListener('touchcancel', fim);
    }, { passive: true });
    el.addEventListener('contextmenu', (e) => { if (arraste) e.preventDefault(); });
  }
  function comecar(el, item, x, y) {
    const r = el.getBoundingClientRect();
    const voando = el.cloneNode(true);
    voando.classList.add('voando'); voando.removeAttribute('tabindex');
    Object.assign(voando.style, { width: r.width + 'px', left: r.left + 'px', top: r.top + 'px' });
    const vaga = h('div', { class: 'vaga', css: { height: r.height + 'px' } });
    el.after(vaga); el.classList.add('arrastado');
    document.body.append(voando);
    arraste = { item, el, voando, vaga, dx: x - r.left, dy: y - r.top, x, y, quadro };
    ativo = { andar, terminar };
    document.body.classList.add('arrastando');
    requestAnimationFrame(rolarSozinho);
  }
  function andar(x, y) {
    if (!arraste) return;
    arraste.x = x; arraste.y = y;
    arraste.voando.style.left = x - arraste.dx + 'px';
    arraste.voando.style.top = y - arraste.dy + 'px';
    const col = document.elementFromPoint(x, y)?.closest('.coluna');
    for (const c of quadro.querySelectorAll('.coluna.alvo')) if (c !== col) c.classList.remove('alvo');
    if (!col) return;
    col.classList.add('alvo');
    const lista = col.querySelector('.cartoes');
    lista.querySelector(':scope > p.ajuda')?.setAttribute('hidden', '');
    let antesDe = null;
    for (const c of lista.querySelectorAll(':scope > .cartao:not(.arrastado)')) { const r = c.getBoundingClientRect(); if (y < r.top + r.height / 2) { antesDe = c; break; } }
    if (antesDe) { if (arraste.vaga.nextSibling !== antesDe) lista.insertBefore(arraste.vaga, antesDe); }
    else if (lista.lastElementChild !== arraste.vaga) lista.append(arraste.vaga);
  }
  function rolarSozinho() {
    if (!arraste) return;
    const { x, y } = arraste, r = quadro.getBoundingClientRect(), borda = 56;
    if (x < r.left + borda) quadro.scrollLeft -= 14; else if (x > r.right - borda) quadro.scrollLeft += 14;
    if (y < 80) window.scrollBy(0, -12); else if (y > window.innerHeight - 90) window.scrollBy(0, 12);
    const lista = document.elementFromPoint(x, y)?.closest('.cartoes');
    if (lista && lista.scrollHeight > lista.clientHeight) { const lr = lista.getBoundingClientRect(); if (y < lr.top + 40) lista.scrollTop -= 10; else if (y > lr.bottom - 40) lista.scrollTop += 10; }
    if (x < r.left + borda || x > r.right - borda) andar(x, y);
    requestAnimationFrame(rolarSozinho);
  }
  function terminar(cancelar) {
    const { vaga, el, voando, item } = arraste;
    const lista = vaga.parentElement, col = lista?.closest('.coluna');
    const vizinho = (dir) => { let n = vaga[dir]; while (n && !(n.classList?.contains('cartao') && !n.classList.contains('arrastado'))) n = n[dir]; return n?.dataset.id || null; };
    const antesId = vizinho('previousElementSibling'), depoisId = vizinho('nextElementSibling');
    voando.remove(); vaga.remove(); el.classList.remove('arrastado'); arraste = null; ativo = null;
    document.body.classList.remove('arrastando');
    for (const c of quadro.querySelectorAll('.coluna.alvo')) c.classList.remove('alvo');
    ignorarClique = true; setTimeout(() => { ignorarClique = false; }, 350);
    if (cancelar || !col) { desenhar(); return; }
    const etapaId = col.dataset.etapa, nova = posicaoEntre(antesId, depoisId);
    if (etapaId === item.etapa_id) {
      const lo = Math.min(item.posicao, nova), hi = Math.max(item.posicao, nova);
      if (!itens.some((i) => i.etapa_id === etapaId && i.id !== item.id && i.posicao > lo && i.posicao < hi)) { desenhar(); return; }
    }
    gravarPosicao(item, etapaId, nova);
  }

  desenhar();
  const foco = params.get('etapa');
  if (foco) requestAnimationFrame(() => quadro.querySelector('[data-etapa="' + foco + '"]')?.scrollIntoView({ inline: 'start', block: 'nearest' }));
  const abrir = params.get('abrir');
  if (abrir) { const it = itens.find((i) => i.id === abrir); if (it) setTimeout(() => abrirCartao(ctx, it), 50); }
}

// ficha do cartão
function formulario(ctx, item, etapaPadrao, etapas, contatos) {
  const so = !ctx.editor;
  const usuarios = (ctx.cache.usuarios || []).filter((u) => u.ativo || u.id === item?.responsavel_id);
  const f = {
    titulo: h('input', { type: 'text', value: item?.titulo || '', maxlength: '200', required: true, disabled: so, autofocus: !item, placeholder: 'Ex.: Bolo de aniversário 2 kg' }),
    etapa: selecao(etapas.map((e) => [e.id, e.nome]), item?.etapa_id || etapaPadrao, { disabled: so }),
    contato: selecao(opcoesContato(contatos, item?.contato_id), item?.contato_id || '', { disabled: so }),
    resp: selecao([['', 'Ninguém'], ...usuarios.map((u) => [u.id, u.nome])], item ? item.responsavel_id || '' : ctx.usuario.id, { disabled: so }),
    valor: h('input', { type: 'text', inputmode: 'decimal', value: valorParaCampo(item?.valor_previsto), placeholder: '0,00', disabled: so }),
    limite: h('input', { type: 'date', value: item?.data_limite || '', disabled: so }),
    descricao: h('textarea', { rows: '3', maxlength: '4000', value: item?.descricao || '', disabled: so, placeholder: 'Anotações para a equipe' }),
    extras: {},
  };
  for (const c of ctx.empresa.config?.campos || []) {
    const v = item?.campos_custom?.[c.chave] || '';
    f.extras[c.chave] = c.tipo === 'data' ? h('input', { type: 'date', value: v, disabled: so }) : c.tipo === 'opcao' ? selecao([['', 'Escolha'], ...c.opcoes.map((o) => [o, o])], v, { disabled: so }) : h('input', { type: 'text', value: v, maxlength: '200', disabled: so });
  }
  const novoContato = ctx.editor ? h('button', { type: 'button', class: 'btn p fantasma', on: { click: async () => {
    const { abrirContato } = await import('./contatos.js');
    abrirContato(ctx, null, (c) => { ctx.esquecer('contatos'); f.contato.append(h('option', { value: c.id, text: c.nome })); f.contato.value = c.id; });
  } } }, icone('novo', 16), h('span', { text: 'Novo contato' })) : null;
  const el = h('div', { class: 'grade' },
    campo('Título', f.titulo),
    h('div', { class: 'grade duas' }, campo('Etapa', f.etapa), campo('Responsável', f.resp)),
    h('div', { class: 'campo' }, h('label', { for: (f.contato.id = 'ct' + Math.random().toString(36).slice(2, 7)), text: 'Contato' }), f.contato, novoContato && h('div', null, novoContato)),
    h('div', { class: 'grade duas' }, campo('Valor previsto (R$)', f.valor), campo('Prazo final', f.limite, 'Opcional. O cartão fica vermelho depois dessa data.')),
    Object.keys(f.extras).length ? h('div', { class: 'grade duas' }, (ctx.empresa.config?.campos || []).map((c) => campo(c.rotulo, f.extras[c.chave]))) : null,
    campo('Anotações', f.descricao));
  const ler = () => {
    const titulo = f.titulo.value.trim();
    if (!titulo) { f.titulo.setAttribute('aria-invalid', 'true'); f.titulo.focus(); throw new Error('Dê um nome para o cartão.'); }
    const valor = f.valor.value.trim() ? lerValor(f.valor.value) : null;
    if (f.valor.value.trim() && (valor == null || valor < 0)) { f.valor.setAttribute('aria-invalid', 'true'); f.valor.focus(); throw new Error('Confira o valor: use só números, como 150,00.'); }
    const campos_custom = {};
    for (const [k, inp] of Object.entries(f.extras)) if (inp.value) campos_custom[k] = inp.value;
    return { titulo, etapa_id: f.etapa.value, contato_id: f.contato.value || null, responsavel_id: f.resp.value || null, valor_previsto: valor, data_limite: f.limite.value || null, descricao: f.descricao.value.trim() || null, campos_custom };
  };
  return { el, ler, f };
}

export async function novoCartao(ctx, etapaId, aoSalvar) {
  const [etapas, contatos] = await Promise.all([ctx.dados('etapas'), ctx.dados('contatos')]);
  const form = formulario(ctx, null, etapaId || etapas[0]?.id, etapas, contatos);
  const salvar = h('button', { type: 'button', class: 'btn primario', text: 'Criar cartão', on: { click: async () => {
    try {
      const d = form.ler(); salvar.disabled = true;
      const itens = ctx.cache.itens || [];
      const col = itens.filter((i) => i.etapa_id === d.etapa_id).sort((a, b) => a.posicao - b.posicao);
      await ctx.api.salvarItem({ ...d, posicao: col.length ? col[col.length - 1].posicao + 1 : 1 });
      folha.fechar(); avisar('Cartão criado'); ctx.esquecer('itens'); aoSalvar ? aoSalvar() : ctx.recarregar();
    } catch (e) { salvar.disabled = false; ctx.erro(e); }
  } } });
  const folha = abrirFolha({ titulo: 'Novo cartão', corpo: form.el, rodape: [h('button', { type: 'button', class: 'btn', text: 'Cancelar', on: { click: () => folha.fechar() } }), salvar] });
}

export async function abrirCartao(ctx, item, aoMudar) {
  const depois = aoMudar || (() => { ctx.esquecer('itens'); ctx.recarregar(); });
  const [etapas, contatos] = await Promise.all([ctx.dados('etapas'), ctx.dados('contatos')]);
  const etapa = etapas.find((e) => e.id === item.etapa_id), contato = contatos.find((c) => c.id === item.contato_id);
  const form = formulario(ctx, item, item.etapa_id, etapas, contatos);
  const histCaixa = h('div', null, h('p', { class: 'ajuda', text: 'Carregando o histórico' }));
  const cobCaixa = h('div');
  const s = situacaoPrazo(item, etapa);
  const sub = etapa.nome + ', ' + (etapa.tipo === 'final' ? 'concluído ' + haQuanto(item.concluido_em || item.entrou_na_etapa_em) : 'nesta etapa ' + haQuanto(item.entrou_na_etapa_em)) + (s.nivel === 'critico' ? ' (passou do prazo de ' + duracao(etapa.sla_horas) + ')' : '');
  const zap = contato?.telefone_whatsapp && !ctx.api.demo ? linkWhats(contato.telefone_whatsapp, 'Olá, ' + contato.nome.split(' ')[0] + '! ') : null;
  const atalhos = h('div', { class: 'acoes', css: { display: 'flex', 'flex-wrap': 'wrap', gap: '8px' } },
    ctx.editor ? h('button', { type: 'button', class: 'btn p', on: { click: async () => {
      const { abrirNovaCobranca } = await import('./cobrancas.js');
      abrirNovaCobranca(ctx, { item_id: item.id, contato_id: item.contato_id, valor: item.valor_previsto, descricao: item.titulo }, () => { ctx.esquecer('cobrancas'); carregarCobrancas(); });
    } } }, icone('moeda', 16), h('span', { text: 'Gerar cobrança' })) : null,
    zap ? h('a', { class: 'btn p', href: zap, target: '_blank', rel: 'noopener' }, icone('conversa', 16), h('span', { text: 'Conversar no WhatsApp' })) : null);
  const corpo = [form.el, atalhos.childElementCount ? atalhos : null, secao('Cobranças deste cartão', cobCaixa), secao('Histórico', histCaixa)];
  const salvar = h('button', { type: 'button', class: 'btn primario', text: 'Salvar', on: { click: async () => {
    try { const d = form.ler(); salvar.disabled = true; await ctx.api.salvarItem({ id: item.id, ...d }); folha.fechar(); avisar('Cartão salvo'); depois(); }
    catch (e) { salvar.disabled = false; ctx.erro(e); }
  } } });
  const apagar = ctx.admin ? h('button', { type: 'button', class: 'btn perigo esq', on: { click: async () => {
    if (!(await confirmar({ titulo: 'Apagar este cartão?', texto: 'O cartão "' + item.titulo + '" sai do quadro. As cobranças ligadas a ele continuam na lista de cobranças.', ok: 'Apagar cartão', perigo: true }))) return;
    try { await ctx.api.apagarItem(item.id); folha.fechar(); avisar('Cartão apagado'); depois(); } catch (e) { ctx.erro(e); }
  } } }, icone('lixo', 18), h('span', { text: 'Apagar' })) : null;
  const folha = abrirFolha({ titulo: item.titulo, subtitulo: sub, corpo, largura: 'grande',
    rodape: ctx.editor ? [apagar, h('button', { type: 'button', class: 'btn', text: 'Cancelar', on: { click: () => folha.fechar() } }), salvar] : [h('button', { type: 'button', class: 'btn', text: 'Fechar', on: { click: () => folha.fechar() } })] });
  async function carregarCobrancas() {
    try {
      const todas = await ctx.dados('cobrancas');
      const minhas = todas.filter((c) => c.item_id === item.id);
      limpar(cobCaixa).append(minhas.length ? h('ul', { class: 'mini-lista' }, minhas.map((c) => h('li', null, h('span', { text: (c.descricao || 'Cobrança') + ', vence ' + dataCurta(c.vencimento) }), h('b', { text: brl(c.valor) + (c.status === 'PAGO' ? ' (paga)' : c.status === 'CANCELADO' ? ' (cancelada)' : '') })))) : h('p', { class: 'ajuda', text: 'Nenhuma cobrança ligada a este cartão.' }));
    } catch (e) { limpar(cobCaixa).append(h('p', { class: 'ajuda', text: 'Não deu para carregar as cobranças.' })); }
  }
  carregarCobrancas();
  try { limpar(histCaixa).append(historico(await ctx.api.historico(item.id), ctx, etapas)); }
  catch { limpar(histCaixa).append(h('p', { class: 'ajuda', text: 'O histórico não carregou.' })); }
}
