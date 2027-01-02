// CS Desk: ajustes da empresa, da equipe e da conta
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { CONFIG } from '../config.js';
import { h, limpar, icone, brl, dataCurta, hoje, somaDias, abrirFolha, confirmar, campo, selecao, avisar, preencher, baixar, iniciais, duracao } from '../util.js';
import { MODELOS, GATILHOS, TIPOS_ETAPA, CORES_ETAPA } from '../modelos.js';
import { PRAZOS } from './quadro.js';
import { linkProprio } from './inicio.js';

let secaoAtual = 'empresa';
const SECOES = [['empresa', 'Empresa', 'loja'], ['etapas', 'Etapas do quadro', 'quadro'], ['mensagens', 'Mensagens da régua', 'conversa'], ['dados', 'Seus dados', 'baixar']];

export async function render(el, ctx, params) {
  if (params.get('secao')) secaoAtual = params.get('secao');
  const area = h('div');
  const menu = h('nav', { class: 'ajustes-menu', 'aria-label': 'Ajustes' }, SECOES.map(([k, t, ic]) => h('button', { type: 'button', 'aria-current': String(k === secaoAtual), on: { click: () => { secaoAtual = k; [...menu.children].forEach((b, i) => b.setAttribute('aria-current', String(SECOES[i][0] === k))); desenhar(); } } }, icone(ic, 18), h('span', { text: t }))));
  el.append(h('div', { class: 'cabeca' }, h('div', null, h('h1', { text: 'Ajustes' }), h('p', { class: 'sub', text: ctx.empresa.nome_fantasia })),
    null),
    h('div', { class: 'ajustes' }, menu, area));
  const SO_ADMIN = h('p', { class: 'chip', text: 'Só o administrador muda isto.' });
  async function desenhar() {
    limpar(area).append(h('p', { class: 'ajuda', text: 'Carregando' }));
    try {
      const f = { empresa, etapas, mensagens, dados }[secaoAtual] || empresa;
      const conteudo = await f();
      limpar(area).append(conteudo);
    } catch (e) { limpar(area).append(h('div', { class: 'vazio' }, h('p', { class: 'vazio-t', text: 'Não carregou' }), h('p', { text: String(e.message || e) }))); }
  }

  async function empresa() {
    const emp = ctx.empresa, so = !ctx.admin;
    const nome = h('input', { type: 'text', value: emp.nome_fantasia, maxlength: '120', disabled: so });
    const doc = h('input', { type: 'text', value: emp.cnpj_cpf || '', maxlength: '20', disabled: so, placeholder: 'Opcional' });
    const salvar = h('button', { type: 'button', class: 'btn primario', text: 'Salvar', on: { click: async () => {
      if (nome.value.trim().length < 2) { nome.focus(); return avisar('Informe o nome da empresa.', 'erro'); }
      salvar.disabled = true;
      try { Object.assign(ctx.sessao.empresa, await ctx.api.salvarEmpresa({ id: emp.id, nome_fantasia: nome.value.trim(), cnpj_cpf: doc.value.trim() || null })); avisar('Empresa salva'); document.querySelectorAll('.empresa-nome, .topo-movel .nome span').forEach((x) => { x.textContent = ctx.empresa.nome_fantasia; }); }
      catch (e) { ctx.erro(e); } finally { salvar.disabled = false; }
    } } });
    const modelo = MODELOS.find((m) => m.chave === emp.segmento);
    return h('section', { class: 'bloco' }, h('h2', { text: 'Empresa' }),
      h('div', { class: 'grade duas' }, campo('Nome que aparece nas mensagens', nome, 'Entra no lugar de {empresa} nas mensagens da régua.'), campo('CNPJ ou CPF', doc)),
      h('div', { class: 'grade duas' },
        h('div', { class: 'campo' }, h('span', { css: { 'font-weight': '600', 'font-size': '13.5px' }, text: 'Modelo do ramo' }), h('p', { text: modelo?.nome || 'Padrão' })),
        h('div', { class: 'campo' }, h('span', { css: { 'font-weight': '600', 'font-size': '13.5px' }, text: 'Versão' }), h('p', null, 'Gratuita. ', h('a', { href: linkProprio, text: 'Quero um sistema próprio' })))),
      so ? SO_ADMIN.cloneNode(true) : h('div', { class: 'acoes' }, salvar));
  }

  async function etapas() {
    const lista = (await ctx.dados('etapas', true)).map((e) => ({ ...e }));
    const itens = await ctx.dados('itens');
    const so = !ctx.admin;
    const caixa = h('div', { class: 'grade', css: { gap: '10px' } });
    const apagadas = [];
    const desenharLinhas = () => {
      limpar(caixa);
      lista.forEach((e, i) => {
        const qtd = itens.filter((x) => x.etapa_id === e.id).length;
        const nome = h('input', { type: 'text', value: e.nome, maxlength: '60', disabled: so, 'aria-label': 'Nome da etapa ' + (i + 1), on: { input: (ev) => { e.nome = ev.target.value; } } });
        const tipo = selecao(TIPOS_ETAPA.map(([k, t]) => [k, t.split(' (')[0]]), e.tipo, { disabled: so, 'aria-label': 'Tipo da etapa', on: { change: (ev) => { e.tipo = ev.target.value; } } });
        const prazo = selecao(PRAZOS.map(([v, t]) => [v == null ? '' : String(v), t]), e.sla_horas == null ? '' : String(e.sla_horas), { disabled: so, 'aria-label': 'Prazo da etapa', on: { change: (ev) => { e.sla_horas = ev.target.value ? Number(ev.target.value) : null; } } });
        if (e.sla_horas != null && !PRAZOS.some(([v]) => v === e.sla_horas)) prazo.append(h('option', { value: String(e.sla_horas), text: duracao(e.sla_horas), selected: true }));
        const cor = h('button', { type: 'button', class: 'cor-btn', css: { '--cor': e.cor }, disabled: so, 'aria-label': 'Cor da etapa', on: { click: () => escolherCor(e, () => cor.style.setProperty('--cor', e.cor)) } });
        caixa.append(h('div', { class: 'etapa-edit' },
          h('div', { class: 'mover' },
            h('button', { type: 'button', class: 'icone-btn', 'aria-label': 'Subir', disabled: so || i === 0, on: { click: () => { [lista[i - 1], lista[i]] = [lista[i], lista[i - 1]]; desenharLinhas(); } } }, icone('acima', 16)),
            h('button', { type: 'button', class: 'icone-btn', 'aria-label': 'Descer', disabled: so || i === lista.length - 1, on: { click: () => { [lista[i + 1], lista[i]] = [lista[i], lista[i + 1]]; desenharLinhas(); } } }, icone('abaixo', 16))),
          h('div', { class: 'nome-e', css: { display: 'flex', gap: '10px', 'align-items': 'center' } }, cor, nome),
          h('div', { class: 'tipo-e' }, tipo), h('div', { class: 'prazo-e' }, prazo),
          h('div', { class: 'apagar-e' }, h('button', { type: 'button', class: 'icone-btn', disabled: so, 'aria-label': qtd ? 'Esta etapa tem ' + qtd + ' cartões e não pode ser apagada' : 'Apagar etapa', title: qtd ? 'Mova os ' + qtd + ' cartões antes de apagar' : 'Apagar etapa', on: { click: () => {
            if (qtd) return avisar('Essa etapa tem ' + qtd + ' cartões. Mova os cartões antes de apagar.', 'erro');
            if (lista.length <= 2) return avisar('O quadro precisa de pelo menos duas etapas.', 'erro');
            if (e.id) apagadas.push(e.id); lista.splice(i, 1); desenharLinhas();
          } } }, icone('lixo', 18)))));
      });
    };
    desenharLinhas();
    const salvar = h('button', { type: 'button', class: 'btn primario', text: 'Salvar etapas', on: { click: async () => {
      if (lista.some((e) => !e.nome.trim())) return avisar('Todas as etapas precisam de nome.', 'erro');
      if (!lista.some((e) => e.tipo === 'final')) return avisar('Deixe uma etapa do tipo Final, para os cartões concluídos.', 'erro');
      salvar.disabled = true;
      try {
        for (const id of apagadas) await ctx.api.apagarEtapa(id);
        for (const [i, e] of lista.entries()) await ctx.api.salvarEtapa({ ...(e.id ? { id: e.id } : {}), nome: e.nome.trim(), ordem: i, sla_horas: e.sla_horas, cor: e.cor, tipo: e.tipo });
        ctx.esquecer('etapas', 'itens'); await ctx.dados('etapas', true); avisar('Etapas salvas'); desenhar();
      } catch (e) { ctx.erro(e); salvar.disabled = false; }
    } } });
    return h('section', { class: 'bloco' }, h('h2', { text: 'Etapas do quadro' }),
      h('p', { class: 'intro', text: 'As colunas do quadro, na ordem em que o trabalho anda. O prazo diz quanto tempo um cartão pode ficar na etapa antes de aparecer como parado.' }),
      caixa,
      so ? SO_ADMIN.cloneNode(true) : h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn', on: { click: () => { lista.splice(Math.max(0, lista.length - 1), 0, { nome: 'Nova etapa', tipo: 'normal', sla_horas: 24, cor: CORES_ETAPA[lista.length % 5] }); desenharLinhas(); } } }, icone('novo', 18), h('span', { text: 'Adicionar etapa' })), salvar));
  }
  function escolherCor(e, depois) {
    const opcoes = CORES_ETAPA.map((c) => h('label', { css: { '--cor': c }, title: c }, h('input', { type: 'radio', name: 'cor', value: c, checked: c === e.cor, 'aria-label': 'Cor ' + c }), h('span')));
    const f = abrirFolha({ titulo: 'Cor da etapa', largura: 'pequena', corpo: [h('p', { class: 'texto-folha', text: 'A cor ajuda a reconhecer a etapa no quadro e no painel. O cinza combina com a etapa final.' }), h('div', { class: 'cores', role: 'radiogroup', 'aria-label': 'Cores' }, opcoes)],
      rodape: [h('button', { type: 'button', class: 'btn', text: 'Cancelar', on: { click: () => f.fechar() } }), h('button', { type: 'button', class: 'btn primario', text: 'Usar esta cor', on: { click: () => { const v = f.folha.querySelector('input[name=cor]:checked')?.value; if (v) { e.cor = v; depois(); } f.fechar(); } } })] });
  }

  async function mensagens() {
    const lista = await ctx.api.mensagens(), so = !ctx.admin;
    const contatos = await ctx.dados('contatos');
    const exemplo = { nome: contatos.find((c) => c.tipo === 'CLIENTE' && !c.anonimizado)?.nome.split(' ')[0] || 'Maria', valor: brl(150), vencimento: dataCurta(somaDias(hoje(), 3)), empresa: ctx.empresa.nome_fantasia };
    const editores = GATILHOS.map((g) => {
      const m = lista.find((x) => x.gatilho === g.chave) || { gatilho: g.chave, ativo: false, texto: '' };
      const texto = h('textarea', { rows: '3', maxlength: '700', value: m.texto, disabled: so, 'aria-label': 'Mensagem ' + g.rotulo });
      const ativo = h('input', { type: 'checkbox', checked: m.ativo, disabled: so, role: 'switch' });
      const previa = h('p', { class: 'previa' });
      const atualizar = () => { previa.textContent = preencher(texto.value, exemplo); };
      texto.addEventListener('input', atualizar); atualizar();
      const vars = h('div', { class: 'vars' }, ['{nome}', '{valor}', '{vencimento}', '{empresa}'].map((v) => h('button', { type: 'button', text: v, disabled: so, on: { click: () => { const a = texto.selectionStart ?? texto.value.length; texto.setRangeText(v, a, texto.selectionEnd ?? a, 'end'); texto.focus(); atualizar(); } } })));
      return { g, m, texto, ativo, el: h('div', { class: 'msg-edit' }, h('div', { class: 'cab' }, h('h3', { text: g.rotulo + ' do vencimento', css: { 'font-size': '15px' } }), h('label', { class: 'interruptor' }, ativo, 'Ligada')), texto, vars, h('p', { class: 'ajuda', text: 'Assim fica:' }), previa) };
    });
    editores[1].el.querySelector('h3').textContent = 'No dia do vencimento';
    const salvar = h('button', { type: 'button', class: 'btn primario', text: 'Salvar mensagens', on: { click: async () => {
      if (editores.some((x) => x.texto.value.trim().length < 5)) return avisar('Cada mensagem precisa de pelo menos 5 letras.', 'erro');
      salvar.disabled = true;
      try { for (const x of editores) await ctx.api.salvarMensagem(x.g.chave, { texto: x.texto.value.trim(), ativo: x.ativo.checked }); avisar('Mensagens salvas'); ctx.atualizarContador(); }
      catch (e) { ctx.erro(e); } finally { salvar.disabled = false; }
    } } });
    return h('section', { class: 'bloco' }, h('h2', { text: 'Mensagens da régua' }),
      h('p', { class: 'intro', text: 'O texto que vai para o WhatsApp em cada momento da cobrança. As palavras entre chaves são trocadas pelos dados de cada cliente. Escreva do jeito que você fala com seus clientes.' }),
      ...editores.map((x) => x.el), so ? SO_ADMIN.cloneNode(true) : h('div', { class: 'acoes' }, salvar));
  }

  async function dados() {
    const exportar = h('button', { type: 'button', class: 'btn', disabled: !ctx.admin, on: { click: async () => {
      exportar.disabled = true;
      try { baixar('csdesk-dados-' + hoje() + '.json', JSON.stringify(await ctx.api.exportar(), null, 2), 'application/json'); avisar('Cópia baixada'); }
      catch (e) { ctx.erro(e); } finally { exportar.disabled = false; }
    } } }, icone('baixar', 18), h('span', { text: 'Baixar uma cópia' }));
    const arquivo = h('input', { type: 'file', accept: '.json,application/json', class: 'so-leitor', id: 'arq-copia', on: { change: async () => {
      const a = arquivo.files?.[0]; if (!a) return;
      const texto = await a.text(); arquivo.value = '';
      if (!(await confirmar({ titulo: 'Trocar pelos dados da cópia?', texto: 'O que está neste navegador agora sai e entra o que está em ' + a.name + '. Não dá para desfazer.', ok: 'Usar a cópia', perigo: true }))) return;
      try { ctx.api.restaurar(texto); location.reload(); } catch (e) { ctx.erro(e); }
    } } });
    const voltar = h('label', { class: 'btn', for: 'arq-copia' }, icone('subir', 18), h('span', { text: 'Usar uma cópia' }));
    const apagar = ctx.api.local ? h('button', { type: 'button', class: 'btn perigo', on: { click: async () => {
      if (!(await confirmar({ titulo: 'Apagar tudo e começar de novo?', texto: 'A empresa, os contatos, os cartões e as cobranças guardados neste navegador são apagados de vez. Não dá para desfazer.', ok: 'Apagar tudo', perigo: true }))) return;
      ctx.api.apagarTudo(); history.replaceState(null, '', location.pathname); location.reload();
    } } }, icone('lixo', 18), h('span', { text: 'Apagar tudo e começar de novo' })) : null;
    return h('section', { class: 'bloco' }, h('h2', { text: 'Seus dados' }),
      h('p', { class: 'intro', text: 'Tudo o que você cadastra fica só neste navegador: a CS Tech não recebe nem consegue recuperar. Se limpar os dados do navegador ou trocar de aparelho, some. Baixe uma cópia toda semana e guarde em lugar seguro.' }),
      h('div', { class: 'acoes' }, exportar, voltar, arquivo, apagar), ctx.admin ? null : SO_ADMIN.cloneNode(true),
      h('h3', { text: 'Pedidos de clientes pela LGPD', css: { 'font-size': '15px', 'margin-top': '6px' } }),
      h('p', { class: 'intro', text: 'Se um cliente pedir para apagar os dados dele, abra o contato e use Anonimizar. Nome, WhatsApp, e-mail e documento somem, inclusive do histórico, e os valores continuam nos seus números.' }),
      h('p', { class: 'intro' }, 'Leia os ', h('a', { href: CONFIG.termos, target: '_blank', rel: 'noopener', text: 'Termos de Uso do CS Desk' }), ' e a ', h('a', { href: CONFIG.privacidade, target: '_blank', rel: 'noopener', text: 'Política de Privacidade' }), '.'));
  }
  desenhar();
}
