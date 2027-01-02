// CS Desk: cobranças e régua de lembretes pelo WhatsApp
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { h, limpar, icone, brl, dataCurta, hoje, diasEntre, prazoTexto, somaMeses, lerValor, valorParaCampo, abrirFolha, confirmar, campo, selecao, avisar, linkWhats, preencher, primeiroNome, dataHora, vazio } from '../util.js';
import { GATILHOS, FORMAS } from '../modelos.js';
import { secao, historico, opcoesContato } from './comum.js';

let aba = 'hoje', gatilhoFiltro = '';
const ROTULO_G = Object.fromEntries(GATILHOS.map((g) => [g.chave, g.rotulo]));
const CLASSE_G = { 'D-3': 'azul', D0: 'atencao', 'D+1': 'critico', 'D+7': 'critico' };

export async function render(el, ctx, params) {
  if (params.get('aba')) aba = params.get('aba');
  gatilhoFiltro = params.get('g') || '';
  const [regua, cobrancas, contatos] = await Promise.all([ctx.api.reguaDeHoje(), ctx.dados('cobrancas', true), ctx.dados('contatos')]);
  const porId = Object.fromEntries(contatos.map((c) => [c.id, c]));
  const hj = hoje();
  const abertas = cobrancas.filter((c) => c.status === 'ABERTO').sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  const pagas = cobrancas.filter((c) => c.status === 'PAGO').sort((a, b) => (b.pago_em || '').localeCompare(a.pago_em || ''));
  const canceladas = cobrancas.filter((c) => c.status === 'CANCELADO');
  const totalAberto = abertas.reduce((s, c) => s + Number(c.valor), 0);

  const conteudo = h('div');
  const abas = [['hoje', 'Enviar hoje', regua.length], ['abertas', 'Em aberto', abertas.length], ['pagas', 'Pagas', pagas.length]];
  if (canceladas.length) abas.push(['canceladas', 'Canceladas', canceladas.length]);
  const botoesAba = abas.map(([k, t, n]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(aba === k), on: { click: () => { aba = k; gatilhoFiltro = ''; history.replaceState(null, '', '#/cobrancas?aba=' + k); marcar(); desenhar(); } } }, t, h('span', { class: 'n', text: String(n) })));
  const marcar = () => botoesAba.forEach((b, i) => b.setAttribute('aria-selected', String(abas[i][0] === aba)));
  el.append(
    h('div', { class: 'cabeca' },
      h('div', null, h('h1', { text: 'Cobranças' }), h('p', { class: 'sub', text: abertas.length ? brl(totalAberto) + ' em aberto, em ' + (abertas.length === 1 ? '1 cobrança' : abertas.length + ' cobranças') : 'Nenhuma cobrança em aberto' })),
      ctx.editor ? h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn primario', on: { click: () => abrirNovaCobranca(ctx, {}) } }, icone('novo', 18), h('span', { text: 'Nova cobrança' }))) : null),
    h('div', { class: 'barra-ferr' }, h('div', { class: 'seg', role: 'tablist', 'aria-label': 'Tipo de lista' }, botoesAba)),
    conteudo);

  function desenhar() {
    limpar(conteudo);
    if (aba === 'hoje') return conteudo.append(listaHoje());
    if (aba === 'abertas') return conteudo.append(listaAbertas());
    if (aba === 'pagas') return conteudo.append(lista(pagas, (c) => 'Paga em ' + dataHora(c.pago_em).slice(0, 5) + (c.forma_pagamento ? ', ' + c.forma_pagamento : ''), 'var(--bom)', 'Nenhuma cobrança paga nos últimos meses.'));
    return conteudo.append(lista(canceladas, () => 'Cancelada', 'var(--linha)', 'Nada cancelado.'));
  }

  function listaHoje() {
    const filtro = h('div', { class: 'filtros', css: { 'margin-bottom': '14px' } },
      [['', 'Todos', regua.length], ...GATILHOS.map((g) => [g.chave, g.rotulo, regua.filter((r) => r.gatilho === g.chave).length])].map(([k, t, n]) =>
        h('button', { type: 'button', class: 'btn p' + (gatilhoFiltro === k ? ' primario' : ''), 'aria-pressed': String(gatilhoFiltro === k), on: { click: () => { gatilhoFiltro = k; desenhar(); } } }, t + ' (' + n + ')')));
    const itens = regua.filter((r) => !gatilhoFiltro || r.gatilho === gatilhoFiltro);
    if (!regua.length) return vazio('Nenhum lembrete para hoje', 'Quando uma cobrança estiver a 3 dias do vencimento, vencer hoje ou passar do vencimento, ela aparece aqui com a mensagem pronta para o WhatsApp.');
    const ul = h('ul', { class: 'linhas' }, itens.map((r) => h('li', null, envio(r))));
    return h('div', null, filtro, itens.length ? ul : vazio('Nada neste momento da régua', 'Escolha outro filtro acima.'),
      h('p', { class: 'ajuda', css: { 'margin-top': '12px' } }, 'As mensagens da régua podem ser mudadas em Ajustes.'));
  }
  function envio(r) {
    const dias = diasEntre(hj, r.vencimento);
    const texto = preencher(r.texto, { nome: primeiroNome(r.nome) || 'cliente', valor: brl(r.valor), vencimento: dataCurta(r.vencimento), empresa: r.empresa || ctx.empresa.nome_fantasia });
    const link = linkWhats(r.telefone, texto);
    const li = h('div', { class: 'envio' });
    const marcarEnviado = async (abrir) => {
      try {
        if (abrir && link) window.open(link, '_blank', 'noopener');
        await ctx.api.registrarLembrete(r.cobranca_id, r.gatilho);
        regua.splice(regua.indexOf(r), 1);
        desenhar(); ctx.atualizarContador();
        avisar('Lembrete marcado como enviado', 'ok', { texto: 'Desfazer', fn: async () => { await ctx.api.desfazerLembrete(r.cobranca_id, r.gatilho); regua.push(r); regua.sort((a, b) => a.vencimento.localeCompare(b.vencimento)); desenhar(); ctx.atualizarContador(); } });
      } catch (e) { ctx.erro(e); }
    };
    const abrirZap = () => {
      if (!ctx.api.demo) return marcarEnviado(true);
      const f = abrirFolha({ titulo: 'Assim o cliente recebe', largura: 'pequena',
        corpo: [h('p', { class: 'texto-folha', text: 'Na versão de verdade, este botão abre o WhatsApp no número de ' + (r.nome || 'cliente') + ' com a mensagem abaixo. Você confere e envia.' }), h('p', { class: 'previa', text: texto })],
        rodape: [h('button', { type: 'button', class: 'btn', text: 'Fechar', on: { click: () => f.fechar() } }), h('button', { type: 'button', class: 'btn primario', text: 'Marcar como enviado', on: { click: () => { f.fechar(); marcarEnviado(false); } } })] });
    };
    li.append(
      h('div', { class: 'cab' }, h('b', { text: r.nome || 'Sem contato' }), h('span', { class: 'chip ' + CLASSE_G[r.gatilho] }, icone(dias < 0 ? 'alerta' : 'relogio', 14), ROTULO_G[r.gatilho])),
      h('div', { class: 'v' }, h('div', { text: brl(r.valor) }), h('div', { class: 'ajuda', text: prazoTexto(dias) })),
      h('p', { class: 'msg', text: texto }),
      ctx.editor ? h('div', { class: 'botoes' },
        link || ctx.api.demo ? h('button', { type: 'button', class: 'btn zap', on: { click: abrirZap } }, icone('conversa', 18), h('span', { text: 'Abrir no WhatsApp' }))
          : h('button', { type: 'button', class: 'btn', on: { click: async () => { const { abrirContato } = await import('./contatos.js'); abrirContato(ctx, porId[r.contato_id] || null, () => { ctx.esquecer('contatos'); ctx.recarregar(); }); } } }, icone('editar', 18), h('span', { text: 'Sem WhatsApp: cadastrar número' })),
        h('button', { type: 'button', class: 'btn', text: 'Já enviei', on: { click: () => marcarEnviado(false) } }),
        h('button', { type: 'button', class: 'btn fantasma', text: 'Já pagou', on: { click: () => marcarPaga(ctx, cobrancas.find((c) => c.id === r.cobranca_id)) } })) : null);
    return li;
  }
  function listaAbertas() {
    if (!abertas.length) return vazio('Nenhuma cobrança em aberto', 'Crie uma cobrança para acompanhar quem ainda vai pagar e receber os lembretes na hora certa.', ctx.editor ? h('button', { type: 'button', class: 'btn primario', text: 'Nova cobrança', on: { click: () => abrirNovaCobranca(ctx, {}) } }) : null);
    const grupos = [
      ['Atrasadas', abertas.filter((c) => c.vencimento < hj), 'var(--critico)'],
      ['Vencem nos próximos 7 dias', abertas.filter((c) => c.vencimento >= hj && diasEntre(hj, c.vencimento) <= 7), 'var(--atencao)'],
      ['Mais para frente', abertas.filter((c) => diasEntre(hj, c.vencimento) > 7), 'var(--cobalto)'],
    ].filter(([, l]) => l.length);
    return h('div', null, grupos.map(([t, l, cor]) => h('section', { class: 'grupo' },
      h('div', { class: 'grupo-topo' }, h('h2', { text: t }), h('span', { text: brl(l.reduce((s, c) => s + Number(c.valor), 0)) })),
      lista(l, (c) => prazoTexto(diasEntre(hj, c.vencimento)) + ' (' + dataCurta(c.vencimento) + ')', cor))));
  }
  function lista(l, sub, cor, textoVazio) {
    if (!l.length) return vazio(textoVazio);
    return h('ul', { class: 'linhas' }, l.map((c) => {
      const ct = porId[c.contato_id];
      return h('li', null, h('button', { type: 'button', class: 'linha', css: { '--marca': cor }, on: { click: () => abrirCobranca(ctx, c) } },
        h('span', null, h('span', { class: 't', css: { display: 'block' }, text: ct?.nome || 'Sem contato' }), h('span', { class: 's', css: { display: 'block' }, text: (c.descricao ? c.descricao + ', ' : '') + sub(c) })),
        h('span', { class: 'lado' }, h('span', { class: 'v', text: brl(c.valor) }), c.lembretes?.length ? h('span', { class: 'ajuda', text: c.lembretes.length === 1 ? '1 lembrete enviado' : c.lembretes.length + ' lembretes enviados' }) : null)));
    }));
  }
  marcar(); desenhar();
}

