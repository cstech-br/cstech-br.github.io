// CS Desk: modo demonstração. Dados fictícios, guardados só neste navegador.
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { MODELOS, REGUA_PADRAO, gatilhoDe } from './modelos.js';
import { hoje, diasEntre, somaDias, novoId, brl, dataCurta } from './util.js';

const CHAVE = 'csdesk-demo-v1';
const H = 36e5;
let db = ler();

function ler() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (d && d.versao === 1 && Date.now() - d.criado < 3 * 864e5) return d;
  } catch { /* sem armazenamento: segue só na memória */ }
  return null;
}
function gravar() { try { localStorage.setItem(CHAVE, JSON.stringify(db)); } catch { /* ignora */ } }
const agoraMenos = (horas) => new Date(Date.now() - horas * H).toISOString();
const clone = (x) => JSON.parse(JSON.stringify(x));
const EU = 'u-ana';

const PESSOAS = ['Maria Souza', 'João Pereira', 'Fernanda Alves', 'Ricardo Gomes', 'Patrícia Rocha', 'Lucas Martins', 'Juliana Castro', 'Eduardo Nunes', 'Camila Teixeira', 'Roberto Dias'];
const RAMOS = {
  padaria: {
    empresa: 'Padaria Forno Bom', fornecedores: ['Moinho Dourado Farinhas', 'Laticínios Serra Azul'],
    itens: [
      ['Bolo de aniversário 2 kg', 0, 180, 1, 6, { retirada: 1, sabor: 'Chocolate com morango' }],
      ['Kit festa 50 pessoas', 2, 420, 0, 3, { retirada: 3, sabor: 'Salgados e docinhos' }],
      ['Torta salgada de frango', 1, 95, 2, 30, { retirada: 0, sabor: 'Massa podre, sem azeitona' }],
      ['Pães para café da empresa', 3, 160, 0, 0.5, { retirada: 1, sabor: '40 pães franceses e 20 de leite' }],
      ['Bolo de casamento 3 andares', 6, 1250, 1, 20, { retirada: 5, sabor: 'Massa branca, doce de leite' }],
      ['Cento de pão de queijo', 5, 110, 2, 2, { retirada: 0, sabor: 'Congelado' }],
      ['Cesta de café da manhã', 7, 130, 1, 2, { retirada: 2, sabor: 'Para presente' }],
      ['Cento de coxinhas', 4, 85, 3, 26, { retirada: -1, sabor: 'Frango com catupiry' }],
      ['Bolo de pote (20 un.)', 8, 140, 3, 50, { retirada: -2, sabor: 'Ninho com Nutella' }],
    ],
  },
  mercado: {
    empresa: 'Mercearia Ponto Certo', fornecedores: ['Distribuidora Vale do Sol', 'Hortifruti Boa Safra'],
    itens: [
      ['Compra do mês', 0, 612.4, 1, 4, { endereco: 'Rua das Palmeiras, 120', pagamento: 'Pix' }],
      ['Cesta básica (2 un.)', 1, 298, 0, 3, { endereco: 'Av. Brasil, 85', pagamento: 'Fiado' }],
      ['Bebidas para festa', 3, 445, 2, 7, { endereco: 'Rua São José, 310', pagamento: 'Cartão' }],
      ['Reposição de hortifrúti', 2, 86.5, 0, 0.3, { endereco: 'Rua Sete de Setembro, 42', pagamento: 'Pix' }],
      ['Fiado da semana', 4, 154.9, 3, 100, { endereco: 'Rua das Acácias, 18', pagamento: 'Fiado' }],
      ['Pedido pelo WhatsApp', 5, 73.2, 1, 1, { endereco: 'Rua do Rosário, 77', pagamento: 'Dinheiro' }],
      ['Compra do restaurante', 6, 980, 3, 190, { endereco: 'Praça da Matriz, 5', pagamento: 'Fiado' }],
      ['Produtos de limpeza', 8, 64, 4, 30, { endereco: 'Rua Nova, 210', pagamento: 'Pix' }],
    ],
  },
  material: {
    empresa: 'Casa Forte Materiais', fornecedores: ['Cimento Norte Distribuidora', 'Tintas Arco-Íris Atacado'],
    itens: [
      ['Reforma do banheiro', 3, 3850, 0, 6, { validade: 7, obra: 'Rua do Comércio, 45' }],
      ['Telhado da garagem', 0, 5400, 1, 80, { validade: 3, obra: 'Rua das Flores, 900' }],
      ['Cimento e areia para laje', 1, 2280, 2, 20, { validade: 10, obra: 'Estrada Velha, km 2' }],
      ['Piso da cozinha 30 m²', 2, 2970, 3, 240, { validade: 0, obra: 'Rua Bela Vista, 33' }],
      ['Kit hidráulico', 5, 640, 0, 1, { validade: 7, obra: 'Rua Paraná, 12' }],
      ['Tintas para fachada', 6, 1320, 1, 30, { validade: 5, obra: 'Av. Central, 1500' }],
      ['Portão de garagem', 7, 4100, 3, 600, { validade: 0, obra: 'Rua Goiás, 88' }],
      ['Ferragens da obra do Centro', 4, 890, 4, 40, { validade: -5, obra: 'Rua XV, 300' }],
    ],
  },
  servicos: {
    empresa: 'Clima Certo Refrigeração', fornecedores: ['Peças Frio Sul', 'Gás Refrigerante Brasil'],
    itens: [
      ['Instalação de split 12 mil BTUs', 0, 650, 1, 20, { agenda: 2, recorrencia: 'Avulso' }],
      ['Manutenção preventiva do escritório', 3, 1200, 2, 50, { agenda: 0, recorrencia: 'Mensal' }],
      ['Orçamento para 3 aparelhos', 2, null, 0, 6, { agenda: 4, recorrencia: 'Avulso' }],
      ['Limpeza de ar-condicionado', 1, 180, 3, 80, { agenda: -3, recorrencia: 'Trimestral' }],
      ['Troca de compressor', 6, 1450, 2, 30, { agenda: -1, recorrencia: 'Avulso' }],
      ['Contrato anual da loja', 5, 3600, 1, 60, { agenda: 6, recorrencia: 'Anual' }],
      ['Visita técnica', 8, 120, 0, 1, { agenda: 1, recorrencia: 'Avulso' }],
      ['Instalação de cortina de ar', 7, 890, 4, 48, { agenda: -6, recorrencia: 'Avulso' }],
    ],
  },
  triagem: {
    empresa: 'Prefeitura de Vale Verde', fornecedores: [], setores: ['Secretaria de Educação', 'Escola Municipal Vila Nova', 'Centro Cultural', 'Secretaria de Obras', 'Secretaria de Esportes', 'Secretaria de Administração'],
    itens: [
      ['Impressora sem toner na recepção', 0, null, 0, 10, { setor: 'Recepção', protocolo: '2027-0012' }],
      ['Troca de lâmpadas do pátio', 1, null, 1, 20, { setor: 'Manutenção', protocolo: '2027-0009' }],
      ['Vazamento no banheiro do térreo', 2, null, 2, 80, { setor: 'Manutenção', protocolo: '2027-0005' }],
      ['Computador não liga', 3, null, 1, 5, { setor: 'Engenharia', protocolo: '2027-0014' }],
      ['Pedido de mesas para o evento', 4, null, 3, 30, { setor: 'Eventos', protocolo: '2027-0007' }],
      ['Cadeiras quebradas na sala 2', 1, null, 0, 2, { setor: 'Secretaria escolar', protocolo: '2027-0015' }],
      ['Ar-condicionado da sala 3', 0, null, 2, 30, { setor: 'Pedagógico', protocolo: '2027-0010' }],
      ['Internet lenta no setor de compras', 5, null, 4, 20, { setor: 'Compras', protocolo: '2027-0003' }],
    ],
  },
  geral: {
    empresa: 'Sua Empresa', fornecedores: ['Fornecedor Exemplo'],
    itens: [
      ['Pedido de orçamento', 0, 350, 0, 5, {}], ['Serviço em andamento', 1, 900, 1, 20, {}], ['Aguardando aprovação do cliente', 2, 1200, 2, 90, {}],
      ['Parcela em aberto', 3, 450, 3, 30, {}], ['Pedido novo pelo WhatsApp', 4, 180, 0, 1, {}], ['Entrega concluída', 5, 260, 4, 30, {}],
    ],
  },
};
// [contato, descrição, valor, dias até o vencimento, status, lembretes já enviados]
const COBRANCAS = [
  [0, 'Pedido do dia 20', null, -12, 'ABERTO', ['D-3', 'D0', 'D+1']],
  [1, 'Encomenda', null, -3, 'ABERTO', ['D-3', 'D0']],
  [2, 'Parcela 2 de 3', null, -1, 'ABERTO', ['D-3']],
  [3, 'Pedido da semana', null, 0, 'ABERTO', []],
  [4, 'Compra a prazo', null, 2, 'ABERTO', []],
  [6, 'Sinal de 50%', null, 3, 'ABERTO', ['D-3']],
  [5, 'Parcela 1 de 2', null, 6, 'ABERTO', []],
  [7, 'Mensalidade', null, 15, 'ABERTO', []],
  [8, 'Pedido pago', null, -4, 'PAGO', [], 3],
  [9, 'Pedido pago', null, -2, 'PAGO', [], 30],
  [0, 'Parcela 1 de 3', null, -20, 'PAGO', [], 24 * 20],
];

