// CS Desk: partes usadas em mais de uma tela
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { h, icone, iniciais, brl, dataCurta, haQuanto, dataHora, horasDesde, duracao } from '../util.js';

// tempo do cartão na etapa, comparado com o prazo da etapa
export function situacaoPrazo(item, etapa) {
  if (!etapa || etapa.tipo === 'final' || !etapa.sla_horas) return { nivel: 'sem', razao: 0, horas: horasDesde(item.entrou_na_etapa_em) };
  const horas = horasDesde(item.entrou_na_etapa_em), razao = horas / etapa.sla_horas;
  return { nivel: razao >= 1 ? 'critico' : razao >= 0.75 ? 'atencao' : 'ok', razao, horas };
}
export function pavio(item, etapa) {
  const s = situacaoPrazo(item, etapa);
  if (s.nivel === 'sem') {
    if (etapa?.tipo === 'final') return h('span', { class: 'extra', text: 'Concluído ' + haQuanto(item.concluido_em || item.entrou_na_etapa_em) });
    return h('span', { class: 'extra', text: 'Nesta etapa ' + haQuanto(item.entrou_na_etapa_em) });
  }
  const texto = s.nivel === 'critico' ? 'Parado há ' + duracao(s.horas) : duracao(s.horas) + ' de ' + duracao(etapa.sla_horas);
  const titulo = s.nivel === 'critico' ? 'Passou do prazo desta etapa (' + duracao(etapa.sla_horas) + ')' : 'Tempo nesta etapa, de um prazo de ' + duracao(etapa.sla_horas);
  return h('div', { class: 'pavio ' + s.nivel, title: titulo },
    h('div', { class: 'pavio-trilho', role: 'img', 'aria-label': titulo }, h('i', { css: { width: Math.min(100, Math.max(4, s.razao * 100)) + '%' } })),
    h('span', null, s.nivel !== 'ok' ? icone(s.nivel === 'critico' ? 'alerta' : 'relogio', 13) : null, texto));
}
export const avatar = (nome, p) => (nome ? h('span', { class: 'avatar' + (p ? ' p' : ''), title: nome, text: iniciais(nome) }) : h('span', { class: 'avatar sem' + (p ? ' p' : ''), title: 'Sem responsável', 'aria-label': 'Sem responsável', text: '?' }));

// histórico (vem do registro de auditoria do banco)
const ENT = { itens_operacionais: ['criou o cartão', 'apagou o cartão'], cobrancas: ['criou a cobrança', 'apagou a cobrança'], contatos: ['cadastrou o contato', 'apagou o contato'] };
const STATUS = { ABERTO: 'em aberto', PAGO: 'paga', CANCELADO: 'cancelada' };
export function descrever(reg, ctx, etapas) {
  const quem = ctx.nomeUsuario(reg.usuario_id) || 'Alguém';
  const [criou, apagou] = ENT[reg.entidade] || ['criou', 'apagou'];
  if (reg.acao === 'INSERT') return quem + ' ' + criou;
  if (reg.acao === 'DELETE') return quem + ' ' + apagou;
  const a = reg.dados_antes || {}, d = reg.dados_depois || {};
  if (d.anonimizado && !('nome' in d)) return 'Dados pessoais apagados a pedido (LGPD)';
  const mudou = (k) => k in d && JSON.stringify(a[k] ?? null) !== JSON.stringify(d[k] ?? null);
  const nomeEtapa = (id) => etapas?.find((e) => e.id === id)?.nome || 'outra etapa';
  const partes = [];
  if (mudou('etapa_id')) partes.push('moveu de ' + nomeEtapa(a.etapa_id) + ' para ' + nomeEtapa(d.etapa_id));
  if (mudou('status')) partes.push(d.status === 'PAGO' ? 'marcou como paga' + (d.forma_pagamento ? ' (' + d.forma_pagamento + ')' : '') : d.status === 'CANCELADO' ? 'cancelou a cobrança' : 'reabriu a cobrança');
  if (mudou('responsavel_id')) partes.push(d.responsavel_id ? 'passou para ' + (ctx.nomeUsuario(d.responsavel_id) || 'outra pessoa') : 'tirou o responsável');
  if (mudou('valor_previsto')) partes.push(d.valor_previsto == null ? 'tirou o valor' : 'mudou o valor para ' + brl(d.valor_previsto));
  if (mudou('valor')) partes.push('mudou o valor para ' + brl(d.valor));
  if (mudou('vencimento')) partes.push('mudou o vencimento para ' + dataCurta(d.vencimento));
  if (mudou('titulo')) partes.push('mudou o título');
  if (mudou('nome')) partes.push('mudou o nome');
  if (mudou('contato_id')) partes.push(d.contato_id ? 'trocou o contato' : 'tirou o contato');
  if (mudou('data_limite')) partes.push(d.data_limite ? 'marcou o prazo para ' + dataCurta(d.data_limite) : 'tirou o prazo');
  if (mudou('descricao') || mudou('observacoes')) partes.push('editou as anotações');
  if (mudou('campos_custom')) partes.push('atualizou os detalhes');
  if (mudou('telefone_whatsapp') || mudou('email') || mudou('documento')) partes.push('atualizou os dados de contato');
  if (mudou('tags')) partes.push('mudou as etiquetas');
  if (!partes.length) return null;
  return quem + ' ' + partes.join(', ');
}
export function historico(regs, ctx, etapas) {
  const itens = regs.map((r) => ({ r, t: descrever(r, ctx, etapas) })).filter((x) => x.t).reverse();
  if (!itens.length) return h('p', { class: 'ajuda', text: 'Sem alterações registradas.' });
  return h('ol', { class: 'hist' }, itens.map(({ r, t }) => h('li', null, avatar(ctx.nomeUsuario(r.usuario_id), true),
    h('div', null, h('p', { class: 'o', text: t }), h('p', { class: 'q', text: dataHora(r.created_at) + ', ' + haQuanto(r.created_at) })))));
}
export function secao(titulo, ...conteudo) {
  return h('section', { class: 'secao-folha' }, h('h3', { text: titulo }), ...conteudo);
}
export function opcoesContato(contatos, atual) {
  const ativos = contatos.filter((c) => !c.anonimizado || c.id === atual);
  return [['', 'Sem contato'], ...ativos.map((c) => [c.id, c.nome + (c.tipo === 'FORNECEDOR' ? ' (fornecedor)' : '')])];
}