// marcar como paga, com a forma de pagamento
export function marcarPaga(ctx, c, depois) {
  if (!c) return;
  let forma = c.forma_pagamento || 'Pix';
  const botoes = FORMAS.map((f) => h('button', { type: 'button', 'aria-pressed': String(f === forma), text: f, on: { click: () => { forma = f; botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === forma))); } } }));
  const ok = h('button', { type: 'button', class: 'btn primario', text: 'Confirmar pagamento', on: { click: async () => {
    ok.disabled = true;
    try {
      await ctx.api.salvarCobranca({ id: c.id, status: 'PAGO', forma_pagamento: forma });
      f.fechar(); ctx.esquecer('cobrancas'); ctx.atualizarContador();
      avisar('Pagamento registrado', 'ok', { texto: 'Desfazer', fn: async () => { await ctx.api.salvarCobranca({ id: c.id, status: 'ABERTO', forma_pagamento: null }); ctx.esquecer('cobrancas'); ctx.atualizarContador(); depois ? depois() : ctx.recarregar(); } });
      depois ? depois() : ctx.recarregar();
    } catch (e) { ok.disabled = false; ctx.erro(e); }
  } } });
  const f = abrirFolha({ titulo: 'Registrar pagamento', subtitulo: brl(c.valor) + (c.descricao ? ', ' + c.descricao : ''), largura: 'pequena',
    corpo: [h('p', { class: 'texto-folha', text: 'Como o cliente pagou?' }), h('div', { class: 'seg', css: { 'flex-wrap': 'wrap' }, role: 'group', 'aria-label': 'Forma de pagamento' }, botoes)],
    rodape: [h('button', { type: 'button', class: 'btn', text: 'Voltar', on: { click: () => f.fechar() } }), ok] });
}