export function semear(ramo = 'padaria') {
  const cfg = RAMOS[ramo] || RAMOS.geral, modelo = MODELOS.find((m) => m.chave === ramo) || MODELOS[0];
  const d = { versao: 1, criado: Date.now(), ramo, empresa: null, usuarios: [], convites: [], contatos: [], etapas: [], itens: [], cobrancas: [], lembretes: [], mensagens: [], audit: [], fatores: [] };
  d.empresa = { id: 'emp-demo', nome_fantasia: cfg.empresa, segmento: modelo.chave, cnpj_cpf: null, plano: 'OPERACAO', status: 'teste', piloto: true, config: { campos: clone(modelo.campos) }, created_at: agoraMenos(24 * 40) };
  d.usuarios = [
    { id: EU, nome: 'Ana Ribeiro', email: 'ana@exemplo.com.br', papel: 'ADMIN', ativo: true },
    { id: 'u-bruno', nome: 'Bruno Costa', email: 'bruno@exemplo.com.br', papel: 'OPERADOR', ativo: true },
    { id: 'u-carla', nome: 'Carla Mendes', email: 'carla@exemplo.com.br', papel: 'LEITURA', ativo: true },
  ];
  const nomes = ramo === 'triagem' ? cfg.setores : PESSOAS;
  d.contatos = nomes.map((nome, i) => ({
    id: 'c' + i, tipo: 'CLIENTE', nome, telefone_whatsapp: '(12) 90000-0' + String(101 + i),
    email: ramo === 'triagem' ? null : (i % 3 === 0 ? null : 'contato' + (i + 1) + '@exemplo.com.br'), documento: null,
    tags: ramo === 'triagem' ? ['setor'] : i % 4 === 0 ? ['cliente fiel'] : i % 5 === 1 ? ['atacado'] : [],
    observacoes: i === 0 && ramo !== 'triagem' ? 'Prefere contato pelo WhatsApp depois das 14h.' : null, anonimizado: false, created_at: agoraMenos(24 * (60 - i)), updated_at: agoraMenos(24 * (30 - i)),
  }));
  cfg.fornecedores.forEach((nome, i) => d.contatos.push({ id: 'f' + i, tipo: 'FORNECEDOR', nome, telefone_whatsapp: '(12) 3000-0' + String(201 + i), email: 'vendas' + (i + 1) + '@exemplo.com.br', documento: null, tags: ['fornecedor'], observacoes: null, anonimizado: false, created_at: agoraMenos(24 * 90), updated_at: agoraMenos(24 * 90) }));
  d.etapas = modelo.etapas.map((e, i) => ({ id: 'e' + i, ...clone(e), ordem: i }));
  const resp = [EU, 'u-bruno', EU, 'u-bruno', null];
  const hj = hoje();
  cfg.itens.forEach(([titulo, ci, valor, ei, horas, extras], i) => {
    const etapa = d.etapas[Math.min(ei, d.etapas.length - 1)];
    const campos = {};
    for (const [k, v] of Object.entries(extras)) campos[k] = typeof v === 'number' ? somaDias(hj, v) : v;
    const criado = agoraMenos(horas + 2 + i * 3);
    const it = {
      id: 'i' + i, contato_id: d.contatos[ci]?.id || null, etapa_id: etapa.id, responsavel_id: resp[i % resp.length], titulo, descricao: null,
      valor_previsto: valor, data_limite: null, campos_custom: campos, posicao: i + 1, entrou_na_etapa_em: agoraMenos(horas),
      primeira_resposta_em: etapa.tipo === 'entrada' ? null : agoraMenos(horas + 1 + (i % 3)), concluido_em: etapa.tipo === 'final' ? agoraMenos(horas) : null, created_at: criado, updated_at: agoraMenos(horas),
    };
    d.itens.push(it);
    d.audit.push({ id: novoId(), entidade: 'itens_operacionais', entidade_id: it.id, acao: 'INSERT', usuario_id: i % 2 ? 'u-bruno' : EU, dados_antes: null, dados_depois: { ...it, etapa_id: d.etapas[0].id }, created_at: criado });
    if (etapa.id !== d.etapas[0].id) d.audit.push({ id: novoId(), entidade: 'itens_operacionais', entidade_id: it.id, acao: 'UPDATE', usuario_id: i % 3 ? EU : 'u-bruno', dados_antes: { etapa_id: d.etapas[Math.max(0, ei - 1)].id }, dados_depois: { etapa_id: etapa.id }, created_at: it.entrou_na_etapa_em });
  });
  if (ramo !== 'triagem') {
    COBRANCAS.forEach(([ci, descricao, , dias, status, enviados, pagoHa], i) => {
      const it = d.itens[i % d.itens.length], valor = it.valor_previsto || 150 + i * 35;
      const c = { id: 'cb' + i, item_id: i < 6 ? it.id : null, contato_id: d.contatos[ci].id, descricao, valor, vencimento: somaDias(hj, dias), status, pago_em: status === 'PAGO' ? agoraMenos(pagoHa < 24 ? Math.max(0.1, Math.min(pagoHa, (Date.now() - Date.parse(hoje() + 'T03:00:00Z')) / H - 0.2)) : pagoHa) : null, forma_pagamento: status === 'PAGO' ? ['Pix', 'Dinheiro', 'Cartão'][i % 3] : null, created_at: agoraMenos(24 * (Math.abs(dias) + 10)), updated_at: agoraMenos(24) };
      d.cobrancas.push(c);
      for (const g of enviados) d.lembretes.push({ id: novoId(), cobranca_id: c.id, gatilho: g, canal: 'whatsapp_link', enviado_por: EU, enviado_em: agoraMenos(24 * 2) });
    });
  }
  d.mensagens = Object.entries(REGUA_PADRAO).map(([gatilho, texto]) => ({ id: 'm' + gatilho, gatilho, ativo: true, texto }));
  d.convites = [{ id: 'cv1', email: 'diego@exemplo.com.br', nome: 'Diego', papel: 'OPERADOR', aceito_em: null, created_at: agoraMenos(20) }];
  db = d; gravar();
  return d;
}

