// CS Desk: peças comuns da interface
// Desenvolvido por Giovanna Pellegrini Penteado Braga

export const TZ = 'America/Sao_Paulo';
const NS = 'http://www.w3.org/2000/svg';
const PROPS = new Set(['value', 'checked', 'disabled', 'selected', 'hidden', 'required', 'readOnly', 'multiple', 'indeterminate']);

// cria elementos sem innerHTML: todo texto entra como texto, nunca como código
export function h(tag, attrs, ...filhos) {
  const el = document.createElement(tag);
  let valor;
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
      else if (k === 'css') for (const [p, val] of Object.entries(v)) el.style.setProperty(p, val);
      else if (k === 'value') valor = v;
      else if (PROPS.has(k)) el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  anexar(el, filhos);
  if (valor !== undefined) el.value = valor;
  return el;
}
function anexar(el, filhos) {
  for (const f of filhos) {
    if (f == null || f === false) continue;
    if (Array.isArray(f)) anexar(el, f);
    else el.append(f instanceof Node ? f : String(f));
  }
}
export const limpar = (el) => { while (el.firstChild) el.firstChild.remove(); return el; };

// ícones de traço, desenhados aqui mesmo
const ICONES = {
  painel: ['M4 4h7v8H4z', 'M13 4h7v5h-7z', 'M13 11h7v9h-7z', 'M4 14h7v6H4z'],
  quadro: ['M4 5h4v14H4z', 'M10 5h4v9h-4z', 'M16 5h4v11h-4z'],
  cobranca: ['M6 3h12v18l-3-2-3 2-3-2-3 2z', 'M9 8h6', 'M9 12h6', 'M9 16h3'],
  contatos: ['M9 11a4 4 0 100-8 4 4 0 000 8z', 'M2 21a7 7 0 0114 0', 'M16 3.5a4 4 0 010 7.5', 'M18 14a6 6 0 014 7'],
  ajustes: ['M4 7h10', 'M18 7h2', 'M4 17h4', 'M12 17h8', 'M16 5v4', 'M10 15v4'],
  mais: ['M5 12h.01', 'M12 12h.01', 'M19 12h.01'],
  novo: ['M12 5v14', 'M5 12h14'],
  busca: ['M11 18a7 7 0 100-14 7 7 0 000 14z', 'M20 20l-4-4'],
  fechar: ['M6 6l12 12', 'M18 6L6 18'],
  conversa: ['M4 5h16v11H9l-5 4z', 'M8 10h8'],
  check: ['M5 12l5 5L20 7'],
  relogio: ['M12 21a9 9 0 100-18 9 9 0 000 18z', 'M12 7v5l3 2'],
  alerta: ['M12 3l10 18H2z', 'M12 10v4', 'M12 17.5h.01'],
  esquerda: ['M15 5l-7 7 7 7'],
  direita: ['M9 5l7 7-7 7'],
  acima: ['M6 15l6-6 6 6'],
  abaixo: ['M6 9l6 6 6-6'],
  lixo: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  editar: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
  baixar: ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'],
  subir: ['M12 20V9', 'M7 14l5-5 5 5', 'M5 4h14'],
  sair: ['M15 4h4v16h-4', 'M10 8l-4 4 4 4', 'M6 12h10'],
  escudo: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M9 12l2 2 4-4'],
  pessoa: ['M12 12a4 4 0 100-8 4 4 0 000 8z', 'M5 21a7 7 0 0114 0'],
  calendario: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5'],
  historico: ['M3 12a9 9 0 103-6.7', 'M3 4v5h5', 'M12 8v4l3 2'],
  copiar: ['M9 9h11v11H9z', 'M5 15H4V4h11v1'],
  moeda: ['M12 21a9 9 0 100-18 9 9 0 000 18z', 'M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5', 'M12 6.5v11'],
  filtro: ['M4 5h16l-6 8v6l-4-2v-4z'],
  link: ['M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1', 'M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1'],
  olho: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 15a3 3 0 100-6 3 3 0 000 6z'],
  arrastar: ['M9 6h.01', 'M15 6h.01', 'M9 12h.01', 'M15 12h.01', 'M9 18h.01', 'M15 18h.01'],
  loja: ['M4 9l2-5h12l2 5', 'M4 9h16v11H4z', 'M9 20v-6h6v6'],
  planilha: ['M5 3h10l4 4v14H5z', 'M15 3v4h4', 'M8 12h8', 'M8 16h8', 'M12 10v8'],
};
export function icone(nome, tam = 20) {
  const svg = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: tam, height: tam, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'ic' })) svg.setAttribute(k, v);
  for (const d of ICONES[nome] || []) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.append(p); }
  return svg;
}
export function logo(tam = 28) {
  const svg = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '3 0 95 95', width: tam, height: tam, 'aria-hidden': 'true', class: 'logo' })) svg.setAttribute(k, v);
  const p = document.createElementNS(NS, 'path');
  for (const [k, v] of Object.entries({ d: 'M38 12L24 12L12 24L12 76L24 88L76 88L88 76L88 62L76 50L67 50L55 38L55 24L67 12L88 12', fill: 'none', stroke: 'currentColor', 'stroke-width': 10 })) p.setAttribute(k, v);
  svg.append(p);
  for (const cx of [38, 88]) {
    for (const [r, cor] of [[7.5, '#2D8CFF'], [3.2, 'var(--logo-furo, #0A1A33)']]) {
      const c = document.createElementNS(NS, 'circle');
      for (const [k, v] of Object.entries({ cx, cy: 12, r, fill: cor })) c.setAttribute(k, v);
      svg.append(c);
    }
  }
  return svg;
}

