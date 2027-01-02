// CS Desk: primeiros passos de quem acabou de entrar e convite para o sistema próprio
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { CONFIG } from '../config.js';
import { h, icone } from '../util.js';

export const linkProprio = CONFIG.site + '#proprio';

// some quando os três passos estão feitos
export function primeirosPassos(ctx, { contatos, itens, cobrancas, novoCartao }) {
  if (!ctx.editor || (contatos && itens && cobrancas)) return null;
  const passos = [
    [contatos, 'Cadastre um cliente', 'Ou traga a sua planilha na tela Contatos.', 'Novo contato', async () => (await import('./contatos.js')).abrirContato(ctx, null)],
    [itens, 'Crie o primeiro pedido', 'Ele entra no quadro com o prazo da etapa contando.', 'Novo cartão', () => novoCartao(ctx)],
    [cobrancas, 'Lance uma cobrança', 'O lembrete aparece aqui quando chegar a hora.', 'Nova cobrança', async () => (await import('./cobrancas.js')).abrirNovaCobranca(ctx, {})],
  ];
  const proximo = passos.findIndex(([feito]) => !feito);
  return h('section', { class: 'primeiros', 'aria-labelledby': 't-primeiros' }, h('h2', { id: 't-primeiros', text: 'Primeiros passos' }),
    h('ol', null, passos.map(([feito, titulo, texto, botao, fazer], i) => h('li', { class: feito ? 'feito' : null },
      h('span', { class: 'marca-passo', 'aria-hidden': 'true' }, feito ? icone('check', 18) : String(i + 1)),
      h('div', null, h('b', { text: titulo }), h('p', { text: feito ? 'Feito' : texto }),
        feito ? null : h('button', { type: 'button', class: 'btn' + (i === proximo ? ' primario' : ''), text: botao, on: { click: fazer } }))))));
}

export function convite() {
  return h('section', { class: 'convite', 'aria-labelledby': 't-convite' },
    h('div', null, h('h2', { id: 't-convite', text: 'Quer um sistema só da sua empresa?' }), h('p', { text: 'A CS Tech desenvolve com a sua marca, as suas regras e as integrações de que você precisa.' })),
    h('a', { class: 'btn', href: linkProprio, text: 'Pedir orçamento' }));
}
