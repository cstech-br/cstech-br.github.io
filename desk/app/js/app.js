// CS Desk: estrutura, rotas e dados em memória
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { CONFIG } from './config.js';
import { h, limpar, icone, logo, iniciais, avisar, erroAmigavel, carregando, fecharTudo, aviso } from './util.js';
import { linkProprio } from './views/inicio.js';

if (window.top !== window.self) { document.documentElement.hidden = true; throw aviso('O CS Desk não abre dentro de outro site.'); }

const ROTAS = {
  painel: { titulo: 'Painel', icone: 'painel', carregar: () => import('./views/painel.js') },
  quadro: { titulo: 'Quadro', icone: 'quadro', carregar: () => import('./views/quadro.js') },
  cobrancas: { titulo: 'Cobranças', icone: 'cobranca', carregar: () => import('./views/cobrancas.js') },
  contatos: { titulo: 'Contatos', icone: 'contatos', carregar: () => import('./views/contatos.js') },
  ajustes: { titulo: 'Ajustes', icone: 'ajustes', carregar: () => import('./views/ajustes.js') },
};
const raiz = document.getElementById('raiz');
const ctx = {
  api: null, sessao: null, cache: {}, contador: 0,
  get usuario() { return this.sessao?.usuario; },
  get empresa() { return this.sessao?.empresa; },
  get admin() { return this.usuario?.papel === 'ADMIN'; },
  get editor() { return ['ADMIN', 'OPERADOR'].includes(this.usuario?.papel); },
  async dados(tipo, forcar = false) {
    if (!forcar && this.cache[tipo]) return this.cache[tipo];
    const mapa = { etapas: 'etapas', itens: 'itens', contatos: 'contatos', cobrancas: 'cobrancas', usuarios: 'usuarios' };
    this.cache[tipo] = await this.api[mapa[tipo]]();
    return this.cache[tipo];
  },
  esquecer(...tipos) { for (const t of tipos) delete this.cache[t]; },
  nomeUsuario(id) { return this.cache.usuarios?.find((u) => u.id === id)?.nome || null; },
  ir(rota) { if (location.hash === rota) mostrar(); else location.hash = rota; },
  recarregar: () => mostrar(),
  atualizarContador,
  erro(e) { console.error(e); avisar(erroAmigavel(e), 'erro'); },
};
window.addEventListener('unhandledrejection', (e) => { ctx.erro(e.reason); });

async function iniciar() {
  ctx.api = (await import('./api-navegador.js')).api;
  if (ctx.api.temDados()) return abrirSistema();
  return comecar();
}

async function comecar() {
  const m = await import('./views/comecar.js');
  m.render(raiz, { api: ctx.api, ramo: rotaAtual().params.get('ramo'), aoAbrir: abrirSistema });
}

export async function abrirSistema() {
  limpar(raiz).append(carregando());
  try {
    const s = await ctx.api.sessao();
    if (!s) return comecar();
    ctx.sessao = s; ctx.cache = {};
    await Promise.all([ctx.dados('etapas'), ctx.dados('usuarios')]);
    montarEstrutura();
    if (!location.hash || !ROTAS[rotaAtual().nome]) history.replaceState(null, '', '#/painel');
    await mostrar();
    atualizarContador();
  } catch (e) {
    ctx.erro(e);
    limpar(raiz).append(h('div', { class: 'escolha-ramo' }, h('h1', { text: 'Não deu para abrir o CS Desk' }), h('p', { class: 'sub', text: erroAmigavel(e) }), h('button', { class: 'btn primario', type: 'button', text: 'Tentar de novo', on: { click: abrirSistema } })));
  }
}