// números e datas (sempre no horário de Brasília)
const fmtMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtMoedaInteira = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const brl = (v) => fmtMoeda.format(Number(v || 0));
export const brlCurto = (v) => (Math.abs(Number(v || 0)) >= 1000 ? fmtMoedaInteira : fmtMoeda).format(Number(v || 0));
export const num = (v) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(v);
export const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
export const diasEntre = (a, b) => Math.round((Date.parse(b.slice(0, 10) + 'T00:00:00Z') - Date.parse(a.slice(0, 10) + 'T00:00:00Z')) / 864e5);
export const somaDias = (d, n) => new Date(Date.parse(d.slice(0, 10) + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export function somaMeses(d, n) {
  const [y, m, dia] = d.slice(0, 10).split('-').map(Number);
  const alvo = new Date(Date.UTC(y, m - 1 + n, 1));
  const ultimo = new Date(Date.UTC(alvo.getUTCFullYear(), alvo.getUTCMonth() + 1, 0)).getUTCDate();
  alvo.setUTCDate(Math.min(dia, ultimo));
  return alvo.toISOString().slice(0, 10);
}
const fmtDia = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
const fmtDiaAno = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
export function dataCurta(d) {
  if (!d) return '';
  const dt = new Date(d.slice(0, 10) + 'T12:00:00Z');
  return (d.slice(0, 4) === hoje().slice(0, 4) ? fmtDia : fmtDiaAno).format(dt);
}
export const dataHora = (iso) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(new Date(iso));
export const dataPorExtenso = () => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }).format(new Date());
export function horasDesde(iso) { return (Date.now() - Date.parse(iso)) / 36e5; }
export function duracao(horas) {
  if (horas < 1) return Math.max(1, Math.round(horas * 60)) + ' min';
  if (horas < 48) return Math.round(horas) + ' h';
  const d = Math.round(horas / 24);
  return d + (d === 1 ? ' dia' : ' dias');
}
export function haQuanto(iso) {
  const horas = horasDesde(iso);
  if (horas < 1 / 60) return 'agora';
  return 'há ' + duracao(horas);
}
export function prazoTexto(dias) {
  if (dias === 0) return 'vence hoje';
  if (dias === 1) return 'vence amanhã';
  if (dias > 1) return 'vence em ' + dias + ' dias';
  if (dias === -1) return 'venceu ontem';
  return 'atrasada há ' + -dias + ' dias';
}
export function saudacao() {
  const hora = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: TZ }).format(new Date()));
  return hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
}
export const normalizar = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const iniciais = (nome) => String(nome || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';
export function lerValor(txt) {
  const s = String(txt || '').replace(/[^\d,.-]/g, '');
  if (!s) return null;
  const n = s.includes(',') ? Number(s.replace(/\./g, '').replace(',', '.')) : Number(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}
export const valorParaCampo = (v) => (v == null || v === '' ? '' : Number(v).toFixed(2).replace('.', ','));

// telefone e WhatsApp
export const soDigitos = (s) => String(s || '').replace(/\D/g, '');
export function formatarTel(s) {
  const d = soDigitos(s);
  if (d.length === 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  if (d.length === 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
  return s || '';
}
export function linkWhats(tel, texto) {
  let d = soDigitos(tel);
  if (d.length === 10 || d.length === 11) d = '55' + d;
  if (d.length < 12 || d.length > 13) return null;
  return 'https://wa.me/' + d + '?text=' + encodeURIComponent(texto || '');
}
export function preencher(texto, dados) {
  return String(texto || '').replace(/\{(nome|valor|vencimento|empresa)\}/g, (m, k) => dados[k] ?? m);
}
export const primeiroNome = (nome) => String(nome || '').trim().split(/\s+/)[0] || '';

// avisos rápidos
export function avisar(texto, tipo = 'ok', acao) {
  const caixa = document.getElementById('avisos');
  if (!caixa) return;
  const el = h('div', { class: 'aviso ' + tipo, role: tipo === 'erro' ? 'alert' : 'status' },
    icone(tipo === 'erro' ? 'alerta' : 'check', 18), h('span', { text: texto }),
    acao && h('button', { type: 'button', class: 'aviso-acao', text: acao.texto, on: { click: () => { acao.fn(); sai(); } } }));
  const sai = () => { el.classList.add('sai'); setTimeout(() => el.remove(), 250); };
  caixa.append(el);
  setTimeout(sai, acao ? 7000 : 4200);
}
// erro com texto nosso, para mostrar como está
export function aviso(texto) { const e = new Error(texto); e.nosso = true; return e; }
export function erroAmigavel(e) {
  if (e && e.nosso) return e.message;
  const m = String(e?.message || e || '');
  if (/failed to fetch|networkerror|load failed/i.test(m)) return 'Sem conexão. Confira a internet e tente de novo.';
  if (/row-level security|permission denied|42501/i.test(m)) return 'Seu acesso não permite essa ação. Fale com o administrador da empresa.';
  if (e?.code === 'P0001' || e?.code === '42501') return m; // mensagens escritas no banco (supabase/cs_desk.sql)
  if (/foreign key|23503/i.test(m)) return 'Esse registro está ligado a outros. Mova ou apague os itens ligados primeiro.';
  if (/duplicate key|23505/i.test(m)) return 'Já existe um registro igual.';
  if (/JWT expired|invalid jwt|refresh token/i.test(m)) return 'Sua sessão expirou. Entre de novo.';
  if (/coerce the result|0 rows|PGRST116/i.test(m)) return 'Não deu para salvar. O registro pode ter sido apagado, ou seu acesso não permite a mudança.';
  if (/[áéíóúãõçê]/i.test(m)) return m;
  return 'Não deu certo. Tente de novo em instantes.';
}

// painel lateral (no celular, sobe de baixo)
let abertos = [];
export function abrirFolha({ titulo, subtitulo, corpo, rodape, largura = 'media', aoFechar }) {
  const anterior = document.activeElement;
  const fechar = () => {
    if (!veu.isConnected) return;
    veu.classList.add('sai');
    abertos = abertos.filter((x) => x !== fechar);
    setTimeout(() => veu.remove(), 200);
    document.removeEventListener('keydown', tecla, true);
    if (!abertos.length) document.body.classList.remove('travado');
    aoFechar?.();
    if (anterior && anterior.isConnected) anterior.focus({ preventScroll: true });
  };
  const tecla = (e) => {
    if (abertos[abertos.length - 1] !== fechar) return;
    if (e.key === 'Escape') { e.preventDefault(); fechar(); }
    if (e.key === 'Tab') prenderFoco(e, folha);
  };
  const idT = 'f' + Math.random().toString(36).slice(2, 8);
  const folha = h('section', { class: 'folha ' + largura, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': idT, tabindex: '-1' },
    h('header', { class: 'folha-topo' },
      h('div', null, h('h2', { id: idT, text: titulo }), subtitulo && h('p', { class: 'folha-sub', text: subtitulo })),
      h('button', { type: 'button', class: 'icone-btn', 'aria-label': 'Fechar', on: { click: () => fechar() } }, icone('fechar'))),
    h('div', { class: 'folha-corpo' }, corpo),
    rodape && h('footer', { class: 'folha-rodape' }, rodape));
  const veu = h('div', { class: 'veu', on: { mousedown: (e) => { if (e.target === veu) fechar(); } } }, folha);
  document.body.append(veu);
  document.body.classList.add('travado');
  abertos.push(fechar);
  document.addEventListener('keydown', tecla, true);
  requestAnimationFrame(() => {
    const alvo = folha.querySelector('[autofocus]:not(:disabled)');
    if (alvo) alvo.focus({ preventScroll: true }); else folha.focus({ preventScroll: true });
  });
  return { fechar, folha };
}
function prenderFoco(e, caixa) {
  const itens = [...caixa.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.offsetParent !== null);
  if (!itens.length) return;
  const primeiro = itens[0], ultimo = itens[itens.length - 1];
  if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
  else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
}
export const fecharTudo = () => { for (const f of [...abertos].reverse()) f(); };

export function confirmar({ titulo, texto, ok = 'Confirmar', perigo = false }) {
  return new Promise((resolve) => {
    let resposta = false;
    const sim = h('button', { type: 'button', class: 'btn ' + (perigo ? 'perigo' : 'primario'), text: ok, on: { click: () => { resposta = true; f.fechar(); } } });
    const f = abrirFolha({
      titulo, largura: 'pequena', corpo: h('p', { class: 'texto-folha', text: texto }),
      rodape: [h('button', { type: 'button', class: 'btn', text: 'Voltar', on: { click: () => f.fechar() } }), sim],
      aoFechar: () => resolve(resposta),
    });
    setTimeout(() => sim.focus(), 30);
  });
}

// campos de formulário com rótulo
export function campo(rotulo, controle, ajuda) {
  const id = controle.id || (controle.id = 'c' + Math.random().toString(36).slice(2, 9));
  let idAjuda;
  if (ajuda) { idAjuda = id + '-a'; controle.setAttribute('aria-describedby', idAjuda); }
  return h('div', { class: 'campo' }, h('label', { for: id, text: rotulo }), controle, ajuda && h('p', { class: 'ajuda', id: idAjuda, text: ajuda }));
}
export function selecao(opcoes, valor, attrs = {}) {
  return h('select', { ...attrs, value: valor ?? '' }, opcoes.map(([v, t]) => h('option', { value: v, text: t })));
}
export function botao(texto, attrs = {}, ic) {
  return h('button', { type: 'button', class: 'btn', ...attrs }, ic && icone(ic, 18), texto && h('span', { text: texto }));
}
export function vazio(titulo, texto, acao) {
  return h('div', { class: 'vazio' }, h('p', { class: 'vazio-t', text: titulo }), texto && h('p', { text: texto }), acao);
}
export const carregando = () => h('div', { class: 'carregando', role: 'status' }, h('span', { class: 'giro', 'aria-hidden': 'true' }), h('span', { text: 'Carregando' }));

// planilhas (CSV)
export function lerCSV(texto) {
  texto = String(texto || '').replace(/^\uFEFF/, '');
  const primeira = texto.split(/\r?\n/, 1)[0] || '';
  const conta = (c) => primeira.split(c).length - 1;
  const sep = [';', ',', '\t'].sort((a, b) => conta(b) - conta(a))[0];
  const linhas = []; let linha = [], atual = '', aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"') { if (texto[i + 1] === '"') { atual += '"'; i++; } else aspas = false; }
      else atual += c;
    } else if (c === '"' && atual === '') aspas = true;
    else if (c === sep) { linha.push(atual); atual = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      linha.push(atual); atual = '';
      if (linha.some((x) => x.trim() !== '')) linhas.push(linha);
      linha = [];
    } else atual += c;
  }
  linha.push(atual);
  if (linha.some((x) => x.trim() !== '')) linhas.push(linha);
  return linhas;
}
export function gerarCSV(linhas) {
  const cel = (v) => { const s = v == null ? '' : String(v); return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return '\uFEFF' + linhas.map((l) => l.map(cel).join(';')).join('\r\n');
}
export function baixar(nome, conteudo, tipo = 'text/plain') {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo + ';charset=utf-8' }));
  const a = h('a', { href: url, download: nome, hidden: true });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
export const novoId = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15); return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
