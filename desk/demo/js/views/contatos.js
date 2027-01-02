// CS Desk: cadastro único de clientes e fornecedores
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { h, limpar, icone, brl, dataCurta, hoje, normalizar, soDigitos, formatarTel, abrirFolha, confirmar, campo, selecao, avisar, linkWhats, primeiroNome, lerCSV, gerarCSV, baixar, vazio } from '../util.js';
import { secao, historico } from './comum.js';

let filtro = { texto: '', tipo: 'todos', tag: '' };

export async function render(el, ctx) {
  const [contatos, cobrancas] = await Promise.all([ctx.dados('contatos', true), ctx.dados('cobrancas')]);
  const aberto = {};
  for (const c of cobrancas) if (c.status === 'ABERTO' && c.contato_id) aberto[c.contato_id] = (aberto[c.contato_id] || 0) + Number(c.valor);
  const tags = [...new Set(contatos.flatMap((c) => c.tags || []))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const corpo = h('tbody');
  const contagem = h('p', { class: 'sub' });
  const busca = h('input', { type: 'search', placeholder: 'Buscar nome, WhatsApp ou e-mail', value: filtro.texto, 'aria-label': 'Buscar contato', on: { input: (e) => { filtro.texto = e.target.value; desenhar(); } } });
  const tipos = [['todos', 'Todos'], ['CLIENTE', 'Clientes'], ['FORNECEDOR', 'Fornecedores']].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(filtro.tipo === k), text: t, on: { click: () => { filtro.tipo = k; tipos.forEach((b, i) => b.setAttribute('aria-pressed', String(['todos', 'CLIENTE', 'FORNECEDOR'][i] === k))); desenhar(); } } }));
  const selTag = tags.length ? selecao([['', 'Todas as etiquetas'], ...tags.map((t) => [t, t])], filtro.tag, { 'aria-label': 'Filtrar por etiqueta', on: { change: (e) => { filtro.tag = e.target.value; desenhar(); } } }) : null;
  if (selTag) selTag.style.width = 'auto';
  el.append(
    h('div', { class: 'cabeca' }, h('div', null, h('h1', { text: 'Contatos' }), contagem),
      ctx.editor ? h('div', { class: 'acoes' },
        h('button', { type: 'button', class: 'btn', on: { click: () => importar(ctx, contatos) } }, icone('subir', 18), h('span', { text: 'Importar planilha' })),
        h('button', { type: 'button', class: 'btn primario', on: { click: () => abrirContato(ctx, null) } }, icone('novo', 18), h('span', { text: 'Novo contato' }))) : null),
    h('div', { class: 'barra-ferr' }, h('label', { class: 'busca' }, icone('busca', 18), busca), h('div', { class: 'seg' }, tipos), selTag,
      h('div', { class: 'dir' }, h('button', { type: 'button', class: 'btn', on: { click: () => exportar(visiveis()) } }, icone('baixar', 18), h('span', { text: 'Baixar planilha' })))),
    h('div', { class: 'tabela-wrap' }, h('table', { class: 'tabela' },
      h('thead', null, h('tr', null, h('th', { text: 'Nome' }), h('th', { text: 'WhatsApp' }), h('th', { class: 'esconde-m', text: 'E-mail' }), h('th', { class: 'num', text: 'Em aberto' }))), corpo)));

  function visiveis() {
    const t = normalizar(filtro.texto), d = soDigitos(filtro.texto);
    return contatos.filter((c) => (filtro.tipo === 'todos' || c.tipo === filtro.tipo) && (!filtro.tag || (c.tags || []).includes(filtro.tag)) &&
      (!t || normalizar([c.nome, c.email, ...(c.tags || [])].join(' ')).includes(t) || (d.length >= 3 && soDigitos(c.telefone_whatsapp).includes(d))));
  }
  function desenhar() {
    const l = visiveis();
    contagem.textContent = contatos.length === 1 ? '1 contato' : contatos.length + ' contatos' + (l.length !== contatos.length ? ', ' + l.length + ' na busca' : '');
    limpar(corpo);
    if (!l.length) {
      corpo.append(h('tr', null, h('td', { colspan: '4' }, contatos.length ? vazio('Ninguém com essa busca', 'Confira a grafia ou limpe os filtros.') : vazio('Nenhum contato ainda', 'Cadastre seus clientes e fornecedores ou importe a planilha que você já usa.', ctx.editor ? h('button', { type: 'button', class: 'btn primario', text: 'Importar planilha', on: { click: () => importar(ctx, contatos) } }) : null))));
      return;
    }
    for (const c of l) {
      corpo.append(h('tr', { tabindex: '0', on: { click: () => abrirContato(ctx, c), keydown: (e) => { if (e.key === 'Enter') abrirContato(ctx, c); } } },
        h('td', null, h('div', { class: 'nome', text: c.nome }), (c.tags?.length || c.tipo === 'FORNECEDOR') ? h('div', { class: 'tags', css: { 'margin-top': '4px' } }, c.tipo === 'FORNECEDOR' ? h('span', { class: 'chip azul', text: 'Fornecedor' }) : null, (c.tags || []).filter((t) => t !== 'fornecedor').map((t) => h('span', { class: 'chip', text: t }))) : null),
        h('td', { text: formatarTel(c.telefone_whatsapp) || 'Sem número' }),
        h('td', { class: 'esconde', text: c.email || '' }),
        h('td', { class: 'num' }, aberto[c.id] ? h('b', { text: brl(aberto[c.id]) }) : h('span', { class: 'ajuda', text: '' }))));
    }
  }
  desenhar();
}

