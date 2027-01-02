// CS Desk: modelos por ramo (os mesmos do banco, em supabase/cs_desk.sql)
// Desenvolvido por Giovanna Pellegrini Penteado Braga

const e = (nome, tipo, sla_horas, cor) => ({ nome, tipo, sla_horas, cor });
export const MODELOS = [
  { chave: 'geral', nome: 'Padrão', descricao: 'Serve para qualquer negócio', ordem: 0, etapas: [e('Novo', 'entrada', 4, '#2249D6'), e('Em andamento', 'normal', 48, '#0D9488'), e('Aguardando retorno', 'normal', 72, '#9333EA'), e('Cobrança', 'cobranca', 72, '#DB2777'), e('Concluído', 'final', null, '#64748B')], campos: [] },
  { chave: 'padaria', nome: 'Padaria e confeitaria', descricao: 'Encomendas, kits festa e retirada', ordem: 1, etapas: [e('Pedido recebido', 'entrada', 2, '#2249D6'), e('Em produção', 'normal', 24, '#0D9488'), e('Pronto p/ retirada', 'normal', 24, '#9333EA'), e('Pago/Entregue', 'final', null, '#64748B')], campos: [{ chave: 'retirada', rotulo: 'Retirada', tipo: 'data' }, { chave: 'sabor', rotulo: 'Sabor ou detalhes', tipo: 'texto' }] },
  { chave: 'mercado', nome: 'Mercado e mercearia', descricao: 'Fiado controlado, cestas e entregas', ordem: 2, etapas: [e('Pedido', 'entrada', 2, '#2249D6'), e('Separando', 'normal', 6, '#0D9488'), e('Saiu p/ entrega', 'normal', 6, '#9333EA'), e('Acerto/Cobrança', 'cobranca', 168, '#DB2777'), e('Concluído', 'final', null, '#64748B')], campos: [{ chave: 'endereco', rotulo: 'Endereço de entrega', tipo: 'texto' }, { chave: 'pagamento', rotulo: 'Pagamento', tipo: 'opcao', opcoes: ['Fiado', 'Pix', 'Dinheiro', 'Cartão'] }] },
  { chave: 'material', nome: 'Loja e material de construção', descricao: 'Orçamentos abertos e crediário', ordem: 3, etapas: [e('Orçamento', 'entrada', 4, '#2249D6'), e('Aguardando cliente', 'normal', 72, '#0D9488'), e('Separado/Entrega', 'normal', 48, '#9333EA'), e('Parcelas', 'cobranca', 720, '#DB2777'), e('Concluído', 'final', null, '#64748B')], campos: [{ chave: 'validade', rotulo: 'Orçamento válido até', tipo: 'data' }, { chave: 'obra', rotulo: 'Obra ou endereço', tipo: 'texto' }] },
  { chave: 'servicos', nome: 'Prestadores, clínicas e serviços', descricao: 'Briefing, aprovação e mensalidade', ordem: 4, etapas: [e('Novo contato', 'entrada', 4, '#2249D6'), e('Proposta/Agenda', 'normal', 48, '#0D9488'), e('Execução', 'normal', 168, '#9333EA'), e('Faturamento', 'cobranca', 72, '#DB2777'), e('Concluído', 'final', null, '#64748B')], campos: [{ chave: 'agenda', rotulo: 'Data agendada', tipo: 'data' }, { chave: 'recorrencia', rotulo: 'Recorrência', tipo: 'opcao', opcoes: ['Avulso', 'Mensal', 'Trimestral', 'Anual'] }] },
  { chave: 'triagem', nome: 'Prefeituras e hospitais (triagem)', descricao: 'Chamados internos e conferência', ordem: 5, etapas: [e('Aberto', 'entrada', 8, '#2249D6'), e('Em análise', 'normal', 24, '#0D9488'), e('Em execução', 'normal', 72, '#9333EA'), e('Validado', 'normal', 24, '#0284C7'), e('Encerrado', 'final', null, '#64748B')], campos: [{ chave: 'setor', rotulo: 'Setor', tipo: 'texto' }, { chave: 'protocolo', rotulo: 'Protocolo', tipo: 'texto' }] },
];

export const REGUA_PADRAO = {
  'D-3': 'Olá, {nome}! Passando para lembrar que o pagamento de {valor} com a {empresa} vence em {vencimento}. Qualquer dúvida, é só responder por aqui.',
  D0: 'Olá, {nome}! Hoje vence o pagamento de {valor} com a {empresa}. Se já pagou, pode desconsiderar esta mensagem.',
  'D+1': 'Olá, {nome}! Não encontramos o pagamento de {valor} que venceu em {vencimento}. Podemos ajudar com alguma coisa?',
  'D+7': 'Olá, {nome}! O pagamento de {valor} com vencimento em {vencimento} continua em aberto. Vamos combinar a melhor forma de acertar?',
};
export const GATILHOS = [
  { chave: 'D-3', rotulo: '3 dias antes', curto: 'D-3' },
  { chave: 'D0', rotulo: 'No dia', curto: 'D0' },
  { chave: 'D+1', rotulo: '1 dia depois', curto: 'D+1' },
  { chave: 'D+7', rotulo: '7 dias depois', curto: 'D+7' },
];
// o mesmo cálculo do banco (regua_de_hoje): a etapa mais recente da régua
export function gatilhoDe(dias) {
  if (dias >= 1 && dias <= 3) return 'D-3';
  if (dias === 0) return 'D0';
  if (dias <= -1 && dias >= -6) return 'D+1';
  if (dias <= -7) return 'D+7';
  return null;
}
export const PLANOS = { ESSENCIAL: { nome: 'Essencial', limite: 2 }, OPERACAO: { nome: 'Operação', limite: 6 }, SOB_MEDIDA: { nome: 'Sob medida', limite: 1000 } };
export const PAPEIS = [['ADMIN', 'Administrador'], ['OPERADOR', 'Operador'], ['LEITURA', 'Só leitura']];
export const PAPEL_TEXTO = Object.fromEntries(PAPEIS);
export const PAPEL_AJUDA = { ADMIN: 'Vê e muda tudo, inclusive equipe, etapas e mensagens.', OPERADOR: 'Cria e atualiza cartões, contatos e cobranças. Não apaga.', LEITURA: 'Só consulta. Bom para sócios e contadores.' };
export const TIPOS_ETAPA = [['entrada', 'Entrada (o tempo de resposta conta a partir daqui)'], ['normal', 'Normal'], ['cobranca', 'Cobrança'], ['final', 'Final (cartão concluído)']];
export const CORES_ETAPA = ['#2249D6', '#0D9488', '#9333EA', '#DB2777', '#0284C7', '#64748B'];
export const FORMAS = ['Pix', 'Dinheiro', 'Cartão', 'Boleto', 'Transferência', 'Outro'];
