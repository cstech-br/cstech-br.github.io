// CS Desk: painel do dia
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { h, icone, brl, brlCurto, saudacao, dataPorExtenso, duracao, primeiroNome, num } from '../util.js';
import { GATILHOS } from '../modelos.js';
import { situacaoPrazo, avatar } from './comum.js';
import { abrirCartao, novoCartao } from './quadro.js';
import { primeirosPassos, convite } from './inicio.js';

export async function render(el, ctx) {
  const [p, regua, itens, etapas, contatos] = await Promise.all([ctx.api.painel(), ctx.api.reguaDeHoje(), ctx.dados('itens', true), ctx.dados('etapas'), ctx.dados('contatos')]);
  const temCobranca = Number(p.qtd_cobrancas || 0) > 0 || regua.length > 0;
  el.append(h('div', { class: 'cabeca' },
    h('div', null, h('h1', { text: saudacao() + ', ' + primeiroNome(ctx.usuario.nome) }), h('p', { class: 'sub', text: dataPorExtenso() })),
    ctx.editor ? h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn primario', on: { click: () => novoCartao(ctx) } }, icone('novo', 18), h('span', { text: 'Novo cartão' }))) : null));

  const grade = h('div', { class: 'painel' });
  el.append(grade);
  const passos = primeirosPassos(ctx, { contatos: contatos.length, itens: itens.length, cobrancas: temCobranca, novoCartao });
  if (passos) grade.append(passos);
  if (!contatos.length && !itens.length && !temCobranca) { grade.append(convite()); return; }
  if (temCobranca) grade.append(reguaHoje(regua, ctx));

  // números do dia
  const abertos = itens.filter((i) => etapas.find((e) => e.id === i.etapa_id)?.tipo !== 'final');
  const parados = abertos.map((i) => ({ i, e: etapas.find((x) => x.id === i.etapa_id) })).map((x) => ({ ...x, s: situacaoPrazo(x.i, x.e) })).filter((x) => x.s.nivel === 'critico');
  const resposta = p.tempo_medio_resposta_h == null ? null : Number(p.tempo_medio_resposta_h);
  const kpi = (rotulo, valor, detalhe, href, alerta, ic) => h(href ? 'a' : 'div', { class: 'kpi' + (alerta ? ' alerta' : ''), href },
    h('span', { class: 'r' }, ic ? icone(ic, 16) : null, rotulo), h('span', { class: 'v', text: valor }), detalhe ? h('span', { class: 'd', text: detalhe }) : null);
  const qtd = (n, um, varios) => (Number(n) === 1 ? '1 ' + um : num(n || 0) + ' ' + varios);
  grade.append(h('div', { class: 'kpis' }, temCobranca ? [
    kpi('Em aberto', brlCurto(p.em_aberto), qtd(p.qtd_aberto, 'cobrança', 'cobranças'), '#/cobrancas?aba=abertas'),
    kpi('Vencido', brlCurto(p.vencido), Number(p.qtd_vencido) ? qtd(p.qtd_vencido, 'cobrança atrasada', 'cobranças atrasadas') : 'Nada atrasado', '#/cobrancas?aba=abertas', Number(p.qtd_vencido) > 0, Number(p.qtd_vencido) > 0 ? 'alerta' : null),
    kpi('Próximos 7 dias', brlCurto(p.proximos_7), qtd(p.qtd_proximos_7, 'cobrança', 'cobranças'), '#/cobrancas?aba=abertas'),
    kpi('Recebido no mês', brlCurto(p.recebido_mes), 'Marcado como pago', '#/cobrancas?aba=pagas'),
    kpi('Primeira resposta', resposta == null ? 'Sem dados' : duracao(resposta), 'Média dos últimos 30 dias', '#/quadro'),
  ] : [
    kpi('Em andamento', num(abertos.length), 'Cartões fora da etapa final', '#/quadro'),
    kpi('Parados', num(parados.length), parados.length ? 'Passaram do prazo da etapa' : 'Tudo dentro do prazo', '#/quadro', parados.length > 0, parados.length ? 'alerta' : null),
    kpi('Novos hoje', num(itens.filter((i) => Date.now() - Date.parse(i.created_at) < 864e5).length), 'Nas últimas 24 horas', '#/quadro'),
    kpi('Concluídos', num(itens.length - abertos.length), 'Nos últimos 30 dias', '#/quadro'),
    kpi('Primeira resposta', resposta == null ? 'Sem dados' : duracao(resposta), 'Média dos últimos 30 dias', '#/quadro'),
  ]));

  // quadro agora e parados
  const maior = Math.max(1, ...p.etapas.map((e) => Number(e.qtd)));
  const dica = h('div', { class: 'dica', role: 'tooltip', hidden: true });
  document.body.querySelector('.dica')?.remove();
  document.body.append(dica);
  const mostrarDica = (ev, texto) => { dica.textContent = texto; dica.hidden = false; const r = ev.currentTarget.getBoundingClientRect(); dica.style.left = Math.min(window.innerWidth - 280, r.left) + 'px'; dica.style.top = r.bottom + 8 + 'px'; };
  const linhasEtapas = h('ul', { class: 'etapas-lista' }, p.etapas.map((e) => {
    const total = Number(e.qtd), par = Number(e.parados);
    const texto = e.nome + ': ' + (total === 1 ? '1 cartão' : total + ' cartões') + (par ? ', ' + par + (par === 1 ? ' parado' : ' parados') + ' além do prazo' : '');
    return h('li', null, h('a', { class: 'etapa-linha', href: '#/quadro?etapa=' + e.id, 'aria-label': texto, on: { mouseenter: (ev) => mostrarDica(ev, texto), mouseleave: () => { dica.hidden = true; }, focus: (ev) => mostrarDica(ev, texto), blur: () => { dica.hidden = true; } } },
      h('span', { class: 'nome' }, h('span', { class: 'ponto', css: { '--cor': e.cor } }), h('span', { text: e.nome })),
      h('span', { class: 'barra-qtd', 'aria-hidden': 'true' },
        total ? h('i', { css: { width: (total / maior) * 100 + '%' } }) : null,
        par ? h('i', { class: 'parado', css: { left: ((total - par) / maior) * 100 + '%', width: (par / maior) * 100 + '%' } }) : null),
      h('span', { class: 'num' }, h('b', { text: String(total) }), par ? h('span', { class: 'chip critico' }, icone('alerta', 14), String(par)) : null)));
  }));
  const piores = parados.sort((a, b) => b.s.razao - a.s.razao).slice(0, 6);
  const listaParados = piores.length ? h('ul', { class: 'lista-parados' }, piores.map(({ i, e, s }) => h('li', null, h('button', { type: 'button', on: { click: () => abrirCartao(ctx, i, () => { ctx.esquecer('itens'); ctx.recarregar(); }) } },
    avatar(ctx.nomeUsuario(i.responsavel_id), true),
    h('span', null, h('span', { class: 't', text: i.titulo }), h('span', { class: 's', text: e.nome + ' há ' + duracao(s.horas) + ', prazo de ' + duracao(e.sla_horas) })),
    h('span', { class: 'chip critico' }, icone('relogio', 14), 'Parado')))))
    : h('div', { class: 'vazio' }, h('p', { class: 'vazio-t', text: 'Nada parado' }), h('p', { text: 'Todos os cartões estão dentro do prazo das etapas.' }));
  grade.append(h('div', { class: 'duas-col' },
    h('section', { class: 'caixa', 'aria-labelledby': 't-agora' }, h('div', { class: 'caixa-topo' }, h('h2', { id: 't-agora', text: 'Quadro agora' }), h('a', { class: 'lado', href: '#/quadro', text: 'Abrir o quadro' })),
      h('div', { class: 'caixa-corpo' }, linhasEtapas, h('p', { class: 'ajuda', css: { 'margin-top': '14px' } }, 'Em vermelho, os cartões que passaram do prazo da etapa.'))),
    h('section', { class: 'caixa', 'aria-labelledby': 't-parados' }, h('div', { class: 'caixa-topo' }, h('h2', { id: 't-parados', text: 'Parados há mais tempo' }), h('span', { class: 'lado', text: parados.length ? String(parados.length) + ' no total' : '' })),
      h('div', { class: 'caixa-corpo' }, listaParados))));
  grade.append(convite());
}

// a régua: cada marca é um momento da cobrança, com o que sai hoje
function reguaHoje(regua, ctx) {
  const total = regua.reduce((s, r) => s + Number(r.valor), 0);
  const marcas = GATILHOS.map((g) => {
    const l = regua.filter((r) => r.gatilho === g.chave), soma = l.reduce((s, r) => s + Number(r.valor), 0);
    return h('button', { type: 'button', class: 'regua-marca ' + (l.length ? 'tem' : 'nada'), 'aria-label': g.rotulo + ': ' + l.length + ' lembretes, ' + brl(soma), on: { click: () => ctx.ir('#/cobrancas?aba=hoje&g=' + encodeURIComponent(g.chave)) } },
      h('span', { class: 'g', text: g.rotulo }), h('span', { class: 'n', text: String(l.length) }), h('span', { class: 'v', text: l.length ? brl(soma) : 'Nada hoje' }));
  });
  return h('section', { class: 'regua', 'aria-labelledby': 't-regua' },
    h('div', { class: 'regua-topo' }, h('h2', { id: 't-regua', text: 'Régua de cobrança de hoje' }),
      h('p', null, regua.length ? [h('b', { text: regua.length === 1 ? '1 lembrete' : regua.length + ' lembretes' }), ' para enviar, somando ', h('b', { text: brl(total) })] : 'Nenhum lembrete para enviar hoje.')),
    h('div', { class: 'regua-fita' }, marcas),
    h('div', { class: 'regua-pe' }, h('p', { text: 'Cada lembrete abre o WhatsApp com a mensagem pronta para o cliente. Você confere e envia.' }),
      regua.length ? h('a', { class: 'btn primario', href: '#/cobrancas?aba=hoje' }, icone('conversa', 18), h('span', { text: 'Enviar os lembretes' })) : h('a', { class: 'btn', href: '#/cobrancas?aba=abertas', text: 'Ver cobranças em aberto' })));
}
