/* CS Desk: página do produto. Desenvolvido por Giovanna Pellegrini Penteado Braga */
(function () {
  'use strict';
  // No <html>: data-sistema é o endereço do sistema e data-servidor, o do servidor que recebe os pedidos de orçamento.
  // Sem data-servidor, o pedido vai pelo WhatsApp.
  var raiz = document.documentElement.dataset, SISTEMA = raiz.sistema || 'app/', SERVIDOR = raiz.servidor || '';
  var WHATS = '5512920166820';

  var d = document;
  var medir = function (nome, p) { if (typeof window.medir === 'function') window.medir(nome, p); };
  var el = function (tag, cls, texto) { var e = d.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = texto; return e; };
  var todos = function (s) { return [].slice.call(d.querySelectorAll(s)); };

  todos('[data-entrar]').forEach(function (a) { a.href = SISTEMA + '#/' + a.getAttribute('data-entrar'); a.addEventListener('click', function () { medir('usar_gratis'); }); });

  // o quadro de exemplo de cada ramo: [etapa, cor, [título, detalhe, situação, % do prazo, tempo]]
  var RAMOS = {
    padaria: { lembretes: 5, etapas: [
      ['Pedido recebido', '#2249D6', [['Kit festa 50 pessoas', 'Retirada 04/01', 'crit', 100, 'Parado há 3 h'], ['Pães para café da empresa', 'Retirada 02/01', '', 25, '30 min de 2 h']]],
      ['Em produção', '#0D9488', [['Bolo de aniversário 2 kg', 'Retirada 02/01', '', 25, '6 h de 24 h'], ['Bolo de casamento 3 andares', 'Retirada 06/01', 'aten', 83, '20 h de 24 h']]],
      ['Pronto p/ retirada', '#9333EA', [['Torta salgada de frango', 'Retirada hoje', 'crit', 100, 'Parado há 30 h']]],
      ['Pago/Entregue', '#64748B', [['Cento de coxinhas', 'Concluído há 1 dia', 'fim', 0, '']]]] },
    mercado: { lembretes: 4, etapas: [
      ['Pedido', '#2249D6', [['Cesta básica (2 un.)', 'Av. Brasil, 85', 'crit', 100, 'Parado há 3 h']]],
      ['Separando', '#0D9488', [['Compra do mês', 'Pix', 'aten', 67, '4 h de 6 h'], ['Pedido pelo WhatsApp', 'Dinheiro', '', 17, '1 h de 6 h']]],
      ['Saiu p/ entrega', '#9333EA', [['Bebidas para festa', 'Cartão', 'crit', 100, 'Parado há 7 h']]],
      ['Acerto/Cobrança', '#DB2777', [['Fiado da semana', 'Fiado', '', 60, '4 dias de 7 dias']]],
      ['Concluído', '#64748B', [['Produtos de limpeza', 'Concluído há 1 dia', 'fim', 0, '']]]] },
    material: { lembretes: 3, etapas: [
      ['Orçamento', '#2249D6', [['Reforma do banheiro', 'Válido até 09/01', 'crit', 100, 'Parado há 6 h'], ['Kit hidráulico', 'Válido até 09/01', '', 25, '1 h de 4 h']]],
      ['Aguardando cliente', '#0D9488', [['Telhado da garagem', 'Válido até 05/01', 'crit', 100, 'Parado há 3 dias']]],
      ['Separado/Entrega', '#9333EA', [['Cimento e areia para laje', 'Estrada Velha, km 2', '', 42, '20 h de 2 dias']]],
      ['Parcelas', '#DB2777', [['Portão de garagem', 'Parcela 2 de 3', 'aten', 83, '25 dias de 30 dias']]],
      ['Concluído', '#64748B', [['Ferragens da obra do Centro', 'Concluído há 2 dias', 'fim', 0, '']]]] },
    servicos: { lembretes: 3, etapas: [
      ['Novo contato', '#2249D6', [['Orçamento para 3 aparelhos', 'Visita em 06/01', 'crit', 100, 'Parado há 6 h']]],
      ['Proposta/Agenda', '#0D9488', [['Instalação de split', 'Agenda 04/01', '', 42, '20 h de 2 dias'], ['Contrato anual da loja', 'Anual', 'crit', 100, 'Parado há 3 dias']]],
      ['Execução', '#9333EA', [['Manutenção do escritório', 'Mensal', '', 30, '2 dias de 7 dias']]],
      ['Faturamento', '#DB2777', [['Limpeza de ar-condicionado', 'Trimestral', 'crit', 100, 'Parado há 3 dias']]],
      ['Concluído', '#64748B', [['Cortina de ar', 'Concluído há 2 dias', 'fim', 0, '']]]] },
    triagem: { lembretes: 0, etapas: [
      ['Aberto', '#2249D6', [['Impressora sem toner', 'Recepção, 2027-0012', 'crit', 100, 'Parado há 10 h'], ['Cadeiras quebradas', 'Sala 2, 2027-0015', '', 25, '2 h de 8 h']]],
      ['Em análise', '#0D9488', [['Troca de lâmpadas do pátio', 'Manutenção, 2027-0009', 'aten', 83, '20 h de 1 dia']]],
      ['Em execução', '#9333EA', [['Vazamento no banheiro', 'Manutenção, 2027-0005', 'crit', 100, 'Parado há 3 dias']]],
      ['Validado', '#0284C7', [['Mesas para o evento', 'Eventos, 2027-0007', 'crit', 100, 'Parado há 30 h']]],
      ['Encerrado', '#64748B', [['Internet do setor de compras', 'Encerrado ontem', 'fim', 0, '']]]] }
  };
  var quadro = d.querySelector('[data-quadro]'), regua = d.querySelector('[data-regua]'), comRamo = d.querySelector('[data-com-ramo]');
  var abas = todos('[data-ramo]');
  function mostrar(chave) {
    var r = RAMOS[chave]; if (!r || !quadro) return;
    while (quadro.firstChild) quadro.firstChild.remove();
    r.etapas.forEach(function (e, i) {
      var col = el('div', 'mini-col'), h = el('h3'), bola = el('i');
      bola.style.setProperty('--cor', e[1]); h.append(bola, e[0]); col.append(h);
      e[2].forEach(function (c, j) {
        var card = el('div', 'mini-cartao');
        card.style.animationDelay = (i * 60 + j * 40) + 'ms';
        card.append(el('b', null, c[0]), el('span', null, c[1]));
        if (c[2] !== 'fim') {
          var p = el('div', 'pav' + (c[2] ? ' ' + c[2] : '')), barra = el('i');
          barra.style.width = c[3] + '%'; p.append(barra); card.append(p, el('span', 'st' + (c[2] ? ' ' + c[2] : ''), c[4]));
        }
        col.append(card);
      });
      quadro.append(col);
    });
    quadro.scrollLeft = 0;
    quadro.setAttribute('aria-labelledby', 'aba-' + chave);
    regua.textContent = r.lembretes ? r.lembretes + ' lembretes de cobrança prontos para o WhatsApp' : 'O prazo de cada etapa mostra o chamado que está parado';
    comRamo.href = SISTEMA + '#/criar?ramo=' + chave;
    abas.forEach(function (b) { var sim = b.getAttribute('data-ramo') === chave; b.setAttribute('aria-selected', String(sim)); b.tabIndex = sim ? 0 : -1; });
  }
  abas.forEach(function (b, i) {
    b.addEventListener('click', function () { mostrar(b.getAttribute('data-ramo')); medir('ver_ramo', { ramo: b.getAttribute('data-ramo') }); });
    b.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
      e.preventDefault(); var n = abas[(i + k + abas.length) % abas.length]; n.focus(); n.click();
    });
  });
  mostrar('padaria');

  // a régua: cada momento tem a sua mensagem
  var MSGS = ['Olá, Ricardo! Passando para lembrar que o pagamento de R$ 160,00 com a Padaria Forno Bom vence em 05/01. Qualquer dúvida, é só responder por aqui.',
    'Olá, Ricardo! Hoje vence o pagamento de R$ 160,00 com a Padaria Forno Bom. Se já pagou, pode desconsiderar esta mensagem.',
    'Olá, Ricardo! Não encontramos o pagamento de R$ 160,00 que venceu em 01/01. Podemos ajudar com alguma coisa?',
    'Olá, Ricardo! O pagamento de R$ 160,00 com vencimento em 26/12 continua em aberto. Vamos combinar a melhor forma de acertar?'];
  var momentos = todos('[data-momentos] button'), bolha = d.querySelector('[data-bolha]');
  function momento(i) {
    momentos.forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    bolha.parentNode.setAttribute('aria-labelledby', 'm-' + i); bolha.parentNode.setAttribute('data-m', i); bolha.textContent = MSGS[i];
  }
  momentos.forEach(function (b, i) {
    b.addEventListener('click', function () { momento(i); });
    b.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); var n = (i + k + 4) % 4; momento(n); momentos[n].focus(); } });
  });
  if (bolha) momento(1);

  // pedido de orçamento de sistema próprio
  var form = d.getElementById('form-contato');
  if (!form) return;
  var msg = form.querySelector('[data-msg]'), botao = form.querySelector('button[type=submit]');
  var digitos = function (s) { return String(s || '').replace(/\D/g, ''); };
  function falhar(campo, texto) { msg.textContent = texto; if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); } return false; }
  form.addEventListener('input', function (e) { if (e.target.hasAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); msg.textContent = ''; });
  function ler() {
    var f = form.elements;
    var dados = { nome: f.nome.value.trim(), empresa: f.empresa.value.trim(), whatsapp: f.whatsapp.value.trim(), email: f.email.value.trim().toLowerCase(), segmento: f.segmento.value, cidade: f.cidade.value.trim(), dor: f.dor.value.trim(), consentimento: f.consentimento.checked, origem: 'desk-sistema-proprio', site: f.site.value };
    if (dados.nome.length < 2) return falhar(f.nome, 'Escreva o seu nome.');
    if (dados.empresa.length < 2) return falhar(f.empresa, 'Escreva o nome da empresa.');
    var z = digitos(dados.whatsapp);
    if (z.length < 10 || z.length > 13) return falhar(f.whatsapp, 'Confira o WhatsApp, com DDD. Exemplo: (12) 99999-0000.');
    if (dados.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(dados.email)) return falhar(f.email, 'Confira o e-mail, ou deixe em branco.');
    if (!dados.segmento) return falhar(f.segmento, 'Escolha o ramo da empresa.');
    if (!dados.consentimento) return falhar(f.consentimento, 'Para seguir, marque que aceita receber o contato da CS Tech.');
    return dados;
  }
  function linkZap(x) {
    return 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent('Olá! Quero um orçamento de sistema próprio para a minha empresa.\nNome: ' + x.nome + '\nEmpresa: ' + x.empresa + '\nRamo: ' + x.segmento + (x.cidade ? '\nCidade: ' + x.cidade : '') + (x.dor ? '\nO que o sistema precisa fazer: ' + x.dor : ''));
  }
  function pronto(x, viaZap) {
    var caixa = d.querySelector('[data-caixa-form]');
    while (caixa.firstChild) caixa.firstChild.remove();
    var ok = el('div', 'pronto'), h = el('h3', null, viaZap ? 'Falta só enviar' : 'Pedido recebido');
    h.tabIndex = -1;
    var a = el('a', 'pill zap', viaZap ? 'Enviar pelo WhatsApp' : 'Quer adiantar? Chame no WhatsApp');
    a.href = linkZap(x); a.target = '_blank'; a.rel = 'noopener';
    if (viaZap) a.addEventListener('click', function () { medir('generate_lead', { segmento: x.segmento, canal: 'whatsapp' }); });
    ok.append(h, el('p', null, viaZap ? 'Toque no botão para abrir o WhatsApp com os seus dados já escritos e envie a mensagem para a gente.' : 'Obrigado, ' + x.nome.split(' ')[0] + '. Vamos chamar você no WhatsApp para entender o que a sua empresa precisa.'), a);
    caixa.append(ok); h.focus();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var x = ler(); if (!x) return;
    if (!SERVIDOR) return pronto(x, true);
    botao.disabled = true; botao.textContent = 'Enviando';
    var corpo = { nome: x.nome, empresa: x.empresa, whatsapp: x.whatsapp, email: x.email || null, segmento: x.segmento, cidade: x.cidade || null, dor: x.dor || null, consentimento: true, origem: x.origem, site: x.site };
    fetch(SERVIDOR + 'api/leads', { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json', 'X-CS-Desk': '1' }, body: JSON.stringify(corpo) })
      .then(function (r) {
        if (r.ok) { medir('generate_lead', { segmento: x.segmento, canal: 'formulario' }); return pronto(x, false); }
        return r.json().catch(function () { return {}; }).then(function (j) {
          throw new Error(j && j.erro ? j.erro : 'Não deu para enviar agora. Tente de novo ou chame no WhatsApp (12) 92016-6820.');
        });
      })
      .catch(function (er) {
        msg.textContent = /Failed to fetch|NetworkError|Load failed/i.test(er.message) ? 'Não conseguimos enviar agora. Você pode tentar de novo ou mandar pelo WhatsApp.' : er.message;
        botao.disabled = false; botao.textContent = 'Tentar de novo';
        if (!form.querySelector('[data-plano-b]')) {
          var alt = el('button', 'pill zap toda', 'Mandar pelo WhatsApp'); alt.type = 'button'; alt.setAttribute('data-plano-b', '');
          alt.addEventListener('click', function () { var y = ler(); if (y) pronto(y, true); });
          botao.after(alt);
        }
      });
  });
})();
