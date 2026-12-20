import { ErroHttp } from '../services/clienteHttp.js';

const MENSAGENS_PADRAO_POR_STATUS = {
  401: 'Sua sessão expirou. Faça login novamente.',
  403: 'Você não tem permissão para realizar esta ação.',
};

export function mapearMensagemErro(erro, acao, mensagensPorStatus = {}) {
  if (!(erro instanceof ErroHttp)) {
    return `Não foi possível ${acao}. Tente novamente.`;
  }

  if (Object.hasOwn(mensagensPorStatus, erro.status)) {
    return mensagensPorStatus[erro.status];
  }

  if (Object.hasOwn(MENSAGENS_PADRAO_POR_STATUS, erro.status)) {
    return MENSAGENS_PADRAO_POR_STATUS[erro.status];
  }

  if (erro.status >= 500) {
    return 'Erro interno no servidor. Tente novamente em instantes.';
  }

  return erro.message || `Não foi possível ${acao}.`;
}