function exportar(lista) {
  const linhas = [['Nome', 'Tipo', 'WhatsApp', 'E-mail', 'Documento', 'Etiquetas', 'Observações'], ...lista.map((c) => [c.nome, c.tipo === 'FORNECEDOR' ? 'Fornecedor' : 'Cliente', formatarTel(c.telefone_whatsapp), c.email, c.documento, (c.tags || []).join(', '), c.observacoes])];
  baixar('csdesk-contatos-' + hoje() + '.csv', gerarCSV(linhas), 'text/csv');
}

// ficha do contato
export async function abrirContato(ctx, c, aoSalvar) {
  const so = !ctx.editor;
  let tipo = c?.tipo || 'CLIENTE';
  const botoesTipo = [['CLIENTE', 'Cliente'], ['FORNECEDOR', 'Fornecedor']].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(tipo === k), text: t, disabled: so, on: { click: () => { tipo = k; botoesTipo.forEach((b, i) => b.setAttribute('aria-pressed', String(['CLIENTE', 'FORNECEDOR'][i] === k))); } } }));
  const f = {
    nome: h('input', { type: 'text', maxlength: '160', value: c?.nome || '', disabled: so, autofocus: !c, autocomplete: 'off' }),
    tel: h('input', { type: 'tel', inputmode: 'tel', value: formatarTel(c?.telefone_whatsapp), placeholder: '(12) 99999-0000', disabled: so, autocomplete: 'off' }),
    email: h('input', { type: 'email', value: c?.email || '', disabled: so, autocomplete: 'off' }),
    doc: h('input', { type: 'text', value: c?.documento || '', disabled: so, placeholder: 'Opcional', autocomplete: 'off' }),
    tags: h('input', { type: 'text', value: (c?.tags || []).join(', '), disabled: so, placeholder: 'Ex.: cliente fiel, atacado' }),
    obs: h('textarea', { rows: '3', maxlength: '4000', value: c?.observacoes || '', disabled: so }),
  };
  const corpo = [
    h('div', { class: 'seg', role: 'group', 'aria-label': 'Tipo de contato' }, botoesTipo),
    h('div', { class: 'grade' }, campo('Nome', f.nome), h('div', { class: 'grade duas' }, campo('WhatsApp', f.tel, 'Com DDD. A régua de cobrança usa este número.'), campo('E-mail', f.email)),
      h('div', { class: 'grade duas' }, campo('CPF ou CNPJ', f.doc), campo('Etiquetas', f.tags, 'Separe por vírgula.')), campo('Observações', f.obs)),
  ];
  let extras = null;
  if (c) {
    const [cobrancas, itens] = await Promise.all([ctx.dados('cobrancas'), ctx.dados('itens')]);
    const minhas = cobrancas.filter((x) => x.contato_id === c.id && x.status === 'ABERTO');
    const cartoes = itens.filter((x) => x.contato_id === c.id);
    const zap = !ctx.api.demo && c.telefone_whatsapp ? linkWhats(c.telefone_whatsapp, 'Olá, ' + primeiroNome(c.nome) + '! ') : null;
    extras = [
      h('div', { css: { display: 'flex', 'flex-wrap': 'wrap', gap: '8px' } },
        zap ? h('a', { class: 'btn p', href: zap, target: '_blank', rel: 'noopener' }, icone('conversa', 16), h('span', { text: 'Conversar no WhatsApp' })) : null,
        ctx.editor ? h('button', { type: 'button', class: 'btn p', on: { click: async () => { const m = await import('./cobrancas.js'); m.abrirNovaCobranca(ctx, { contato_id: c.id }, () => { ctx.esquecer('cobrancas'); folha.fechar(); ctx.recarregar(); }); } } }, icone('moeda', 16), h('span', { text: 'Nova cobrança' })) : null),
      secao('Em aberto', minhas.length ? h('ul', { class: 'mini-lista' }, minhas.map((x) => h('li', null, h('span', { text: (x.descricao || 'Cobrança') + ', vence ' + dataCurta(x.vencimento) }), h('b', { text: brl(x.valor) })))) : h('p', { class: 'ajuda', text: 'Nenhuma cobrança em aberto.' })),
      secao('Cartões', cartoes.length ? h('ul', { class: 'mini-lista' }, cartoes.map((x) => h('li', null, h('span', { text: x.titulo }), h('span', { class: 'ajuda', text: (ctx.cache.etapas || []).find((e) => e.id === x.etapa_id)?.nome || '' })))) : h('p', { class: 'ajuda', text: 'Nenhum cartão no quadro.' })),
      secao('Histórico', h('div', { 'data-hist': '' }, h('p', { class: 'ajuda', text: 'Carregando' }))),
    ];
  }
  const ler = () => {
    const nome = f.nome.value.trim();
    if (!nome) { f.nome.setAttribute('aria-invalid', 'true'); f.nome.focus(); throw new Error('Informe o nome do contato.'); }
    const tel = soDigitos(f.tel.value);
    if (tel && (tel.length < 10 || tel.length > 13)) { f.tel.setAttribute('aria-invalid', 'true'); f.tel.focus(); throw new Error('Confira o WhatsApp: use o DDD e o número, como (12) 99999-0000.'); }
    const email = f.email.value.trim().toLowerCase();
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { f.email.setAttribute('aria-invalid', 'true'); f.email.focus(); throw new Error('Confira o e-mail.'); }
    return { tipo, nome, telefone_whatsapp: tel ? formatarTel(tel) : null, email: email || null, documento: f.doc.value.trim() || null, tags: [...new Set(f.tags.value.split(',').map((t) => t.trim()).filter(Boolean))], observacoes: f.obs.value.trim() || null };
  };
  const salvar = h('button', { type: 'button', class: 'btn primario', text: c ? 'Salvar' : 'Cadastrar', on: { click: async () => {
    try {
      const d = ler(); salvar.disabled = true;
      const novo = await ctx.api.salvarContato(c ? { id: c.id, ...d } : d);
      folha.fechar(); avisar(c ? 'Contato salvo' : 'Contato cadastrado'); ctx.esquecer('contatos');
      aoSalvar ? aoSalvar(novo) : ctx.recarregar();
    } catch (e) { salvar.disabled = false; ctx.erro(e); }
  } } });
  const rodape = [];
  if (c && ctx.admin) {
    rodape.push(h('button', { type: 'button', class: 'btn perigo esq', 'aria-label': 'Apagar contato', on: { click: async () => {
      if (!(await confirmar({ titulo: 'Apagar ' + c.nome + '?', texto: 'O contato sai do cadastro. Cartões e cobranças continuam, sem o nome ligado.', ok: 'Apagar contato', perigo: true }))) return;
      try { await ctx.api.apagarContato(c.id); folha.fechar(); avisar('Contato apagado'); ctx.esquecer('contatos', 'cobrancas', 'itens'); ctx.recarregar(); } catch (e) { ctx.erro(e); }
    } } }, icone('lixo', 18)));
    if (!c.anonimizado) rodape.push(h('button', { type: 'button', class: 'btn fantasma', text: 'Anonimizar (LGPD)', on: { click: async () => {
      if (!(await confirmar({ titulo: 'Anonimizar ' + c.nome + '?', texto: 'Use quando a pessoa pedir a exclusão dos dados dela. Nome, WhatsApp, e-mail, documento e observações são apagados de vez, inclusive do histórico. Os valores das cobranças ficam, sem identificar a pessoa. Não dá para desfazer.', ok: 'Anonimizar de vez', perigo: true }))) return;
      try { await ctx.api.anonimizarContato(c.id); folha.fechar(); avisar('Dados pessoais apagados'); ctx.esquecer('contatos'); ctx.recarregar(); } catch (e) { ctx.erro(e); }
    } } }));
  }
  rodape.push(h('button', { type: 'button', class: 'btn', text: so ? 'Fechar' : 'Cancelar', on: { click: () => folha.fechar() } }));
  if (!so) rodape.push(salvar);
  const folha = abrirFolha({ titulo: c ? c.nome : 'Novo contato', subtitulo: c?.anonimizado ? 'Dados pessoais apagados a pedido (LGPD)' : null, largura: c ? 'grande' : 'media', corpo: [...corpo, ...(extras || [])], rodape });
  if (c) {
    const alvo = folha.folha.querySelector('[data-hist]');
    try { limpar(alvo).append(historico(await ctx.api.historico(c.id), ctx)); } catch { limpar(alvo).append(h('p', { class: 'ajuda', text: 'O histórico não carregou.' })); }
  }
}

