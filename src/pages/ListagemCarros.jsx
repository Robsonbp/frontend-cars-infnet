import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Car, CircleAlert, Download, LoaderCircle, Plus } from 'lucide-react';
import { useConsultaCarros } from '../features/carros/hooks/useConsultaCarros.js';
import { useExclusaoCarro } from '../features/carros/hooks/useExclusaoCarro.js';
import { BarraBuscaCarros } from '../features/carros/components/BarraBuscaCarros.jsx';
import { TabelaCarros } from '../features/carros/components/TabelaCarros.jsx';
import { PaginacaoCarros } from '../features/carros/components/PaginacaoCarros.jsx';
import { exportarCarrosCsv } from '../features/carros/services/servicoCarros.js';
import { formatarDescricaoCarro } from '../features/carros/utils/formatarCarro.js';
import { mapearMensagemErro } from '../shared/utils/mapearMensagemErro.js';
import { Botao } from '../shared/components/Botao.jsx';
import { ModalConfirmacao } from '../shared/components/ModalConfirmacao.jsx';
import estilos from './ListagemCarros.module.css';
import { baixarBlob } from '../shared/utils/baixarBlob.js';


function formatarResumoBusca(totalItens) {
  return totalItens === 1
    ? '1 carro encontrado para os filtros aplicados.'
    : `${totalItens} carros encontrados para os filtros aplicados.`;
}

