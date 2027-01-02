// CS Desk: ajustes da empresa, da equipe e da conta
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { CONFIG } from '../config.js';
import { h, limpar, icone, brl, dataCurta, hoje, somaDias, abrirFolha, confirmar, campo, selecao, avisar, preencher, baixar, iniciais, duracao } from '../util.js';
import { MODELOS, GATILHOS, PLANOS, PAPEIS, PAPEL_TEXTO, PAPEL_AJUDA, TIPOS_ETAPA, CORES_ETAPA } from '../modelos.js';
import { PRAZOS } from './quadro.js';

let secaoAtual = 'empresa';
const SECOES = [['empresa', 'Empresa', 'loja'], ['etapas', 'Etapas do quadro', 'quadro'], ['mensagens', 'Mensagens da régua', 'conversa'], ['equipe', 'Equipe', 'contatos'], ['seguranca', 'Segurança', 'escudo'], ['dados', 'Seus dados', 'baixar']];

export async function render(el, ctx, params) {
  if (params.get('secao')) secaoAtual = params.get('secao');
  const area = h('div');
  const menu = h('nav', { class: 'ajustes-menu', 'aria-label': 'Ajustes' }, SECOES.map(([k, t, ic]) => h('button', { type: 'button', 'aria-current': String(k === secaoAtual), on: { click: () => { secaoAtual = k; [...menu.children].forEach((b, i) => b.setAttribute('aria-current', String(SECOES[i][0] === k))); desenhar(); } } }, icone(ic, 18), h('span', { text: t }))));
  el.append(h('div', { class: 'cabeca' }, h('div', null, h('h1', { text: 'Ajustes' }), h('p', { class: 'sub', text: ctx.usuario.nome + ', ' + PAPEL_TEXTO[ctx.usuario.papel].toLowerCase() })),
    !ctx.api.demo ? h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn', on: { click: () => ctx.api.sair() } }, icone('sair', 18), h('span', { text: 'Sair' }))) : null),
    h('div', { class: 'ajustes' }, menu, area));
  const SO_ADMIN = h('p', { class: 'chip', text: 'Só o administrador muda isto.' });
  async function desenhar() {
    limpar(area).append(h('p', { class: 'ajuda', text: 'Carregando' }));
    try {
      const f = { empresa, etapas, mensagens, equipe, seguranca, dados }[secaoAtual] || empresa;
      const conteudo = await f();
      limpar(area).append(conteudo);
    } catch (e) { limpar(area).append(h('div', { class: 'vazio' }, h('p', { class: 'vazio-t', text: 'Não carregou' }), h('p', { text: String(e.message || e) }))); }
  }

  async function empresa() {
    const emp = ctx.empresa, plano = PLANOS[emp.plano] || PLANOS.ESSENCIAL, so = !ctx.admin;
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
        h('div', { class: 'campo' }, h('span', { css: { 'font-weight': '600', 'font-size': '13.5px' }, text: 'Plano' }), h('p', null, plano.nome + (emp.plano !== 'SOB_MEDIDA' ? ', até ' + plano.limite + ' pessoas' : ''), emp.piloto ? h('span', { class: 'chip azul', css: { 'margin-left': '8px' }, text: 'Empresa piloto' }) : null))),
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

  async function equipe() {
    const [usuarios, convites] = await Promise.all([ctx.dados('usuarios', true), ctx.admin ? ctx.api.convites() : []]);
    const plano = PLANOS[ctx.empresa.plano] || PLANOS.ESSENCIAL;
    const ativos = usuarios.filter((u) => u.ativo).length, usados = ativos + convites.length;
    const linhas = usuarios.map((u) => {
      const eu = u.id === ctx.usuario.id;
      const papel = selecao(PAPEIS, u.papel, { disabled: !ctx.admin, 'aria-label': 'Acesso de ' + u.nome, on: { change: async (e) => { try { await ctx.api.salvarUsuario(u.id, { papel: e.target.value }); avisar('Acesso de ' + u.nome + ' atualizado'); ctx.esquecer('usuarios'); if (eu) location.reload(); } catch (er) { e.target.value = u.papel; ctx.erro(er); } } } });
      const ativo = h('input', { type: 'checkbox', role: 'switch', checked: u.ativo, disabled: !ctx.admin || eu, on: { change: async (e) => { try { await ctx.api.salvarUsuario(u.id, { ativo: e.target.checked }); avisar(e.target.checked ? u.nome + ' voltou a ter acesso' : u.nome + ' não entra mais'); ctx.esquecer('usuarios'); } catch (er) { e.target.checked = !e.target.checked; ctx.erro(er); } } } });
      return h('div', { class: 'pessoa-linha' }, h('span', { class: 'avatar', text: iniciais(u.nome) }), h('div', { class: 'n' }, h('b', { text: u.nome + (eu ? ' (você)' : '') }), h('span', { text: u.email })), papel, h('label', { class: 'interruptor', title: eu ? 'Você não pode tirar o próprio acesso' : '' }, ativo, 'Ativo'));
    });
    const blocoPessoas = h('section', { class: 'bloco' }, h('h2', { text: 'Equipe' }),
      h('p', { class: 'intro', text: 'Plano ' + plano.nome + (ctx.empresa.plano !== 'SOB_MEDIDA' ? ': até ' + plano.limite + ' pessoas. Vocês usam ' + usados + ' (convites pendentes contam).' : '.') }),
      h('div', null, linhas),
      h('div', { class: 'grade', css: { gap: '6px' } }, PAPEIS.map(([k, t]) => h('p', { class: 'ajuda' }, h('b', { text: t + ': ' }), PAPEL_AJUDA[k]))));
    if (!ctx.admin) return blocoPessoas;
    const link = CONFIG.app;
    const textoConvite = (c) => 'Olá' + (c.nome ? ', ' + c.nome : '') + '! Você foi convidado para o CS Desk da ' + ctx.empresa.nome_fantasia + '. Crie sua conta em ' + link + ' com este e-mail: ' + c.email + '. Depois de confirmar o e-mail, você entra direto na empresa.';
    const pendentes = h('section', { class: 'bloco' }, h('h2', { text: 'Convites' }),
      convites.length ? h('ul', { class: 'mini-lista' }, convites.map((c) => h('li', null, h('span', null, h('b', { text: c.email }), ' ', h('span', { class: 'ajuda', text: PAPEL_TEXTO[c.papel] })),
        h('span', { css: { display: 'flex', gap: '6px' } },
          h('button', { type: 'button', class: 'btn p', text: 'Copiar convite', on: { click: async () => { try { await navigator.clipboard.writeText(textoConvite(c)); avisar('Convite copiado. Cole no WhatsApp ou no e-mail.'); } catch { avisar('Não deu para copiar. Selecione o texto e copie à mão.', 'erro'); } } } }),
          h('a', { class: 'btn p', href: 'https://wa.me/?text=' + encodeURIComponent(textoConvite(c)), target: '_blank', rel: 'noopener', text: 'WhatsApp' }),
          h('button', { type: 'button', class: 'icone-btn', 'aria-label': 'Cancelar convite de ' + c.email, on: { click: async () => { try { await ctx.api.cancelarConvite(c.id); avisar('Convite cancelado'); desenhar(); } catch (e) { ctx.erro(e); } } } }, icone('fechar', 18)))))) : h('p', { class: 'ajuda', text: 'Nenhum convite esperando.' }));
    const nome = h('input', { type: 'text', maxlength: '120', placeholder: 'Nome da pessoa' });
    const email = h('input', { type: 'email', placeholder: 'email@da.pessoa' });
    const papel = selecao(PAPEIS, 'OPERADOR');
    const ajudaPapel = h('p', { class: 'ajuda', text: PAPEL_AJUDA.OPERADOR });
    papel.addEventListener('change', () => { ajudaPapel.textContent = PAPEL_AJUDA[papel.value]; });
    const convidar = h('button', { type: 'button', class: 'btn primario', text: 'Convidar', disabled: usados >= plano.limite, on: { click: async () => {
      const e = email.value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { email.focus(); return avisar('Confira o e-mail.', 'erro'); }
      convidar.disabled = true;
      try { await ctx.api.convidar({ email: e, nome: nome.value.trim() || null, papel: papel.value }); avisar('Convite criado. Agora mande o convite para a pessoa.'); desenhar(); }
      catch (er) { ctx.erro(er); convidar.disabled = false; }
    } } });
    const novo = h('section', { class: 'bloco' }, h('h2', { text: 'Convidar alguém' }),
      usados >= plano.limite ? h('p', { class: 'chip atencao', text: 'O plano ' + plano.nome + ' chegou ao limite de pessoas.' }) : null,
      h('div', { class: 'grade duas' }, campo('Nome', nome), campo('E-mail', email)), campo('Acesso', papel), ajudaPapel, h('div', { class: 'acoes' }, convidar));
    return h('div', null, blocoPessoas, novo, pendentes);
  }

  async function seguranca() {
    if (ctx.api.demo) return h('section', { class: 'bloco' }, h('h2', { text: 'Segurança' }),
      h('p', { class: 'intro', text: 'Na versão de verdade, cada pessoa entra com o próprio e-mail e senha, pode ligar a verificação em duas etapas com um aplicativo de códigos e sair de todos os aparelhos de uma vez. Os dados de cada empresa ficam separados no banco: uma empresa nunca vê os dados de outra.' }));
    const fatores = await ctx.api.fatores();
    const ativo = fatores.find((f) => f.status === 'verified');
    const caixa2fa = h('div', { class: 'grade' });
    const mostrar2fa = () => {
      limpar(caixa2fa);
      if (ativo) {
        caixa2fa.append(h('p', null, h('span', { class: 'chip bom' }, icone('check', 14), 'Ligada'), ' Cada entrada pede o código do aplicativo.'),
          h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn perigo', text: 'Desligar', on: { click: async () => {
            if (!(await confirmar({ titulo: 'Desligar a verificação em duas etapas?', texto: 'Sua conta volta a pedir só a senha.', ok: 'Desligar', perigo: true }))) return;
            try { await ctx.api.removerFator(ativo.id); avisar('Verificação em duas etapas desligada'); desenhar(); } catch (e) { ctx.erro(e); }
          } } })));
        return;
      }
      caixa2fa.append(h('p', { class: 'intro', text: 'Além da senha, a entrada pede um código de 6 números do aplicativo de códigos do celular (Google Authenticator, Microsoft Authenticator ou outro).' }),
        h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn primario', text: 'Ligar', on: { click: async () => {
          try {
            for (const f of fatores.filter((x) => x.status !== 'verified')) await ctx.api.removerFator(f.id).catch(() => {});
            const d = await ctx.api.cadastrarFator();
            const qr = String(d.totp.qr_code || '');
            const codigo = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '6', placeholder: '000000' });
            const confirmar2 = h('button', { type: 'button', class: 'btn primario', text: 'Confirmar', on: { click: async () => {
              confirmar2.disabled = true;
              try { await ctx.api.confirmarFator(d.id, codigo.value); avisar('Verificação em duas etapas ligada'); desenhar(); }
              catch (e) { confirmar2.disabled = false; ctx.erro(/invalid|inválido/i.test(String(e.message)) ? new Error('Código não confere. Confira a hora do celular e tente o código novo.') : e); }
            } } });
            limpar(caixa2fa).append(h('div', { class: 'qr' },
              h('img', { src: qr.startsWith('data:') ? qr : 'data:image/svg+xml;utf8,' + encodeURIComponent(qr), alt: 'Código QR para o aplicativo de códigos' }),
              h('div', { class: 'grade' }, h('p', { text: 'Abra o aplicativo de códigos, toque em adicionar e leia o QR. Sem câmera, digite esta chave:' }), h('p', { class: 'segredo', text: d.totp.secret }),
                campo('Código de 6 números', codigo), h('div', { class: 'acoes' }, confirmar2))));
            codigo.focus();
          } catch (e) { ctx.erro(e); }
        } } })));
    };
    mostrar2fa();
    const s1 = h('input', { type: 'password', autocomplete: 'new-password', minlength: '8' });
    const s2 = h('input', { type: 'password', autocomplete: 'new-password', minlength: '8' });
    const trocar = h('button', { type: 'button', class: 'btn', text: 'Trocar senha', on: { click: async () => {
      if (s1.value.length < 8) { s1.focus(); return avisar('A senha precisa de pelo menos 8 caracteres.', 'erro'); }
      if (s1.value !== s2.value) { s2.focus(); return avisar('As duas senhas não são iguais.', 'erro'); }
      trocar.disabled = true;
      try { await ctx.api.novaSenha(s1.value); s1.value = ''; s2.value = ''; avisar('Senha trocada'); } catch (e) { ctx.erro(e); } finally { trocar.disabled = false; }
    } } });
    return h('div', null,
      h('section', { class: 'bloco' }, h('h2', { text: 'Verificação em duas etapas' }), caixa2fa),
      h('section', { class: 'bloco' }, h('h2', { text: 'Senha' }), h('div', { class: 'grade duas' }, campo('Nova senha', s1, 'Pelo menos 8 caracteres.'), campo('Repita a nova senha', s2)), h('div', { class: 'acoes' }, trocar)),
      h('section', { class: 'bloco' }, h('h2', { text: 'Aparelhos' }), h('p', { class: 'intro', text: 'Perdeu o celular ou entrou num computador de outra pessoa? Saia de todos os aparelhos de uma vez.' }),
        h('div', { class: 'acoes' }, h('button', { type: 'button', class: 'btn', text: 'Sair de todos os aparelhos', on: { click: async () => { if (await confirmar({ titulo: 'Sair de todos os aparelhos?', texto: 'Você vai precisar entrar de novo em todos, inclusive neste.', ok: 'Sair de todos' })) ctx.api.sair(true); } } }))));
  }

  async function dados() {
    const exportar = h('button', { type: 'button', class: 'btn', disabled: !ctx.admin, on: { click: async () => {
      exportar.disabled = true;
      try { baixar('csdesk-dados-' + hoje() + '.json', JSON.stringify(await ctx.api.exportar(), null, 2), 'application/json'); avisar('Arquivo baixado'); }
      catch (e) { ctx.erro(e); } finally { exportar.disabled = false; }
    } } }, icone('baixar', 18), h('span', { text: 'Baixar todos os dados' }));
    return h('section', { class: 'bloco' }, h('h2', { text: 'Seus dados' }),
      h('p', { class: 'intro', text: 'Os dados cadastrados aqui são da sua empresa. Você pode baixar tudo a qualquer momento, num arquivo que abre em outros sistemas.' }),
      h('div', { class: 'acoes' }, exportar), ctx.admin ? null : SO_ADMIN.cloneNode(true),
      h('h3', { text: 'Pedidos de clientes pela LGPD', css: { 'font-size': '15px', 'margin-top': '6px' } }),
      h('p', { class: 'intro', text: 'Se um cliente pedir para apagar os dados dele, abra o contato e use Anonimizar. Nome, WhatsApp, e-mail e documento somem, inclusive do histórico, e os valores continuam nos seus números.' }),
      h('p', { class: 'intro' }, 'Para encerrar a conta da empresa e apagar tudo, escreva para ', h('a', { href: 'mailto:contato@cstech.dev.br', text: 'contato@cstech.dev.br' }), '. Leia os ', h('a', { href: CONFIG.termos, target: '_blank', rel: 'noopener', text: 'Termos de Uso do CS Desk' }), ' e a ', h('a', { href: CONFIG.privacidade, target: '_blank', rel: 'noopener', text: 'Política de Privacidade' }), '.'));
  }
  desenhar();
}
