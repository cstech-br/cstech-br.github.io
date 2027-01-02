// CS Desk sem servidor: a empresa começa vazia e os dados ficam só neste navegador.
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { MODELOS, REGUA_PADRAO, gatilhoDe } from './modelos.js';
import { hoje, diasEntre, novoId, brl, dataCurta, aviso } from './util.js';

const CHAVE = 'csdesk-empresa-v1';
const H = 36e5, DIA = 864e5;
const EU = 'u-eu';
let db = ler();

function ler() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (d && d.versao === 1) return d;
  } catch { /* sem armazenamento: segue só na memória */ }
  return null;
}
// se não der para guardar, a pessoa precisa saber na hora: nada de fingir que salvou
function gravar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(db)); }
  catch { throw aviso('Este navegador não conseguiu guardar. Baixe uma cópia em Ajustes, Seus dados, e confira se não está em janela anônima ou sem espaço.'); }
}
// outra aba aberta mudou alguma coisa: esta passa a usar os dados novos
window.addEventListener('storage', (e) => { if (e.key === CHAVE) { db = ler(); location.reload(); } });
const clone = (x) => JSON.parse(JSON.stringify(x));
const agora = () => new Date().toISOString();
const espera = (x) => new Promise((r) => setTimeout(() => r(clone(x)), 30));
const exigir = () => { if (!db) throw aviso('Crie a sua empresa para começar.'); };
const so = (dados, campos) => Object.fromEntries(campos.filter((k) => k in dados).map((k) => [k, dados[k]]));
function achar(lista, id, nome) { const x = lista.find((y) => y.id === id); if (!x) throw aviso(nome + ' não encontrado.'); return x; }
function auditar(entidade, antes, depois) {
  db.audit.push({ id: novoId(), entidade, entidade_id: (depois || antes).id, acao: !antes ? 'INSERT' : !depois ? 'DELETE' : 'UPDATE', usuario_id: EU, dados_antes: antes ? clone(antes) : null, dados_depois: depois ? clone(depois) : null, created_at: agora() });
}
const etapasEmOrdem = () => [...db.etapas].sort((a, b) => a.ordem - b.ordem);

