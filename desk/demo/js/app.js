// CS Desk: estrutura, rotas e dados em memória
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { CONFIG } from './config.js';
import { h, limpar, icone, logo, iniciais, avisar, erroAmigavel, carregando, fecharTudo, aviso } from './util.js';
import { MODELOS, PAPEL_TEXTO } from './modelos.js';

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
  if (CONFIG.modo === 'demo') {
    ctx.api = (await import('./api-demo.js')).api;
    if (!ctx.api.temDados()) return escolherRamo();
    return abrirSistema();
  }
  if (!CONFIG.supabaseUrl || !CONFIG.supabaseChave) {
    limpar(raiz).append(h('div', { class: 'escolha-ramo' }, h('h1', { text: 'Falta ligar o banco' }), h('p', { class: 'sub', text: 'Preencha o endereço e a chave pública do Supabase em js/config.js.' })));
    return;
  }
  ctx.api = (await import('./api-supabase.js')).api;
  ctx.api.aoMudarLogin((evento) => {
    if (evento === 'PASSWORD_RECOVERY') return telaEntrada('nova-senha');
    if (evento === 'SIGNED_OUT') { ctx.sessao = null; ctx.cache = {}; fecharTudo(); telaEntrada('entrar'); }
  });
  const sessao = await ctx.api.logado();
  if (!sessao) return telaEntrada('entrar');
  return abrirSistema();
}

export async function abrirSistema() {
  limpar(raiz).append(carregando());
  try {
    let s = await ctx.api.sessao();
    if (!ctx.api.demo) {
      if (!s) return telaEntrada('entrar');
      if (!s.situacao.mfa_ok) return telaEntrada('codigo');
      if (!s.usuario && s.situacao.convite) { await ctx.api.entrarNaEmpresa(); s = await ctx.api.sessao(); }
      if (!s.usuario) return telaEntrada(s.situacao.vinculado ? 'desativado' : 'empresa', s);
    }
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

async function telaEntrada(modo, sessao) {
  const m = await import('./views/entrar.js');
  m.render(raiz, { ...ctx, modo, sessaoParcial: sessao, aoEntrar: abrirSistema });
}

function escolherRamo() {
  document.title = 'Demonstração | CS Desk';
  const ramos = MODELOS.filter((x) => x.chave !== 'geral').concat(MODELOS.filter((x) => x.chave === 'geral'));
  limpar(raiz).append(h('div', { class: 'escolha-ramo' },
    h('a', { class: 'marca', href: CONFIG.site, css: { color: 'var(--marinho)', '--logo-furo': '#F3F5F9' } }, logo(30), h('b', { text: 'CS Desk', css: { color: 'var(--marinho)' } })),
    h('h1', { text: 'Veja o CS Desk com o seu ramo', css: { 'margin-top': '28px', 'font-size': 'clamp(26px,4vw,36px)' } }),
    h('p', { class: 'sub', text: 'Escolha um ramo e abra um sistema de demonstração com pedidos, clientes e cobranças fictícios. Pode mexer à vontade: nada sai do seu navegador.', css: { 'margin-top': '10px', color: 'var(--tinta2)', 'max-width': '62ch' } }),
    h('div', { class: 'grade-ramos' }, ramos.map((r) => h('button', { type: 'button', class: 'ramo', on: { click: () => { ctx.api.recomecar(r.chave); abrirSistema(); } } },
      h('b', { text: r.chave === 'geral' ? 'Outro ramo' : r.nome }), h('span', { text: r.chave === 'geral' ? 'Colunas padrão que servem para qualquer negócio' : r.descricao }),
      h('span', { class: 'passos' }, r.etapas.map((e, i) => [i ? h('span', { class: 'seta', 'aria-hidden': 'true', text: '›' }) : null, h('span', { text: e.nome })])))))));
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
  const faixa = ctx.api.demo ? h('div', { class: 'faixa-demo', role: 'note' },
    h('span', null, h('strong', { text: 'Demonstração com dados fictícios.' }), h('span', { class: 'some-m', text: ' O que você mudar fica só neste navegador.' })),
    h('span', { class: 'acoes' },
      h('button', { type: 'button', class: 'btn p', text: 'Trocar ramo', on: { click: () => { fecharTudo(); escolherRamo(); } } }),
      h('a', { class: 'btn p primario', href: CONFIG.site + '#piloto', text: 'Quero na minha empresa' }))) : null;
  const sair = async () => { if (ctx.api.demo) { escolherRamo(); return; } await ctx.api.sair(); };
  estrutura = {
    tela: h('main', { class: 'tela', id: 'tela', tabindex: '-1' }),
  };
  const app = h('div', { class: 'app' },
    h('aside', { class: 'trilho', 'aria-label': 'Menu' },
      h('a', { class: 'marca', href: '#/painel', 'aria-label': 'CS Desk, painel' }, logo(28), h('b', { text: 'CS Desk' })),
      h('p', { class: 'empresa-nome', text: emp.nome_fantasia }),
      h('nav', { class: 'nav', 'aria-label': 'Seções' }, links('')),
      h('div', { class: 'trilho-pe' }, h('span', { class: 'avatar', text: iniciais(u.nome), 'aria-hidden': 'true' }),
        h('span', { class: 'quem' }, h('b', { text: u.nome }), h('span', { text: PAPEL_TEXTO[u.papel] })),
        h('button', { type: 'button', class: 'icone-btn', 'aria-label': ctx.api.demo ? 'Trocar ramo da demonstração' : 'Sair', title: ctx.api.demo ? 'Trocar ramo' : 'Sair', on: { click: sair } }, icone('sair')))),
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
