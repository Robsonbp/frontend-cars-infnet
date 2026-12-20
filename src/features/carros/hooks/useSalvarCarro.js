import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mapearMensagemErro } from '../../../shared/utils/mapearMensagemErro.js';
import { atualizarCarro, criarCarro } from '../services/servicoCarros.js';
import { CHAVE_BASE_CARROS } from './useConsultaCarros.js';

const MENSAGENS_ERRO_CRIACAO = {
  400: 'Os dados informados são inválidos. Revise os campos e tente novamente.',
};

const MENSAGENS_ERRO_EDICAO = {
  400: 'Os dados informados são inválidos. Revise os campos e tente novamente.',
  404: 'Este carro não foi encontrado ou já foi removido.',
};

function normalizarIdCarro(idCarro) {
  if (idCarro == null) {
    return null;
  }

  const idLimpo = String(idCarro).trim();
  return idLimpo || null;
}

function executarSalvamento({ id, dados }) {
  if (id != null) {
    return atualizarCarro(id, dados);
  }

  return criarCarro(dados);
}

export function useSalvarCarro({ idCarro = null, aoConcluir } = {}) {
  const queryClient = useQueryClient();
  const idNormalizado = normalizarIdCarro(idCarro);
  const ehEdicao = idNormalizado !== null;

  const mutacao = useMutation({
    mutationFn: executarSalvamento,
    onSuccess: (carroSalvo) => {
      const idTexto = String(carroSalvo.id);
      const chaveDetalhe = [...CHAVE_BASE_CARROS, 'detalhe', idTexto];

      queryClient.setQueryData(chaveDetalhe, carroSalvo);

      queryClient.invalidateQueries({
        queryKey: CHAVE_BASE_CARROS,
        predicate: (consulta) =>
          !(
            consulta.queryKey[1] === 'detalhe' &&
            consulta.queryKey[2] === idTexto
          ),
      });

      aoConcluir?.(carroSalvo);
    },
  });

  const erroSalvar = mutacao.error
    ? mapearMensagemErro(
        mutacao.error,
        ehEdicao ? 'atualizar o carro' : 'cadastrar o carro',
        ehEdicao ? MENSAGENS_ERRO_EDICAO : MENSAGENS_ERRO_CRIACAO
      )
    : '';

  function salvarCarro(dadosNormalizados) {
    if (!dadosNormalizados || mutacao.isPending) {
      return;
    }

    mutacao.mutate({
      id: idNormalizado,
      dados: dadosNormalizados,
    });
  }

  function limparErro() {
    mutacao.reset();
  }

  return {
    ehEdicao,
    estaSalvando: mutacao.isPending,
    erroSalvar,
    salvarCarro,
    limparErro,
  };
}