function formularioCobranca(ctx, c, contatos, nova) {
  const so = !ctx.editor || (c && c.status !== 'ABERTO');
  const f = {
    contato: selecao(opcoesContato(contatos, c?.contato_id), c?.contato_id || '', { disabled: so }),
    descricao: h('input', { type: 'text', maxlength: '300', value: c?.descricao || '', placeholder: 'Ex.: Pedido do dia 20, parcela 1 de 3', disabled: so }),
    valor: h('input', { type: 'text', inputmode: 'decimal', value: valorParaCampo(c?.valor), placeholder: '0,00', disabled: so, autofocus: nova && !!c?.contato_id }),
    vencimento: h('input', { type: 'date', value: c?.vencimento || hoje(), disabled: so }),
    vezes: selecao(Array.from({ length: 12 }, (_, i) => [String(i + 1), i ? (i + 1) + ' vezes, uma por mês' : 'Uma vez só']), '1'),
  };
  const el = h('div', { class: 'grade' },
    campo('Quem paga', f.contato, 'A régua usa o WhatsApp cadastrado neste contato.'),
    campo('Descrição', f.descricao),
    h('div', { class: 'grade duas' }, campo(nova ? 'Valor de cada parcela (R$)' : 'Valor (R$)', f.valor), campo(nova ? 'Primeiro vencimento' : 'Vencimento', f.vencimento)),
    nova ? campo('Repetir', f.vezes, 'Para crediário e mensalidade: cria uma cobrança por mês, no mesmo dia.') : null);
  const ler = () => {
    const valor = lerValor(f.valor.value);
    if (!(valor > 0)) { f.valor.setAttribute('aria-invalid', 'true'); f.valor.focus(); throw new Error('Informe um valor maior que zero, como 150,00.'); }
    if (!f.vencimento.value) { f.vencimento.focus(); throw new Error('Escolha a data de vencimento.'); }
    return { contato_id: f.contato.value || null, descricao: f.descricao.value.trim() || null, valor, vencimento: f.vencimento.value, vezes: Number(f.vezes.value) };
  };
  return { el, ler, f };
}

