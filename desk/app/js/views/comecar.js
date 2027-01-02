// CS Desk: criar a empresa e começar a usar, no modo navegador
// Desenvolvido por Giovanna Pellegrini Penteado Braga
import { CONFIG } from '../config.js';
import { h, limpar, logo, campo, erroAmigavel } from '../util.js';
import { MODELOS } from '../modelos.js';

export function render(raiz, { api, ramo: ramoPronto, aoAbrir }) {
  document.title = 'Comece grátis | CS Desk';
  const ramos = [...MODELOS.filter((m) => m.chave !== 'geral'), MODELOS.find((m) => m.chave === 'geral')];
  const nome = h('input', { type: 'text', id: 'seu-nome', maxlength: '120', autocomplete: 'name' });
  const empresa = h('input', { type: 'text', id: 'nome-empresa', maxlength: '120', autocomplete: 'organization' });
  const erro = h('p', { class: 'erro-form', role: 'alert' });
  const ramo = h('select', { id: 'ramo', value: ramos.some((m) => m.chave === ramoPronto) ? ramoPronto : '' }, h('option', { value: '', text: 'Escolha' }), ramos.map((m) => h('option', { value: m.chave, text: m.chave === 'geral' ? 'Outro ramo' : m.nome })));
  const arquivo = h('input', { type: 'file', accept: '.json,application/json', class: 'so-leitor', id: 'arq-copia', on: { change: async () => {
    const a = arquivo.files?.[0]; if (!a) return;
    try { api.restaurar(await a.text()); entrar(); } catch (e) { erro.textContent = erroAmigavel(e); }
  } } });
  const entrar = () => { navigator.storage?.persist?.().catch(() => {}); history.replaceState(null, '', '#/painel'); aoAbrir(); };
  const falta = (texto, alvo) => { erro.textContent = texto; alvo.setAttribute('aria-invalid', 'true'); alvo.focus(); };
  const abrir = (ev) => {
    ev.preventDefault();
    for (const c of [nome, empresa, ramo]) c.removeAttribute('aria-invalid');
    if (!nome.value.trim()) return falta('Escreva o seu nome.', nome);
    if (empresa.value.trim().length < 2) return falta('Escreva o nome da empresa.', empresa);
    if (!ramo.value) return falta('Escolha o ramo da empresa.', ramo);
    try { api.criarEmpresa({ nome: empresa.value.trim(), seuNome: nome.value.trim(), ramo: ramo.value }); } catch (e) { erro.textContent = erroAmigavel(e); return; }
    entrar();
  };
  limpar(raiz).append(h('div', { class: 'entrada' },
    h('aside', { class: 'entrada-lado' },
      h('a', { class: 'marca', href: CONFIG.site, 'aria-label': 'CS Desk, página inicial' }, logo(32), h('b', { text: 'CS Desk' })),
      h('p', { class: 'entrada-frase', text: 'Pedido, prazo e cobrança no mesmo lugar.' }),
      h('p', { class: 'pe', text: 'Um sistema gratuito da CS Tech.' })),
    h('main', { class: 'entrada-form' }, h('div', { class: 'caixa-form' },
      h('h1', { text: 'Comece a usar o CS Desk' }),
      h('p', { class: 'sub', text: 'É grátis e não pede senha. O sistema abre com as etapas do seu ramo.' }),
      h('form', { novalidate: true, on: { submit: abrir } },
        h('div', { class: 'grade duas' }, campo('Seu nome', nome), campo('Nome da empresa', empresa)),
        campo('Ramo', ramo),
        h('p', { class: 'aviso-previa', text: 'Os dados ficam só neste navegador. A CS Tech não recebe nada, e em outro aparelho você começa do zero. Evite computador compartilhado.' }),
        erro,
        h('button', { type: 'submit', class: 'btn primario largo', text: 'Abrir meu CS Desk' }),
        h('p', { class: 'ajuda' }, 'Ao continuar, você aceita os ', h('a', { href: CONFIG.termos, target: '_blank', rel: 'noopener', text: 'Termos do CS Desk' }), '.')),
      h('p', { class: 'troca' }, 'Já usou em outro navegador? ', h('label', { class: 'link', for: 'arq-copia' }, 'Usar uma cópia'), arquivo)))));
}
