import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Botao } from '../../../shared/components/Botao.jsx';
import estilos from './PaginacaoCarros.module.css';

function calcularFaixaExibida(paginaSegura, tamanhoPagina, totalItens) {
  if (totalItens <= 0 || tamanhoPagina <= 0) {
    return { inicio: 0, fim: 0 };
  }

  const inicio = paginaSegura * tamanhoPagina + 1;
  const fim = Math.min((paginaSegura + 1) * tamanhoPagina, totalItens);
  return { inicio, fim };
}

function formatarRotuloTotal(totalItens) {
  return totalItens === 1 ? '1 carro' : `${totalItens} carros`;
}

export function PaginacaoCarros({
  pagina = 0,
  tamanhoPagina = 10,
  totalItens = 0,
  totalPaginas = 0,
  estaAtualizando = false,
  aoMudarPagina,
}) {
  if (totalItens <= 0 || totalPaginas <= 0) {
    return null;
  }

  // Garante faixa válida mesmo se o total encolher logo após uma exclusão
  const paginaSegura = Math.min(Math.max(pagina, 0), totalPaginas - 1);
  const { inicio, fim } = calcularFaixaExibida(
    paginaSegura,
    tamanhoPagina,
    totalItens
  );

  const ehPrimeiraPagina = paginaSegura === 0;
  const ehUltimaPagina = paginaSegura >= totalPaginas - 1;
  const exibirNavegacao = totalPaginas > 1;

  function irParaAnterior() {
    if (ehPrimeiraPagina || estaAtualizando) {
      return;
    }
    aoMudarPagina?.(paginaSegura - 1);
  }

  function irParaProxima() {
    if (ehUltimaPagina || estaAtualizando) {
      return;
    }
    aoMudarPagina?.(paginaSegura + 1);
  }

  return (
    <nav className={estilos.paginacao} aria-label="Paginação de carros">
      <p className={estilos.resumo} aria-live="polite">
        Exibindo{' '}
        <strong className={estilos.destaque}>
          {inicio}–{fim}
        </strong>{' '}
        de{' '}
        <strong className={estilos.destaque}>
          {formatarRotuloTotal(totalItens)}
        </strong>
      </p>

      {exibirNavegacao && (
        <div className={estilos.controles}>
          <Botao
            variante="secundario"
            onClick={irParaAnterior}
            disabled={estaAtualizando || ehPrimeiraPagina}
            aria-label="Ir para a página anterior"
            className={estilos.botaoAnterior}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>Anterior</span>
          </Botao>

          <span className={estilos.indicadorPagina} aria-current="page">
            Página {paginaSegura + 1} de {totalPaginas}
          </span>

          <Botao
            variante="secundario"
            onClick={irParaProxima}
            disabled={estaAtualizando || ehUltimaPagina}
            aria-label="Ir para a próxima página"
            className={estilos.botaoProxima}
          >
            <span>Próxima</span>
            <ChevronRight size={16} aria-hidden="true" />
          </Botao>
        </div>
      )}
    </nav>
  );
}