export async function abrirNovaCobranca(ctx, pre = {}, aoSalvar) {
  const contatos = await ctx.dados('contatos');
  const form = formularioCobranca(ctx, { ...pre, status: 'ABERTO' }, contatos, true);
  const salvar = h('button', { type: 'button', class: 'btn primario', text: 'Criar cobrança', on: { click: async () => {
    try {
      const d = form.ler(); salvar.disabled = true;
      for (let i = 0; i < d.vezes; i++) {
        const descricao = d.vezes > 1 ? (d.descricao ? d.descricao + ', ' : '') + 'parcela ' + (i + 1) + ' de ' + d.vezes : d.descricao;
        await ctx.api.salvarCobranca({ item_id: pre.item_id || null, contato_id: d.contato_id, descricao, valor: d.valor, vencimento: somaMeses(d.vencimento, i) });
      }
      folha.fechar(); ctx.esquecer('cobrancas'); ctx.atualizarContador();
      avisar(d.vezes > 1 ? d.vezes + ' cobranças criadas' : 'Cobrança criada');
      aoSalvar ? aoSalvar() : ctx.recarregar();
    } catch (e) { salvar.disabled = false; ctx.erro(e); }
  } } });
  const folha = abrirFolha({ titulo: 'Nova cobrança', corpo: form.el, rodape: [h('button', { type: 'button', class: 'btn', text: 'Cancelar', on: { click: () => folha.fechar() } }), salvar] });
}