function rotaAtual() {
  const [nome, q] = location.hash.replace(/^#\/?/, '').split('?');
  return { nome: nome || 'painel', params: new URLSearchParams(q || '') };
}

let estrutura;
function montarEstrutura() {
  const emp = ctx.empresa, u = ctx.usuario;
  document.title = 'CS Desk | ' + emp.nome_fantasia;
  const links = (cls) => Object.entries(ROTAS).map(([k, r]) => h('a', { href: '#/' + k, 'data-rota': k, class: cls }, icone(r.icone, cls === 'aba' ? 22 : 20), h('span', { text: r.titulo }), k === 'cobrancas' ? h('span', { class: 'qtd', hidden: true, 'aria-label': 'lembretes para hoje' }) : null));
  const faixa = h('div', { class: 'faixa-demo', role: 'note' }, h('span', null, 'Seus dados ficam só neste navegador. ', h('a', { href: '#/ajustes?secao=dados', text: 'Guarde uma cópia' }), ' de vez em quando.'));
  estrutura = {
    tela: h('main', { class: 'tela', id: 'tela', tabindex: '-1' }),
  };
  const app = h('div', { class: 'app' },
    h('aside', { class: 'trilho', 'aria-label': 'Menu' },
      h('a', { class: 'marca', href: '#/painel', 'aria-label': 'CS Desk, painel' }, logo(28), h('b', { text: 'CS Desk' })),
      h('p', { class: 'empresa-nome', text: emp.nome_fantasia }),
      h('nav', { class: 'nav', 'aria-label': 'Seções' }, links('')),
      h('a', { class: 'trilho-convite', href: linkProprio }, h('b', { text: 'Sistema próprio' }), h('span', { text: 'Um só para a sua empresa' })),
      h('div', { class: 'trilho-pe' }, h('span', { class: 'avatar', text: iniciais(u.nome), 'aria-hidden': 'true' }),
        h('span', { class: 'quem' }, h('b', { text: u.nome }), h('span', { text: 'Neste navegador' })))),
    h('div', { class: 'area' }, faixa,
      h('header', { class: 'topo-movel' }, logo(26), h('span', { class: 'nome' }, h('b', { text: 'CS Desk' }), h('span', { text: emp.nome_fantasia })),
        h('a', { class: 'icone-btn', href: '#/ajustes', 'aria-label': 'Sua conta e ajustes' }, h('span', { class: 'avatar', text: iniciais(u.nome) }))),
      estrutura.tela),
    h('nav', { class: 'abas', 'aria-label': 'Seções' }, links('aba')),
    h('div', { class: 'avisos', id: 'avisos', 'aria-live': 'polite' }));
  limpar(raiz).append(app);
}

let geracao = 0;
async function mostrar() {
  if (!estrutura || !ctx.sessao) return;
  const { nome, params } = rotaAtual();
  const rota = ROTAS[nome] || ROTAS.painel;
  for (const a of document.querySelectorAll('[data-rota]')) {
    if (a.dataset.rota === nome) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  const minha = ++geracao;
  const tela = limpar(estrutura.tela);
  tela.append(carregando());
  try {
    const modulo = await rota.carregar();
    if (minha !== geracao) return;
    const conteudo = h('div');
    await modulo.render(conteudo, ctx, params);
    if (minha !== geracao) return;
    limpar(tela).append(conteudo);
    document.title = rota.titulo + ' | CS Desk';
  } catch (e) {
    if (minha !== geracao) return;
    limpar(tela).append(h('div', { class: 'vazio' }, h('p', { class: 'vazio-t', text: 'Esta tela não carregou.' }), h('p', { text: erroAmigavel(e) }), h('button', { type: 'button', class: 'btn', text: 'Tentar de novo', on: { click: mostrar } })));
    console.error(e);
  }
}
async function atualizarContador() {
  try {
    const n = (await ctx.api.reguaDeHoje()).length;
    for (const el of document.querySelectorAll('[data-rota=cobrancas] .qtd')) { el.hidden = !n; el.textContent = n > 99 ? '99+' : String(n); el.setAttribute('aria-label', n + ' lembretes para hoje'); }
  } catch { /* só um número no menu */ }
}
let ultimaRota = '';
window.addEventListener('hashchange', () => {
  const nome = rotaAtual().nome;
  fecharTudo();
  if (nome !== ultimaRota) window.scrollTo(0, 0);
  ultimaRota = nome;
  mostrar();
});
iniciar();
