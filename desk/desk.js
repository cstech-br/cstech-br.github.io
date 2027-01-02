/* CS Desk: página do produto. Desenvolvido por Giovanna Pellegrini Penteado Braga */
(function () {
  'use strict';
  // Inscrições do piloto: vão para a tabela leads_piloto do Supabase do CS Desk.
  // Preencha com o endereço do projeto (termina em .supabase.co) e a chave pública (publishable ou anon).
  // A chave pública só consegue gravar inscrições: ninguém consegue ler a lista por ela.
  var SUPABASE = { url: '', chave: '' }; // ex.: url: 'https://abcdefgh.supabase.co'
  var WHATS = '5512920166820';

  var d = document;
  var medir = function (nome, p) { if (typeof window.medir === 'function') window.medir(nome, p); };
  var el = function (tag, cls, texto) { var e = d.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = texto; return e; };

  // o quadro em miniatura, com dados fictícios de cada ramo
  var RAMOS = {
    padaria: { empresa: 'Padaria Forno Bom', regua: [1, 1, 2, 1], etapas: [
      ['Pedido recebido', '#2249D6', [['Kit festa 50 pessoas', 'Retirada 04/01', 'crit', 100, 'Parado há 3 h'], ['Pães para café da empresa', 'Retirada 02/01', '', 25, '30 min de 2 h']]],
      ['Em produção', '#0D9488', [['Bolo de aniversário 2 kg', 'Retirada 02/01', '', 25, '6 h de 24 h'], ['Bolo de casamento 3 andares', 'Retirada 06/01', 'aten', 83, '20 h de 24 h']]],
      ['Pronto p/ retirada', '#9333EA', [['Torta salgada de frango', 'Retirada hoje', 'crit', 100, 'Parado há 30 h']]],
      ['Pago/Entregue', '#64748B', [['Cento de coxinhas', 'Concluído há 1 dia', 'fim', 0, '']]]] },
    mercado: { empresa: 'Mercearia Ponto Certo', regua: [2, 1, 1, 0], etapas: [
      ['Pedido', '#2249D6', [['Cesta básica (2 un.)', 'Av. Brasil, 85', 'crit', 100, 'Parado há 3 h']]],
      ['Separando', '#0D9488', [['Compra do mês', 'Pix', 'aten', 67, '4 h de 6 h'], ['Pedido pelo WhatsApp', 'Dinheiro', '', 17, '1 h de 6 h']]],
      ['Saiu p/ entrega', '#9333EA', [['Bebidas para festa', 'Cartão', 'crit', 100, 'Parado há 7 h']]],
      ['Acerto/Cobrança', '#DB2777', [['Fiado da semana', 'Fiado', '', 60, '4 dias de 7 dias']]],
      ['Concluído', '#64748B', [['Produtos de limpeza', 'Concluído há 1 dia', 'fim', 0, '']]]] },
    material: { empresa: 'Casa Forte Materiais', regua: [1, 0, 1, 1], etapas: [
      ['Orçamento', '#2249D6', [['Reforma do banheiro', 'Válido até 09/01', 'crit', 100, 'Parado há 6 h'], ['Kit hidráulico', 'Válido até 09/01', '', 25, '1 h de 4 h']]],
      ['Aguardando cliente', '#0D9488', [['Telhado da garagem', 'Válido até 05/01', 'crit', 100, 'Parado há 3 dias']]],
      ['Separado/Entrega', '#9333EA', [['Cimento e areia para laje', 'Estrada Velha, km 2', '', 42, '20 h de 2 dias']]],
      ['Parcelas', '#DB2777', [['Portão de garagem', 'Parcela 2 de 3', 'aten', 83, '25 dias de 30 dias']]],
      ['Concluído', '#64748B', [['Ferragens da obra do Centro', 'Concluído há 2 dias', 'fim', 0, '']]]] },
    servicos: { empresa: 'Clima Certo Refrigeração', regua: [1, 1, 0, 1], etapas: [
      ['Novo contato', '#2249D6', [['Orçamento para 3 aparelhos', 'Visita em 06/01', 'crit', 100, 'Parado há 6 h']]],
      ['Proposta/Agenda', '#0D9488', [['Instalação de split', 'Agenda 04/01', '', 42, '20 h de 2 dias'], ['Contrato anual da loja', 'Anual', 'crit', 100, 'Parado há 3 dias']]],
      ['Execução', '#9333EA', [['Manutenção do escritório', 'Mensal', '', 30, '2 dias de 7 dias']]],
      ['Faturamento', '#DB2777', [['Limpeza de ar-condicionado', 'Trimestral', 'crit', 100, 'Parado há 3 dias']]],
      ['Concluído', '#64748B', [['Cortina de ar', 'Concluído há 2 dias', 'fim', 0, '']]]] },
    triagem: { empresa: 'Prefeitura de Vale Verde', regua: null, etapas: [
      ['Aberto', '#2249D6', [['Impressora sem toner', 'Recepção, 2027-0012', 'crit', 100, 'Parado há 10 h'], ['Cadeiras quebradas', 'Sala 2, 2027-0015', '', 25, '2 h de 8 h']]],
      ['Em análise', '#0D9488', [['Troca de lâmpadas do pátio', 'Manutenção, 2027-0009', 'aten', 83, '20 h de 1 dia']]],
      ['Em execução', '#9333EA', [['Vazamento no banheiro', 'Manutenção, 2027-0005', 'crit', 100, 'Parado há 3 dias']]],
      ['Validado', '#0284C7', [['Mesas para o evento', 'Eventos, 2027-0007', 'crit', 100, 'Parado há 30 h']]],
      ['Encerrado', '#64748B', [['Internet do setor de compras', 'Encerrado ontem', 'fim', 0, '']]]] }
  };
  var quadro = d.querySelector('[data-quadro]'), regua = d.querySelector('[data-regua]'), nomeEmp = d.querySelector('[data-empresa]');
  var abas = [].slice.call(d.querySelectorAll('[data-ramo]'));
  function mostrar(chave) {
    var r = RAMOS[chave]; if (!r || !quadro) return;
    nomeEmp.textContent = r.empresa;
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
    while (regua.firstChild) regua.firstChild.remove();
    if (r.regua) {
      var total = r.regua.reduce(function (a, b) { return a + b; }, 0), marcas = el('span', 'marcas');
      ['3 dias antes', 'No dia', '1 dia depois', '7 dias depois'].forEach(function (g, i) { marcas.append(el('span', r.regua[i] ? '' : 'zero', g + ': ' + r.regua[i])); });
      regua.append(el('b', null, 'Régua de hoje'), el('span', null, total + ' lembretes prontos para o WhatsApp'), marcas);
    } else regua.append(el('b', null, 'Triagem'), el('span', null, 'O prazo de cada etapa mostra o chamado que está parado.'));
    abas.forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-ramo') === chave)); b.tabIndex = b.getAttribute('data-ramo') === chave ? 0 : -1; });
  }
  abas.forEach(function (b, i) {
    b.addEventListener('click', function () { mostrar(b.getAttribute('data-ramo')); medir('ver_ramo', { ramo: b.getAttribute('data-ramo') }); });
    b.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
      e.preventDefault(); var n = abas[(i + k + abas.length) % abas.length]; n.focus(); n.click();
    });
  });
  mostrar('padaria');
  [].forEach.call(d.querySelectorAll('[data-demo]'), function (a) { a.addEventListener('click', function () { medir('abrir_demo'); }); });

  // formulário do piloto
  var form = d.getElementById('form-piloto');
  if (!form) return;
  var msg = form.querySelector('[data-msg]'), botao = form.querySelector('button[type=submit]');
  var digitos = function (s) { return String(s || '').replace(/\D/g, ''); };
  function falhar(campo, texto) { msg.textContent = texto; if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); } return false; }
  form.addEventListener('input', function (e) { if (e.target.hasAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); msg.textContent = ''; });
  function ler() {
    var f = form.elements;
    var dados = { nome: f.nome.value.trim(), empresa: f.empresa.value.trim(), whatsapp: f.whatsapp.value.trim(), email: f.email.value.trim().toLowerCase(), segmento: f.segmento.value, cidade: f.cidade.value.trim(), dor: f.dor.value.trim(), consentimento: f.consentimento.checked, origem: 'site-desk', site: f.site.value };
    if (dados.nome.length < 2) return falhar(f.nome, 'Escreva o seu nome.');
    if (dados.empresa.length < 2) return falhar(f.empresa, 'Escreva o nome da empresa.');
    var z = digitos(dados.whatsapp);
    if (z.length < 10 || z.length > 13) return falhar(f.whatsapp, 'Confira o WhatsApp, com DDD. Exemplo: (12) 99999-0000.');
    if (dados.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(dados.email)) return falhar(f.email, 'Confira o e-mail, ou deixe em branco.');
    if (!dados.segmento) return falhar(f.segmento, 'Escolha o ramo da empresa.');
    if (!dados.consentimento) return falhar(f.consentimento, 'Para seguir, marque que aceita ser contatado sobre o piloto.');
    return dados;
  }
  function textoZap(x) {
    return 'Olá! Quero participar do piloto do CS Desk.\nNome: ' + x.nome + '\nEmpresa: ' + x.empresa + '\nRamo: ' + x.segmento + (x.cidade ? '\nCidade: ' + x.cidade : '') + (x.dor ? '\nO que mais toma tempo: ' + x.dor : '');
  }
  function pronto(x, viaZap) {
    var caixa = d.querySelector('[data-caixa-form]');
    while (caixa.firstChild) caixa.firstChild.remove();
    var ok = el('div', 'pronto'), svg = d.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '2'); svg.setAttribute('aria-hidden', 'true');
    var c = d.createElementNS('http://www.w3.org/2000/svg', 'path'); c.setAttribute('d', 'M12 21a9 9 0 100-18 9 9 0 000 18zM8 12l3 3 5-6'); c.setAttribute('stroke-linecap', 'round'); c.setAttribute('stroke-linejoin', 'round'); svg.append(c);
    var h = el('h3', null, viaZap ? 'Falta só enviar' : 'Inscrição recebida');
    h.tabIndex = -1;
    var p = el('p', null, viaZap ? 'Abrimos o WhatsApp com os seus dados. É só tocar em enviar para a gente receber.' : 'Obrigado, ' + x.nome.split(' ')[0] + '. Vamos chamar você no WhatsApp para combinar a implantação.');
    var a = el('a', 'pill zap', viaZap ? 'Abrir o WhatsApp de novo' : 'Quer adiantar? Chame no WhatsApp');
    a.href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(textoZap(x)); a.target = '_blank'; a.rel = 'noopener';
    ok.append(svg, h, p, a); caixa.append(ok); h.focus();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var x = ler(); if (!x) return;
    if (!SUPABASE.url || !SUPABASE.chave) {
      window.open('https://wa.me/' + WHATS + '?text=' + encodeURIComponent(textoZap(x)), '_blank', 'noopener');
      medir('generate_lead', { segmento: x.segmento, canal: 'whatsapp' });
      return pronto(x, true);
    }
    botao.disabled = true; botao.textContent = 'Enviando';
    var corpo = { nome: x.nome, empresa: x.empresa, whatsapp: x.whatsapp, email: x.email || null, segmento: x.segmento, cidade: x.cidade || null, dor: x.dor || null, consentimento: true, origem: x.origem, site: x.site };
    var cab = { apikey: SUPABASE.chave, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
    if (!/^sb_/.test(SUPABASE.chave)) cab.Authorization = 'Bearer ' + SUPABASE.chave; // chave antiga (anon) também vai aqui; a nova (sb_publishable_) vai só no apikey
    fetch(SUPABASE.url.replace(/\/$/, '') + '/rest/v1/leads_piloto', { method: 'POST', headers: cab, body: JSON.stringify(corpo) })
      .then(function (r) {
        if (r.ok) { medir('generate_lead', { segmento: x.segmento, canal: 'formulario' }); return pronto(x, false); }
        return r.json().catch(function () { return {}; }).then(function (j) {
          var m = j && j.message && /[áéíóúãõç]/i.test(j.message) ? j.message : 'Não deu para enviar agora. Tente de novo ou chame no WhatsApp (12) 92016-6820.';
          throw new Error(m);
        });
      })
      .catch(function (er) {
        var semRede = /Failed to fetch|NetworkError|Load failed/i.test(er.message);
        msg.textContent = semRede ? 'Não conseguimos enviar agora. Você pode tentar de novo ou mandar pelo WhatsApp.' : er.message;
        botao.disabled = false; botao.textContent = 'Tentar de novo';
        if (!form.querySelector('[data-plano-b]')) {
          var alt = el('button', 'pill zap', 'Mandar pelo WhatsApp'); alt.type = 'button'; alt.setAttribute('data-plano-b', '');
          alt.addEventListener('click', function () { window.open('https://wa.me/' + WHATS + '?text=' + encodeURIComponent(textoZap(x)), '_blank', 'noopener'); medir('generate_lead', { segmento: x.segmento, canal: 'whatsapp' }); pronto(x, true); });
          botao.after(alt);
        }
      });
  });
})();