export async function abrirCobranca(ctx, c, aoMudar) {
  const depois = aoMudar || (() => { ctx.esquecer('cobrancas'); ctx.recarregar(); });
  const contatos = await ctx.dados('contatos');
  const ct = contatos.find((x) => x.id === c.contato_id);
  const form = formularioCobranca(ctx, c, contatos, false);
  const hj = hoje(), dias = diasEntre(hj, c.vencimento);
  const estado = c.status === 'PAGO' ? h('span', { class: 'chip bom' }, icone('check', 14), 'Paga em ' + dataHora(c.pago_em).slice(0, 5) + (c.forma_pagamento ? ', ' + c.forma_pagamento : ''))
    : c.status === 'CANCELADO' ? h('span', { class: 'chip', text: 'Cancelada' })
      : h('span', { class: 'chip ' + (dias < 0 ? 'critico' : dias <= 7 ? 'atencao' : 'azul') }, icone(dias < 0 ? 'alerta' : 'relogio', 14), prazoTexto(dias));
  const lembretes = c.lembretes?.length ? h('ul', { class: 'mini-lista' }, [...c.lembretes].sort((a, b) => a.enviado_em.localeCompare(b.enviado_em)).map((l) => h('li', null, h('span', { text: ROTULO_G[l.gatilho] }), h('span', { class: 'ajuda', text: dataHora(l.enviado_em) + (ctx.nomeUsuario(l.enviado_por) ? ', por ' + ctx.nomeUsuario(l.enviado_por) : '') })))) : h('p', { class: 'ajuda', text: 'Nenhum lembrete enviado ainda.' });
  const histCaixa = h('div', null, h('p', { class: 'ajuda', text: 'Carregando o histórico' }));
  const mudarStatus = async (status, msg) => {
    try { await ctx.api.salvarCobranca({ id: c.id, status, ...(status !== 'PAGO' ? { forma_pagamento: null } : {}) }); folha.fechar(); avisar(msg); ctx.atualizarContador(); depois(); } catch (e) { ctx.erro(e); }
  };
  const salvar = h('button', { type: 'button', class: 'btn', text: 'Salvar', on: { click: async () => {
    try { const d = form.ler(); delete d.vezes; salvar.disabled = true; await ctx.api.salvarCobranca({ id: c.id, ...d }); folha.fechar(); avisar('Cobrança salva'); ctx.atualizarContador(); depois(); }
    catch (e) { salvar.disabled = false; ctx.erro(e); }
  } } });
  const rodape = [];
  if (ctx.admin) rodape.push(h('button', { type: 'button', class: 'btn perigo esq', 'aria-label': 'Apagar cobrança', on: { click: async () => {
    if (!(await confirmar({ titulo: 'Apagar esta cobrança?', texto: 'Ela sai da lista e da régua. Para guardar o registro, prefira cancelar.', ok: 'Apagar', perigo: true }))) return;
    try { await ctx.api.apagarCobranca(c.id); folha.fechar(); avisar('Cobrança apagada'); ctx.atualizarContador(); depois(); } catch (e) { ctx.erro(e); }
  } } }, icone('lixo', 18)));
  if (ctx.editor) {
    if (c.status === 'ABERTO') rodape.push(h('button', { type: 'button', class: 'btn fantasma', text: 'Cancelar cobrança', on: { click: async () => { if (await confirmar({ titulo: 'Cancelar esta cobrança?', texto: 'Ela sai da régua e do total em aberto. Dá para reabrir depois.', ok: 'Cancelar cobrança' })) mudarStatus('CANCELADO', 'Cobrança cancelada'); } } }), salvar,
      h('button', { type: 'button', class: 'btn primario', on: { click: () => { folha.fechar(); marcarPaga(ctx, c, depois); } } }, icone('check', 18), h('span', { text: 'Registrar pagamento' })));
    else rodape.push(h('button', { type: 'button', class: 'btn primario', text: 'Reabrir cobrança', on: { click: () => mudarStatus('ABERTO', 'Cobrança reaberta') } }));
  } else rodape.push(h('button', { type: 'button', class: 'btn', text: 'Fechar', on: { click: () => folha.fechar() } }));
  const zap = ct?.telefone_whatsapp && !ctx.api.demo && c.status === 'ABERTO' ? linkWhats(ct.telefone_whatsapp, 'Olá, ' + primeiroNome(ct.nome) + '! ') : null;
  const folha = abrirFolha({ titulo: ct?.nome || 'Cobrança', subtitulo: brl(c.valor) + (c.descricao ? ', ' + c.descricao : ''), largura: 'grande',
    corpo: [h('div', { css: { display: 'flex', 'flex-wrap': 'wrap', gap: '8px', 'align-items': 'center' } }, estado, zap ? h('a', { class: 'btn p', href: zap, target: '_blank', rel: 'noopener' }, icone('conversa', 16), h('span', { text: 'Conversar no WhatsApp' })) : null),
      form.el, secao('Lembretes da régua', lembretes), secao('Histórico', histCaixa)], rodape });
  try { limpar(histCaixa).append(historico(await ctx.api.historico(c.id), ctx)); } catch { limpar(histCaixa).append(h('p', { class: 'ajuda', text: 'O histórico não carregou.' })); }
}