export const api = {
  local: true,
  temDados: () => !!db,
  criarEmpresa({ nome, seuNome, ramo }) {
    const m = MODELOS.find((x) => x.chave === ramo) || MODELOS[0];
    db = {
      versao: 1, criado: Date.now(),
      empresa: { id: novoId(), nome_fantasia: nome, segmento: m.chave, cnpj_cpf: null, plano: 'ESSENCIAL', status: 'ativa', config: { campos: clone(m.campos) }, created_at: agora() },
      usuarios: [{ id: EU, nome: seuNome, email: '', papel: 'ADMIN', ativo: true }],
      convites: [], contatos: [], itens: [], cobrancas: [], lembretes: [], audit: [],
      etapas: m.etapas.map((e, i) => ({ id: novoId(), ...clone(e), ordem: i })),
      mensagens: Object.entries(REGUA_PADRAO).map(([gatilho, texto]) => ({ id: novoId(), gatilho, ativo: true, texto })),
    };
    gravar();
  },
  // volta uma cópia baixada em Seus dados, neste ou em outro navegador
  restaurar(texto) {
    let d; try { d = JSON.parse(texto); } catch { d = null; }
    const listas = ['usuarios', 'contatos', 'etapas', 'itens', 'cobrancas', 'lembretes', 'mensagens'];
    if (!d?.empresa?.nome_fantasia || listas.some((k) => !Array.isArray(d[k])) || !d.etapas.length || !d.usuarios.some((u) => u.id === EU)) throw aviso('Esse arquivo não é uma cópia do CS Desk.');
    const antes = db;
    db = { versao: 1, criado: Date.now(), empresa: d.empresa, convites: [], audit: Array.isArray(d.historico) ? d.historico : [], ...Object.fromEntries(listas.map((k) => [k, d[k]])) };
    try { gravar(); } catch (e) { db = antes; throw e; }
  },
  apagarTudo() { db = null; try { localStorage.removeItem(CHAVE); } catch { /* nada guardado */ } },
  async sessao() { return db ? clone({ usuario: db.usuarios.find((u) => u.id === EU), empresa: db.empresa, mfa_ok: true, liberado: true }) : null; },
  async modelos() { return clone(MODELOS); },

  async etapas() { exigir(); return espera(etapasEmOrdem()); },
  async salvarEtapa(dados) {
    exigir();
    const d = so(dados, ['nome', 'ordem', 'sla_horas', 'cor', 'tipo']);
    if (dados.id) { const e = Object.assign(achar(db.etapas, dados.id, 'Etapa'), d); gravar(); return clone(e); }
    const e = { id: novoId(), cor: '#2249D6', tipo: 'normal', sla_horas: null, ordem: db.etapas.length, ...d };
    db.etapas.push(e); gravar(); return clone(e);
  },
  async apagarEtapa(id) {
    exigir();
    if (db.itens.some((i) => i.etapa_id === id)) throw aviso('Essa etapa ainda tem cartões. Mova os cartões para outra etapa antes de apagar.');
    db.etapas = db.etapas.filter((e) => e.id !== id); gravar();
  },

  async itens() { exigir(); return espera(db.itens.filter((i) => !i.concluido_em || Date.now() - Date.parse(i.concluido_em) < 30 * DIA)); },
  async salvarItem(dados) {
    exigir();
    const d = so(dados, ['contato_id', 'etapa_id', 'responsavel_id', 'titulo', 'descricao', 'valor_previsto', 'data_limite', 'campos_custom', 'posicao']);
    const t = agora(), tipo = (id) => db.etapas.find((e) => e.id === id)?.tipo;
    if (dados.id) {
      const it = achar(db.itens, dados.id, 'Cartão'), antes = clone(it);
      Object.assign(it, d, { updated_at: t });
      if (antes.etapa_id !== it.etapa_id) {
        it.entrou_na_etapa_em = t;
        if (!it.primeira_resposta_em && tipo(antes.etapa_id) === 'entrada') it.primeira_resposta_em = t;
        it.concluido_em = tipo(it.etapa_id) === 'final' ? t : null;
      }
      auditar('itens_operacionais', antes, it); gravar(); return clone(it);
    }
    const it = { id: novoId(), descricao: null, valor_previsto: null, data_limite: null, campos_custom: {}, contato_id: null, responsavel_id: null, posicao: 1, ...d, entrou_na_etapa_em: t, primeira_resposta_em: null, concluido_em: tipo(d.etapa_id) === 'final' ? t : null, created_at: t, updated_at: t };
    db.itens.push(it); auditar('itens_operacionais', null, it); gravar(); return clone(it);
  },
  async moverItem(id, etapa_id, posicao) { return this.salvarItem({ id, etapa_id, posicao }); },
  async apagarItem(id) {
    exigir(); const it = achar(db.itens, id, 'Cartão');
    db.itens = db.itens.filter((x) => x.id !== id); auditar('itens_operacionais', it, null);
    for (const c of db.cobrancas) if (c.item_id === id) c.item_id = null;
    gravar();
  },
  async historico(id) { exigir(); return espera(db.audit.filter((a) => a.entidade_id === id).sort((a, b) => a.created_at.localeCompare(b.created_at))); },

  async contatos() { exigir(); return espera([...db.contatos].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))); },
  async salvarContato(dados) {
    exigir();
    const d = so(dados, ['tipo', 'nome', 'telefone_whatsapp', 'email', 'documento', 'tags', 'observacoes']), t = agora();
    if (dados.id) {
      const c = achar(db.contatos, dados.id, 'Contato'), antes = clone(c);
      Object.assign(c, d, { updated_at: t }); auditar('contatos', antes, c); gravar(); return clone(c);
    }
    const c = { id: novoId(), tipo: 'CLIENTE', telefone_whatsapp: null, email: null, documento: null, tags: [], observacoes: null, anonimizado: false, ...d, created_at: t, updated_at: t };
    db.contatos.push(c); auditar('contatos', null, c); gravar(); return clone(c);
  },
  async importarContatos(lista, progresso) {
    exigir(); let n = 0;
    for (const c of lista) { await this.salvarContato(c); n++; if (n % 25 === 0) progresso?.(n); }
    progresso?.(n); return n;
  },
  async apagarContato(id) {
    exigir(); const c = achar(db.contatos, id, 'Contato');
    db.contatos = db.contatos.filter((x) => x.id !== id); auditar('contatos', c, null);
    for (const a of db.audit) if (a.entidade === 'contatos' && a.entidade_id === id) { if (a.dados_antes) a.dados_antes = { apagado: true }; if (a.dados_depois) a.dados_depois = { apagado: true }; }
    for (const x of [...db.itens, ...db.cobrancas]) if (x.contato_id === id) x.contato_id = null;
    gravar();
  },
  async anonimizarContato(id) {
    exigir();
    Object.assign(achar(db.contatos, id, 'Contato'), { nome: 'Contato anonimizado', telefone_whatsapp: null, email: null, documento: null, tags: [], observacoes: null, anonimizado: true });
    for (const a of db.audit) if (a.entidade === 'contatos' && a.entidade_id === id) { if (a.dados_antes) a.dados_antes = { anonimizado: true }; if (a.dados_depois) a.dados_depois = { anonimizado: true }; }
    gravar();
  },

  async cobrancas() { exigir(); return espera(db.cobrancas.map((c) => ({ ...c, lembretes: db.lembretes.filter((l) => l.cobranca_id === c.id).map((l) => ({ gatilho: l.gatilho, enviado_em: l.enviado_em, enviado_por: l.enviado_por })) }))); },
  async salvarCobranca(dados) {
    exigir();
    const d = so(dados, ['item_id', 'contato_id', 'descricao', 'valor', 'vencimento', 'status', 'forma_pagamento']), t = agora();
    if (dados.id) {
      const c = achar(db.cobrancas, dados.id, 'Cobrança'), antes = clone(c);
      Object.assign(c, d, { updated_at: t });
      if (c.status !== 'PAGO') c.pago_em = null; else if (!c.pago_em) c.pago_em = t;
      auditar('cobrancas', antes, c); gravar(); return clone(c);
    }
    const c = { id: novoId(), item_id: null, contato_id: null, descricao: null, status: 'ABERTO', pago_em: null, forma_pagamento: null, ...d, created_at: t, updated_at: t };
    if (!(c.valor > 0)) throw aviso('Informe um valor maior que zero.');
    db.cobrancas.push(c); auditar('cobrancas', null, c); gravar(); return clone(c);
  },
  async apagarCobranca(id) {
    exigir(); const c = achar(db.cobrancas, id, 'Cobrança');
    db.cobrancas = db.cobrancas.filter((x) => x.id !== id); db.lembretes = db.lembretes.filter((l) => l.cobranca_id !== id);
    auditar('cobrancas', c, null); gravar();
  },
  async reguaDeHoje() {
    exigir(); const hj = hoje(), out = [];
    for (const c of db.cobrancas) {
      const g = c.status === 'ABERTO' && gatilhoDe(diasEntre(hj, c.vencimento)); if (!g) continue;
      const m = db.mensagens.find((x) => x.gatilho === g && x.ativo);
      if (!m || db.lembretes.some((l) => l.cobranca_id === c.id && l.gatilho === g)) continue;
      const ct = db.contatos.find((x) => x.id === c.contato_id);
      out.push({ cobranca_id: c.id, contato_id: c.contato_id, nome: ct?.nome || null, telefone: ct?.telefone_whatsapp || null, valor: c.valor, vencimento: c.vencimento, gatilho: g, texto: m.texto, descricao: c.descricao, empresa: db.empresa.nome_fantasia });
    }
    return espera(out.sort((a, b) => a.vencimento.localeCompare(b.vencimento)));
  },
  async registrarLembrete(cobranca_id, gatilho) {
    exigir();
    if (!db.lembretes.some((l) => l.cobranca_id === cobranca_id && l.gatilho === gatilho)) db.lembretes.push({ id: novoId(), cobranca_id, gatilho, canal: 'whatsapp_link', enviado_por: EU, enviado_em: agora() });
    gravar();
  },
  async desfazerLembrete(cobranca_id, gatilho) { exigir(); db.lembretes = db.lembretes.filter((l) => !(l.cobranca_id === cobranca_id && l.gatilho === gatilho)); gravar(); },

  async painel() {
    exigir(); const hj = hoje(), mes = hj.slice(0, 7);
    const diaLocal = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });
    const soma = (l) => l.reduce((s, c) => s + Number(c.valor), 0);
    const ab = db.cobrancas.filter((c) => c.status === 'ABERTO');
    const venc = ab.filter((c) => c.vencimento < hj), prox = ab.filter((c) => c.vencimento >= hj && diasEntre(hj, c.vencimento) <= 7);
    const pagosMes = db.cobrancas.filter((c) => c.status === 'PAGO' && c.pago_em && diaLocal.format(new Date(c.pago_em)).slice(0, 7) === mes);
    const etapas = etapasEmOrdem().map((e) => {
      const its = db.itens.filter((i) => i.etapa_id === e.id && (e.tipo !== 'final' || Date.now() - Date.parse(i.concluido_em || i.updated_at) < 30 * DIA));
      return { id: e.id, nome: e.nome, cor: e.cor, tipo: e.tipo, ordem: e.ordem, qtd: its.length, parados: e.sla_horas ? its.filter((i) => Date.now() - Date.parse(i.entrou_na_etapa_em) > e.sla_horas * H).length : 0 };
    });
    const resp = db.itens.filter((i) => i.primeira_resposta_em && Date.now() - Date.parse(i.created_at) < 30 * DIA).map((i) => (Date.parse(i.primeira_resposta_em) - Date.parse(i.created_at)) / H);
    return { hoje: hj, em_aberto: soma(ab), qtd_aberto: ab.length, vencido: soma(venc), qtd_vencido: venc.length, proximos_7: soma(prox), qtd_proximos_7: prox.length, recebido_mes: soma(pagosMes), qtd_cobrancas: db.cobrancas.length, etapas, tempo_medio_resposta_h: resp.length ? Math.round((resp.reduce((a, b) => a + b, 0) / resp.length) * 10) / 10 : null };
  },

  async mensagens() { exigir(); return espera(db.mensagens); },
  async salvarMensagem(gatilho, dados) { exigir(); const m = db.mensagens.find((x) => x.gatilho === gatilho), antes = clone(m); Object.assign(m, dados); auditar('regua_mensagens', antes, m); gravar(); },
  async usuarios() { exigir(); return espera(db.usuarios); },
  async salvarUsuario(id, dados) {
    exigir(); const u = achar(db.usuarios, id, 'Usuário');
    if (u.papel === 'ADMIN' && ((dados.papel && dados.papel !== 'ADMIN') || dados.ativo === false)) throw aviso('A empresa precisa de pelo menos um administrador.');
    Object.assign(u, dados); gravar();
  },
  async salvarEmpresa(dados) { exigir(); Object.assign(db.empresa, dados); gravar(); return clone(db.empresa); },
  async exportar() {
    exigir();
    return { gerado_em: agora(), empresa: db.empresa, usuarios: db.usuarios, contatos: db.contatos, etapas: db.etapas, itens: db.itens, cobrancas: db.cobrancas, lembretes: db.lembretes, mensagens: db.mensagens, historico: db.audit };
  },
  resumoCobranca: (c, ct) => (ct?.nome || 'Sem contato') + ', ' + brl(c.valor) + ', vence ' + dataCurta(c.vencimento),
  async sair() { /* neste modo não há conta */ },
};
