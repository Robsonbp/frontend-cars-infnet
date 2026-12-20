import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mapearMensagemErro } from '../../../shared/utils/mapearMensagemErro.js';
import { excluirCarro } from '../services/servicoCarros.js';
import { CHAVE_BASE_CARROS } from './useConsultaCarros.js';

const MENSAGENS_ERRO_EXCLUSAO = {
  404: 'Este carro já foi removido ou não foi encontrado.',
};

export function useExclusaoCarro({ aoConcluir } = {}) {
  const queryClient = useQueryClient();
  const [carroParaExcluir, setCarroParaExcluir] = useState(null);

  const mutacao = useMutation({
    mutationFn: (carro) => excluirCarro(carro.id),
    onSuccess: (dados, carroExcluido) => {
      const idTexto = String(carroExcluido.id);
      const chaveDetalhe = [...CHAVE_BASE_CARROS, 'detalhe', idTexto];

      queryClient.removeQueries({ queryKey: chaveDetalhe, exact: true });
      queryClient.invalidateQueries({
        queryKey: CHAVE_BASE_CARROS,
        predicate: (consulta) =>
          !(
            consulta.queryKey[1] === 'detalhe' &&
            consulta.queryKey[2] === idTexto
          ),
      });

      setCarroParaExcluir(null);
      aoConcluir?.(carroExcluido, dados);
    },
  });

  const erroExclusao = mutacao.error
    ? mapearMensagemErro(
        mutacao.error,
        'excluir o carro',
        MENSAGENS_ERRO_EXCLUSAO
      )
    : '';

  function solicitarExclusao(carro) {
    if (carro?.id == null || mutacao.isPending) {
      return;
    }
    mutacao.reset();
    setCarroParaExcluir(carro);
  }

  function cancelarExclusao() {
    if (mutacao.isPending) {
      return;
    }
    mutacao.reset();
    setCarroParaExcluir(null);
  }

  function confirmarExclusao() {
    if (carroParaExcluir?.id == null || mutacao.isPending) {
      return;
    }
    mutacao.mutate(carroParaExcluir);
  }

  return {
    carroParaExcluir,
    idExcluindo: mutacao.isPending ? (mutacao.variables?.id ?? null) : null,
    estaExcluindo: mutacao.isPending,
    erroExclusao,
    solicitarExclusao,
    cancelarExclusao,
    confirmarExclusao,
  };
}