function auditar(entidade, antes, depois) {
  const reg = { id: novoId(), entidade, entidade_id: (depois || antes).id, acao: !antes ? 'INSERT' : !depois ? 'DELETE' : 'UPDATE', usuario_id: EU, dados_antes: antes ? clone(antes) : null, dados_depois: depois ? clone(depois) : null, created_at: new Date().toISOString() };
  db.audit.push(reg);
}
const exigir = () => { if (!db) throw new Error('Escolha um ramo para começar a demonstração.'); };
const espera = (x) => new Promise((r) => setTimeout(() => r(clone(x)), 60));

export const api = {
  demo: true,
  temDados: () => !!db,
  ramo: () => db?.ramo,
  recomecar(ramo) { semear(ramo || db?.ramo); },
  async sessao() {
    if (!db) return null;
    return clone({ usuario: db.usuarios.find((u) => u.id === EU), empresa: db.empresa });
  },
  async modelos() { return clone(MODELOS); },
  async etapas() { exigir(); return espera([...db.etapas].sort((a, b) => a.ordem - b.ordem)); },
  async itens() { exigir(); return espera(db.itens.filter((i) => !i.concluido_em || Date.now() - Date.parse(i.concluido_em) < 30 * 864e5)); },
  async salvarItem(dados) {
    exigir();
    const campos = ['contato_id', 'etapa_id', 'responsavel_id', 'titulo', 'descricao', 'valor_previsto', 'data_limite', 'campos_custom', 'posicao'];
    const agora = new Date().toISOString();
    if (dados.id) {
      const it = db.itens.find((x) => x.id === dados.id); if (!it) throw new Error('Cartão não encontrado.');
      const antes = clone(it);
      for (const k of campos) if (k in dados) it[k] = dados[k];
      if (antes.etapa_id !== it.etapa_id) this._mudouEtapa(it, antes);
      it.updated_at = agora; auditar('itens_operacionais', antes, it); gravar(); return clone(it);
    }
    const it = { id: novoId(), descricao: null, valor_previsto: null, data_limite: null, campos_custom: {}, contato_id: null, responsavel_id: null, posicao: Date.now() / 1e9, ...Object.fromEntries(campos.filter((k) => k in dados).map((k) => [k, dados[k]])), entrou_na_etapa_em: agora, primeira_resposta_em: null, concluido_em: null, created_at: agora, updated_at: agora };
    if (db.etapas.find((e) => e.id === it.etapa_id)?.tipo === 'final') it.concluido_em = agora;
    db.itens.push(it); auditar('itens_operacionais', null, it); gravar(); return clone(it);
  },
  _mudouEtapa(it, antes) {
    const agora = new Date().toISOString(), velha = db.etapas.find((e) => e.id === antes.etapa_id), nova = db.etapas.find((e) => e.id === it.etapa_id);
    it.entrou_na_etapa_em = agora;
    if (!it.primeira_resposta_em && velha?.tipo === 'entrada') it.primeira_resposta_em = agora;
    it.concluido_em = nova?.tipo === 'final' ? agora : null;
  },
  async moverItem(id, etapa_id, posicao) { return this.salvarItem({ id, etapa_id, posicao }); },
  async apagarItem(id) { exigir(); const it = db.itens.find((x) => x.id === id); db.itens = db.itens.filter((x) => x.id !== id); if (it) auditar('itens_operacionais', it, null); for (const c of db.cobrancas) if (c.item_id === id) c.item_id = null; gravar(); },
  async historico(id) { exigir(); return espera(db.audit.filter((a) => a.entidade_id === id).sort((a, b) => a.created_at.localeCompare(b.created_at))); },

  async contatos() { exigir(); return espera([...db.contatos].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))); },
  async salvarContato(dados) {
    exigir();
    const campos = ['tipo', 'nome', 'telefone_whatsapp', 'email', 'documento', 'tags', 'observacoes'];
    const agora = new Date().toISOString();
    if (dados.id) {
      const c = db.contatos.find((x) => x.id === dados.id), antes = clone(c);
      for (const k of campos) if (k in dados) c[k] = dados[k];
      c.updated_at = agora; auditar('contatos', antes, c); gravar(); return clone(c);
    }
    const c = { id: novoId(), tipo: 'CLIENTE', telefone_whatsapp: null, email: null, documento: null, tags: [], observacoes: null, anonimizado: false, ...Object.fromEntries(campos.filter((k) => k in dados).map((k) => [k, dados[k]])), created_at: agora, updated_at: agora };
    db.contatos.push(c); auditar('contatos', null, c); gravar(); return clone(c);
  },
  async importarContatos(lista, progresso) {
    exigir(); let n = 0;
    for (const c of lista) { await this.salvarContato(c); n++; if (n % 25 === 0) progresso?.(n); }
    progresso?.(n); return n;
  },
  async apagarContato(id) { exigir(); const c = db.contatos.find((x) => x.id === id); db.contatos = db.contatos.filter((x) => x.id !== id); for (const x of [...db.itens, ...db.cobrancas]) if (x.contato_id === id) x.contato_id = null; if (c) auditar('contatos', c, null); gravar(); },
  async anonimizarContato(id) {
    exigir(); const c = db.contatos.find((x) => x.id === id);
    Object.assign(c, { nome: 'Contato anonimizado', telefone_whatsapp: null, email: null, documento: null, tags: [], observacoes: null, anonimizado: true });
    for (const a of db.audit) if (a.entidade === 'contatos' && a.entidade_id === id) { if (a.dados_antes) a.dados_antes = { anonimizado: true }; if (a.dados_depois) a.dados_depois = { anonimizado: true }; }
    gravar();
  },

  async cobrancas() { exigir(); return espera(db.cobrancas.map((c) => ({ ...c, lembretes: db.lembretes.filter((l) => l.cobranca_id === c.id).map((l) => ({ gatilho: l.gatilho, enviado_em: l.enviado_em, enviado_por: l.enviado_por })) }))); },
  async salvarCobranca(dados) {
    exigir();
    const campos = ['item_id', 'contato_id', 'descricao', 'valor', 'vencimento', 'status', 'forma_pagamento'];
    const agora = new Date().toISOString();
    if (dados.id) {
      const c = db.cobrancas.find((x) => x.id === dados.id), antes = clone(c);
      for (const k of campos) if (k in dados) c[k] = dados[k];
      if (c.status === 'PAGO' && !c.pago_em) c.pago_em = agora;
      if (c.status !== 'PAGO') c.pago_em = null;
      c.updated_at = agora; auditar('cobrancas', antes, c); gravar(); return clone(c);
    }
    const c = { id: novoId(), item_id: null, contato_id: null, descricao: null, status: 'ABERTO', pago_em: null, forma_pagamento: null, ...Object.fromEntries(campos.filter((k) => k in dados).map((k) => [k, dados[k]])), created_at: agora, updated_at: agora };
    if (!(c.valor > 0)) throw new Error('Informe um valor maior que zero.');
    db.cobrancas.push(c); auditar('cobrancas', null, c); gravar(); return clone(c);
  },
  async apagarCobranca(id) { exigir(); const c = db.cobrancas.find((x) => x.id === id); db.cobrancas = db.cobrancas.filter((x) => x.id !== id); db.lembretes = db.lembretes.filter((l) => l.cobranca_id !== id); if (c) auditar('cobrancas', c, null); gravar(); },
  async reguaDeHoje() {
    exigir(); const hj = hoje();
    const out = [];
    for (const c of db.cobrancas) {
      if (c.status !== 'ABERTO') continue;
      const g = gatilhoDe(diasEntre(hj, c.vencimento)); if (!g) continue;
      const m = db.mensagens.find((x) => x.gatilho === g && x.ativo); if (!m) continue;
      if (db.lembretes.some((l) => l.cobranca_id === c.id && l.gatilho === g)) continue;
      const ct = db.contatos.find((x) => x.id === c.contato_id);
      out.push({ cobranca_id: c.id, contato_id: c.contato_id, nome: ct?.nome || null, telefone: ct?.telefone_whatsapp || null, valor: c.valor, vencimento: c.vencimento, gatilho: g, texto: m.texto, descricao: c.descricao, empresa: db.empresa.nome_fantasia });
    }
    return espera(out.sort((a, b) => a.vencimento.localeCompare(b.vencimento)));
  },
  async registrarLembrete(cobranca_id, gatilho) { exigir(); if (!db.lembretes.some((l) => l.cobranca_id === cobranca_id && l.gatilho === gatilho)) db.lembretes.push({ id: novoId(), cobranca_id, gatilho, canal: 'whatsapp_link', enviado_por: EU, enviado_em: new Date().toISOString() }); gravar(); },
  async desfazerLembrete(cobranca_id, gatilho) { exigir(); db.lembretes = db.lembretes.filter((l) => !(l.cobranca_id === cobranca_id && l.gatilho === gatilho)); gravar(); },

  async painel() {
    exigir(); const hj = hoje(), mes = hj.slice(0, 7);
    const ab = db.cobrancas.filter((c) => c.status === 'ABERTO');
    const soma = (l) => l.reduce((s, c) => s + Number(c.valor), 0);
    const venc = ab.filter((c) => c.vencimento < hj), prox = ab.filter((c) => c.vencimento >= hj && diasEntre(hj, c.vencimento) <= 7);
    const pagosMes = db.cobrancas.filter((c) => c.status === 'PAGO' && c.pago_em && new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(c.pago_em)).slice(0, 7) === mes);
    const etapas = [...db.etapas].sort((a, b) => a.ordem - b.ordem).map((e) => {
      const its = db.itens.filter((i) => i.etapa_id === e.id && (e.tipo !== 'final' || Date.now() - Date.parse(i.concluido_em || i.updated_at) < 30 * 864e5));
      return { id: e.id, nome: e.nome, cor: e.cor, tipo: e.tipo, ordem: e.ordem, qtd: its.length, parados: e.sla_horas ? its.filter((i) => Date.now() - Date.parse(i.entrou_na_etapa_em) > e.sla_horas * H).length : 0 };
    });
    const resp = db.itens.filter((i) => i.primeira_resposta_em && Date.now() - Date.parse(i.created_at) < 30 * 864e5).map((i) => (Date.parse(i.primeira_resposta_em) - Date.parse(i.created_at)) / H);
    return { hoje: hj, em_aberto: soma(ab), qtd_aberto: ab.length, vencido: soma(venc), qtd_vencido: venc.length, proximos_7: soma(prox), qtd_proximos_7: prox.length, recebido_mes: soma(pagosMes), qtd_cobrancas: db.cobrancas.length, etapas, tempo_medio_resposta_h: resp.length ? Math.round((resp.reduce((a, b) => a + b, 0) / resp.length) * 10) / 10 : null };
  },

  async mensagens() { exigir(); return espera(db.mensagens); },
  async salvarMensagem(gatilho, dados) { exigir(); const m = db.mensagens.find((x) => x.gatilho === gatilho); const antes = clone(m); Object.assign(m, dados); auditar('regua_mensagens', antes, m); gravar(); },
  async usuarios() { exigir(); return espera(db.usuarios); },
  async salvarUsuario(id, dados) {
    exigir(); const u = db.usuarios.find((x) => x.id === id);
    const admins = db.usuarios.filter((x) => x.papel === 'ADMIN' && x.ativo && x.id !== id);
    if (u.papel === 'ADMIN' && ((dados.papel && dados.papel !== 'ADMIN') || dados.ativo === false) && !admins.length) throw new Error('A empresa precisa de pelo menos um administrador.');
    Object.assign(u, dados); gravar();
  },
  async convites() { exigir(); return espera(db.convites.filter((c) => !c.aceito_em)); },
  async convidar() { throw new Error('Na demonstração não dá para convidar. Na versão de verdade, a pessoa recebe um link para entrar.'); },
  async cancelarConvite(id) { exigir(); db.convites = db.convites.filter((c) => c.id !== id); gravar(); },
  async salvarEmpresa(dados) { exigir(); Object.assign(db.empresa, dados); gravar(); return clone(db.empresa); },
  async salvarEtapa(dados) {
    exigir();
    const campos = ['nome', 'ordem', 'sla_horas', 'cor', 'tipo'];
    if (dados.id) { const e = db.etapas.find((x) => x.id === dados.id); for (const k of campos) if (k in dados) e[k] = dados[k]; gravar(); return clone(e); }
    const e = { id: novoId(), cor: '#2249D6', tipo: 'normal', sla_horas: null, ordem: db.etapas.length, ...dados }; db.etapas.push(e); gravar(); return clone(e);
  },
  async apagarEtapa(id) { exigir(); if (db.itens.some((i) => i.etapa_id === id)) throw new Error('Essa etapa ainda tem cartões. Mova os cartões para outra etapa antes de apagar.'); db.etapas = db.etapas.filter((e) => e.id !== id); gravar(); },
  async exportar() {
    exigir();
    return { gerado_em: new Date().toISOString(), demonstracao: true, empresa: db.empresa, usuarios: db.usuarios, contatos: db.contatos, etapas: db.etapas, itens: db.itens, cobrancas: db.cobrancas, lembretes: db.lembretes, mensagens: db.mensagens };
  },
  resumoCobranca: (c, ct) => (ct?.nome || 'Sem contato') + ', ' + brl(c.valor) + ', vence ' + dataCurta(c.vencimento),
  async sair() { /* na demonstração não há conta */ },
};