export function ListagemCarros() {
  const localizacao = useLocation();
  const navegar = useNavigate();

  const {
    carros,
    totalItens,
    pagina,
    tamanhoPagina,
    totalPaginas,
    modoBusca,
    filtrosAplicados,
    estaCarregando,
    estaAtualizando,
    erro,
    aplicarFiltros,
    limparFiltros,
    irParaPagina,
    recarregar,
  } = useConsultaCarros();

  const [chaveResetBusca, setChaveResetBusca] = useState(0);
  const [exportandoCsv, setExportandoCsv] = useState(false);
  const [erroExportacao, setErroExportacao] = useState('');
  const [avisoAcao, setAvisoAcao] = useState(
    () => localizacao.state?.aviso || ''
  );

  useEffect(() => {
    if (localizacao.state?.aviso) {
      navegar(localizacao.pathname, { replace: true, state: null });
    }
  }, [localizacao.pathname, localizacao.state, navegar]);

  const exclusao = useExclusaoCarro({
    aoConcluir: (carroExcluido) => {
      setErroExportacao('');
      setAvisoAcao(
        `Carro "${formatarDescricaoCarro(carroExcluido)}" excluído com sucesso.`
      );
      if (!modoBusca && carros.length === 1 && pagina > 0) {
        irParaPagina(pagina - 1);
      }
    },
  });

  function aoBuscar(novosFiltros) {
    setAvisoAcao('');
    aplicarFiltros(novosFiltros);
  }

  function aoLimparFiltrosDaBarra() {
    setAvisoAcao('');
    limparFiltros();
  }

  function aoLimparFiltrosExterno() {
    setAvisoAcao('');
    limparFiltros();
    setChaveResetBusca((anterior) => anterior + 1);
  }

  function aoMudarPagina(novaPagina) {
    if (novaPagina === pagina) {
      return;
    }
    setAvisoAcao('');
    irParaPagina(novaPagina);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function aoExportarCsv() {
    setErroExportacao('');
    setAvisoAcao('');
    setExportandoCsv(true);

    try {
      const { blob, nomeArquivo } = await exportarCarrosCsv();
      baixarBlob(blob, nomeArquivo);
    } catch (erroRequisicao) {
      setErroExportacao(
        mapearMensagemErro(erroRequisicao, 'exportar o arquivo CSV')
      );
    } finally {
      setExportandoCsv(false);
    }
  }

  function aoSolicitarExclusao(carro) {
    setErroExportacao('');
    setAvisoAcao('');
    exclusao.solicitarExclusao(carro);
  }

  function renderizarConteudo() {
    if (estaCarregando) {
      return (
        <div className={estilos.estado} role="status" aria-live="polite">
          <LoaderCircle
            size={24}
            className={estilos.iconeGirando}
            aria-hidden="true"
          />
          <p className={estilos.textoEstado}>Carregando carros...</p>
        </div>
      );
    }

    if (erro) {
      return (
        <div className={estilos.estado} role="alert">
          <CircleAlert
            size={24}
            className={estilos.iconeErro}
            aria-hidden="true"
          />
          <div className={estilos.textosEstado}>
            <p className={estilos.tituloEstado}>
              Não foi possível carregar os carros
            </p>
            <p className={estilos.textoEstado}>
              {mapearMensagemErro(erro, 'carregar a listagem de carros')}
            </p>
          </div>
          <Botao variante="secundario" onClick={recarregar}>
            Tentar novamente
          </Botao>
        </div>
      );
    }

    if (carros.length === 0) {
      return (
        <div className={estilos.estado} role="status">
          <Car size={24} className={estilos.iconeNeutro} aria-hidden="true" />
          <div className={estilos.textosEstado}>
            <p className={estilos.tituloEstado}>
              {modoBusca
                ? 'Nenhum carro encontrado'
                : 'Nenhum carro cadastrado'}
            </p>
            <p className={estilos.textoEstado}>
              {modoBusca
                ? 'Ajuste ou limpe os filtros para visualizar outros veículos.'
                : 'Comece cadastrando o primeiro veículo da frota.'}
            </p>
          </div>
          {modoBusca ? (
            <Botao variante="secundario" onClick={aoLimparFiltrosExterno}>
              Limpar filtros
            </Botao>
          ) : (
            <Link to="/carros/novo" className={estilos.linkNovoCarro}>
              <Plus size={16} aria-hidden="true" />
              <span>Cadastrar carro</span>
            </Link>
          )}
        </div>
      );
    }

    return (
      <>
        {modoBusca && (
          <p className={estilos.resumoBusca} role="status" aria-live="polite">
            {formatarResumoBusca(carros.length)}
          </p>
        )}

        <TabelaCarros
          carros={carros}
          estaAtualizando={estaAtualizando}
          idExcluindo={exclusao.idExcluindo}
          aoSolicitarExclusao={aoSolicitarExclusao}
        />

        {!modoBusca && (
          <PaginacaoCarros
            pagina={pagina}
            tamanhoPagina={tamanhoPagina}
            totalItens={totalItens}
            totalPaginas={totalPaginas}
            estaAtualizando={estaAtualizando}
            aoMudarPagina={aoMudarPagina}
          />
        )}
      </>
    );
  }

  return (
    <section className={estilos.pagina} aria-labelledby="titulo-listagem">
      <header className={estilos.cabecalho}>
        <div className={estilos.titulos}>
          <h1 id="titulo-listagem">Carros</h1>
          <p className={estilos.subtitulo}>
            Consulte, filtre, exporte e gerencie os veículos cadastrados.
          </p>
        </div>

        <div className={estilos.acoesCabecalho}>
          <Botao
            variante="secundario"
            onClick={aoExportarCsv}
            estaCarregando={exportandoCsv}
            className={estilos.acaoCabecalho}
          >
            {!exportandoCsv && <Download size={16} aria-hidden="true" />}
            <span>{exportandoCsv ? 'Exportando...' : 'Exportar CSV'}</span>
          </Botao>

          <Link
            to="/carros/novo"
            className={`${estilos.linkNovoCarro} ${estilos.acaoCabecalho}`}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Novo carro</span>
          </Link>
        </div>
      </header>

      {erroExportacao && (
        <div className={estilos.alertaErro} role="alert">
          {erroExportacao}
        </div>
      )}

      {avisoAcao && (
        <div className={estilos.alertaAviso} role="status">
          {avisoAcao}
        </div>
      )}

      <BarraBuscaCarros
        key={chaveResetBusca}
        filtrosIniciais={filtrosAplicados}
        possuiFiltroAplicado={modoBusca}
        estaBuscando={estaAtualizando && modoBusca}
        aoBuscar={aoBuscar}
        aoLimpar={aoLimparFiltrosDaBarra}
      />

      {renderizarConteudo()}

      <ModalConfirmacao
        aberto={Boolean(exclusao.carroParaExcluir)}
        titulo="Excluir carro"
        rotuloConfirmar="Excluir"
        rotuloProcessando="Excluindo..."
        varianteConfirmar="perigo"
        estaProcessando={exclusao.estaExcluindo}
        erro={exclusao.erroExclusao}
        aoConfirmar={exclusao.confirmarExclusao}
        aoCancelar={exclusao.cancelarExclusao}
      >
        <p>
          Tem certeza que deseja excluir{' '}
          <strong>{formatarDescricaoCarro(exclusao.carroParaExcluir)}</strong>?
          Esta ação não pode ser desfeita.
        </p>
      </ModalConfirmacao>
    </section>
  );
}