// importar a planilha que a empresa já usa
const CAMPOS = [['', 'Não importar'], ['nome', 'Nome'], ['telefone_whatsapp', 'WhatsApp'], ['email', 'E-mail'], ['documento', 'CPF ou CNPJ'], ['tipo', 'Tipo (cliente ou fornecedor)'], ['tags', 'Etiquetas'], ['observacoes', 'Observações']];
function adivinhar(titulo) {
  const t = normalizar(titulo);
  if (/^(nome|cliente|razao|contato|nome completo|fornecedor)/.test(t)) return 'nome';
  if (/(whats|zap|celular|telefone|fone|tel\b|contato tel)/.test(t)) return 'telefone_whatsapp';
  if (/e-?mail/.test(t)) return 'email';
  if (/(cpf|cnpj|documento|doc\b)/.test(t)) return 'documento';
  if (/^tipo/.test(t)) return 'tipo';
  if (/(etiqueta|tag|grupo|categoria)/.test(t)) return 'tags';
  if (/(obs|nota|anota)/.test(t)) return 'observacoes';
  return '';
}
function importar(ctx, existentes) {
  const arquivo = h('input', { type: 'file', accept: '.csv,text/csv', class: 'so-leitor', id: 'arq-csv' });
  const area = h('div', { class: 'grade' });
  const botaoImportar = h('button', { type: 'button', class: 'btn primario', text: 'Importar', disabled: true });
  let linhas = [], mapa = [], pularRepetidos = true;
  const telsExist = new Set(existentes.map((c) => soDigitos(c.telefone_whatsapp)).filter(Boolean));
  const mailsExist = new Set(existentes.map((c) => (c.email || '').toLowerCase()).filter(Boolean));
  const inicio = () => limpar(area).append(
    h('p', { class: 'texto-folha', text: 'Traga a lista que você já tem. No Excel ou no Google Planilhas, salve como CSV (Arquivo, Fazer download ou Salvar como, CSV). A primeira linha deve ter os nomes das colunas.' }),
    h('div', { css: { display: 'flex', 'flex-wrap': 'wrap', gap: '10px' } },
      h('label', { class: 'btn primario', for: 'arq-csv' }, icone('planilha', 18), h('span', { text: 'Escolher arquivo CSV' })),
      h('button', { type: 'button', class: 'btn', text: 'Baixar um modelo', on: { click: () => baixar('modelo-contatos-csdesk.csv', gerarCSV([['Nome', 'WhatsApp', 'E-mail', 'CPF ou CNPJ', 'Tipo', 'Etiquetas', 'Observações'], ['Maria Exemplo', '(12) 99999-0000', 'maria@exemplo.com.br', '', 'Cliente', 'cliente fiel', 'Prefere contato à tarde']]), 'text/csv') } })),
    arquivo);
  arquivo.addEventListener('change', async () => {
    const a = arquivo.files?.[0]; if (!a) return;
    if (a.size > 5 * 1024 * 1024) return ctx.erro(new Error('Arquivo grande demais. Divida em partes de até 5 MB.'));
    let texto = await a.text();
    if (texto.includes('\uFFFD')) { texto = new TextDecoder('windows-1252').decode(await a.arrayBuffer()); }
    const todas = lerCSV(texto);
    if (todas.length < 2) return ctx.erro(new Error('Não achei linhas nesse arquivo. Confira se ele tem a linha de títulos e pelo menos um contato.'));
    const titulos = todas[0]; linhas = todas.slice(1); mapa = titulos.map(adivinhar);
    if (!mapa.includes('nome')) mapa[0] = 'nome';
    previa(titulos);
  });
  function montar() {
    const out = [];
    for (const l of linhas) {
      const c = { tipo: 'CLIENTE', tags: [] };
      mapa.forEach((k, i) => {
        const v = (l[i] || '').trim(); if (!k || !v) return;
        if (k === 'tipo') c.tipo = /fornec/i.test(v) ? 'FORNECEDOR' : 'CLIENTE';
        else if (k === 'tags') c.tags = [...new Set([...c.tags, ...v.split(/[,|;]/).map((t) => t.trim()).filter(Boolean)])];
        else if (k === 'telefone_whatsapp') { const d = soDigitos(v); if (d.length >= 10 && d.length <= 13) c.telefone_whatsapp = formatarTel(d); }
        else if (k === 'email') { if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) c.email = v.toLowerCase(); }
        else c[k] = v.slice(0, k === 'observacoes' ? 4000 : 160);
      });
      if (c.nome) out.push(c);
    }
    return out;
  }
  function previa(titulos) {
    const resumo = h('p', { class: 'texto-folha' });
    const atualizar = () => {
      const todos = montar();
      const repetidos = todos.filter((c) => (c.telefone_whatsapp && telsExist.has(soDigitos(c.telefone_whatsapp))) || (c.email && mailsExist.has(c.email)));
      const vao = pularRepetidos ? todos.length - repetidos.length : todos.length;
      resumo.textContent = todos.length + ' contatos com nome no arquivo' + (repetidos.length ? ', ' + repetidos.length + ' já cadastrados' : '') + '. Vão entrar ' + vao + '.';
      botaoImportar.disabled = !vao; botaoImportar.textContent = 'Importar ' + vao;
    };
    const exemplos = linhas.slice(0, 3);
    limpar(area).append(
      h('p', { class: 'texto-folha', text: 'Confira o que cada coluna do seu arquivo é. Já deixamos um palpite.' }),
      h('div', { class: 'grade' }, titulos.map((t, i) => h('div', { class: 'grade duas', css: { 'align-items': 'end' } },
        h('div', null, h('p', { css: { 'font-weight': '600' }, text: t || 'Coluna ' + (i + 1) }), h('p', { class: 'ajuda', text: exemplos.map((l) => l[i]).filter(Boolean).join(', ').slice(0, 80) || 'vazia' })),
        selecao(CAMPOS, mapa[i], { 'aria-label': 'O que é a coluna ' + (t || i + 1), on: { change: (e) => { mapa[i] = e.target.value; atualizar(); } } })))),
      h('label', { class: 'linha-check' }, h('input', { type: 'checkbox', checked: pularRepetidos, on: { change: (e) => { pularRepetidos = e.target.checked; atualizar(); } } }), 'Pular quem já está cadastrado (mesmo WhatsApp ou e-mail)'),
      resumo);
    atualizar();
  }
  botaoImportar.addEventListener('click', async () => {
    let lista = montar();
    if (pularRepetidos) lista = lista.filter((c) => !((c.telefone_whatsapp && telsExist.has(soDigitos(c.telefone_whatsapp))) || (c.email && mailsExist.has(c.email))));
    botaoImportar.disabled = true;
    try {
      const n = await ctx.api.importarContatos(lista, (k) => { botaoImportar.textContent = 'Importando ' + k + ' de ' + lista.length; });
      folha.fechar(); avisar(n + ' contatos importados'); ctx.esquecer('contatos'); ctx.recarregar();
    } catch (e) { botaoImportar.disabled = false; botaoImportar.textContent = 'Tentar de novo'; ctx.erro(e); }
  });
  inicio();
  const folha = abrirFolha({ titulo: 'Importar contatos', subtitulo: 'De uma planilha em CSV', corpo: area, rodape: [h('button', { type: 'button', class: 'btn', text: 'Cancelar', on: { click: () => folha.fechar() } }), botaoImportar] });
}
