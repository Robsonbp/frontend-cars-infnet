import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { buscarCarros, listarCarros } from '../services/servicoCarros.js';

export const CHAVE_BASE_CARROS = ['carros'];
export const TAMANHO_PADRAO_PAGINA = 10;

const FILTROS_VAZIOS = {
  modelo: '',
  fabricante: '',
  pais: '',
};

const DADOS_INICIAIS = {
  itens: [],
  totalItens: 0,
  totalPaginas: 0,
  modoBusca: false,
};

function normalizarFiltros(filtros = {}) {
  return {
    modelo: String(filtros.modelo ?? '').trim(),
    fabricante: String(filtros.fabricante ?? '').trim(),
    pais: String(filtros.pais ?? '').trim(),
  };
}

function possuiFiltroAtivo(filtros) {
  return Boolean(filtros.modelo || filtros.fabricante || filtros.pais);
}

function calcularTotalPaginas(totalItens, tamanho) {
  if (tamanho <= 0 || totalItens <= 0) {
    return 0;
  }
  return Math.ceil(totalItens / tamanho);
}

async function executarConsultaCarros({ modoBusca, filtros, pagina, tamanho }) {
  if (modoBusca) {
    const itens = await buscarCarros(filtros);
    return {
      itens,
      totalItens: itens.length,
      totalPaginas: itens.length > 0 ? 1 : 0,
      modoBusca: true,
    };
  }

  const resultado = await listarCarros({ pagina, tamanho });
  return {
    itens: resultado.itens,
    totalItens: resultado.totalItens,
    totalPaginas: calcularTotalPaginas(resultado.totalItens, resultado.tamanho),
    modoBusca: false,
  };
}

export function useConsultaCarros({
  tamanhoPagina = TAMANHO_PADRAO_PAGINA,
} = {}) {
  const tamanhoValido =
    Number.isInteger(tamanhoPagina) && tamanhoPagina > 0
      ? tamanhoPagina
      : TAMANHO_PADRAO_PAGINA;

  const [pagina, setPagina] = useState(0);
  const [filtrosAplicados, setFiltrosAplicados] = useState(FILTROS_VAZIOS);

  const modoBusca = possuiFiltroAtivo(filtrosAplicados);
  const tipoConsulta = modoBusca ? 'busca' : 'listagem';
  const queryKey = modoBusca
    ? [...CHAVE_BASE_CARROS, 'busca', filtrosAplicados]
    : [...CHAVE_BASE_CARROS, 'listagem', { pagina, tamanho: tamanhoValido }];

  const consulta = useQuery({
    queryKey,
    queryFn: () =>
      executarConsultaCarros({
        modoBusca,
        filtros: filtrosAplicados,
        pagina,
        tamanho: tamanhoValido,
      }),

    placeholderData: (dadosAnteriores, consultaAnterior) => {
      const mesmoModo = consultaAnterior?.queryKey?.[1] === tipoConsulta;
      return mesmoModo ? dadosAnteriores : undefined;
    },
  });

  const dados = consulta.data ?? DADOS_INICIAIS;

  function aplicarFiltros(novosFiltros) {
    setFiltrosAplicados(normalizarFiltros(novosFiltros));
    setPagina(0);
  }

  function limparFiltros() {
    setFiltrosAplicados(FILTROS_VAZIOS);
    setPagina(0);
  }

  function irParaPagina(novaPagina) {
    if (modoBusca || !Number.isInteger(novaPagina) || novaPagina < 0) {
      return;
    }

    if (dados.totalPaginas > 0 && novaPagina >= dados.totalPaginas) {
      return;
    }

    setPagina(novaPagina);
  }

  function recarregar() {
    return consulta.refetch();
  }

  return {
    carros: dados.itens,
    totalItens: dados.totalItens,
    pagina,
    tamanhoPagina: tamanhoValido,
    totalPaginas: dados.totalPaginas,
    modoBusca,
    filtrosAplicados,
    estaCarregando: consulta.isLoading,
    estaAtualizando: consulta.isFetching,
    estaTransicionando: consulta.isPlaceholderData,
    erro: consulta.error,
    aplicarFiltros,
    limparFiltros,
    irParaPagina,
    recarregar,
  };
}