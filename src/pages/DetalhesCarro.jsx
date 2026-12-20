import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Car,
  CircleAlert,
  LoaderCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import { CHAVE_BASE_CARROS } from '../features/carros/hooks/useConsultaCarros.js';
import { useExclusaoCarro } from '../features/carros/hooks/useExclusaoCarro.js';
import { obterCarroPorId } from '../features/carros/services/servicoCarros.js';
import {
  formatarDescricaoCarro,
  formatarPotencia,
} from '../features/carros/utils/formatarCarro.js';
import { ErroHttp } from '../shared/services/clienteHttp.js';
import { mapearMensagemErro } from '../shared/utils/mapearMensagemErro.js';
import { Botao } from '../shared/components/Botao.jsx';
import { ModalConfirmacao } from '../shared/components/ModalConfirmacao.jsx';
import estilos from './DetalhesCarro.module.css';

const STATUS_SEM_RETENTATIVA = new Set([400, 401, 403, 404]);

const MENSAGENS_ERRO_DETALHE = {
  403: 'Você não tem permissão para visualizar este carro.',
};

function validarIdCarro(idBruto) {
  const texto = String(idBruto ?? '').trim();
  const numero = /^\d+$/.test(texto) ? Number(texto) : Number.NaN;
  const ehValido = Number.isSafeInteger(numero) && numero > 0;
  return { idLimpo: texto, ehIdValido: ehValido };
}

export function DetalhesCarro() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { idLimpo, ehIdValido } = validarIdCarro(id);
  const localizacao = useLocation();
  const [avisoAcao] = useState(() =>
    localizacao.state?.aviso
      ? { id: idLimpo, mensagem: localizacao.state.aviso }
      : null
  );

  useEffect(() => {
    if (localizacao.state?.aviso) {
      navegar(localizacao.pathname, { replace: true, state: null });
    }
  }, [localizacao.pathname, localizacao.state, navegar]);

  const avisoAtual = avisoAcao?.id === idLimpo ? avisoAcao.mensagem : '';

  const exclusao = useExclusaoCarro({
    aoConcluir: (carroExcluido) => {
      navegar('/carros', {
        replace: true,
        state: {
          aviso: `Carro "${formatarDescricaoCarro(carroExcluido)}" excluído com sucesso.`,
        },
      });
    },
  });

  const consulta = useQuery({
    queryKey: [...CHAVE_BASE_CARROS, 'detalhe', idLimpo],
    queryFn: () => obterCarroPorId(idLimpo),
    enabled: ehIdValido,
    retry: (tentativas, erroConsulta) => {
      if (
        erroConsulta instanceof ErroHttp &&
        STATUS_SEM_RETENTATIVA.has(erroConsulta.status)
      ) {
        return false;
      }
      return tentativas < 2;
    },
  });

  const erro = consulta.error;
  const carro = consulta.data;
  const naoEncontrado =
    !ehIdValido || (erro instanceof ErroHttp && erro.status === 404);

  function renderizarConteudo() {
    if (ehIdValido && consulta.isLoading) {
      return (
        <div className={estilos.estado} role="status" aria-live="polite">
          <LoaderCircle
            size={24}
            className={estilos.iconeGirando}
            aria-hidden="true"
          />
          <h1 id="titulo-detalhes" className={estilos.tituloEstado}>
            Carregando carro...
          </h1>
          <p className={estilos.textoEstado}>
            Buscando as informações atualizadas do veículo.
          </p>
        </div>
      );
    }

    if (naoEncontrado) {
      return (
        <div className={estilos.estado} role="alert">
          <Car size={24} className={estilos.iconeNeutro} aria-hidden="true" />
          <div className={estilos.textosEstado}>
            <h1 id="titulo-detalhes" className={estilos.tituloEstado}>
              Carro não encontrado
            </h1>
            <p className={estilos.textoEstado}>
              O veículo solicitado não existe, foi removido ou o endereço é
              inválido.
            </p>
          </div>
          <Link to="/carros" className={estilos.linkSecundario}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Voltar para a listagem</span>
          </Link>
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
            <h1 id="titulo-detalhes" className={estilos.tituloEstado}>
              Não foi possível carregar o carro
            </h1>
            {/* Alterado: usa o utilitário compartilhado com a mensagem específica de 403 */}
            <p className={estilos.textoEstado}>
              {mapearMensagemErro(
                erro,
                'carregar os detalhes do carro',
                MENSAGENS_ERRO_DETALHE
              )}
            </p>
          </div>
          {/* ... código existente (acoesEstado) ... */}
        </div>
      );
    }

    if (!carro) {
      return null;
    }

    const caminhoEditar = `/carros/${encodeURIComponent(String(carro.id))}/editar`;

    return (
      <>
        <header className={estilos.cabecalho}>
          <div className={estilos.identificacao}>
            <p className={estilos.fabricante}>{carro.fabricante || '—'}</p>
            <div className={estilos.linhaTitulo}>
              <h1 id="titulo-detalhes">{carro.modelo || 'Sem modelo'}</h1>
              <span className={estilos.badgeAno}>{carro.ano ?? '—'}</span>
            </div>
          </div>

          <div className={estilos.acoesCabecalho}>
            <Link
              to={caminhoEditar}
              className={`${estilos.linkPrimario} ${estilos.acaoCabecalho}`}
            >
              <Pencil size={16} aria-hidden="true" />
              <span>Editar</span>
            </Link>

            <Botao
              variante="perigo"
              onClick={() => exclusao.solicitarExclusao(carro)}
              disabled={exclusao.estaExcluindo}
              className={estilos.acaoCabecalho}
            >
              <Trash2 size={16} aria-hidden="true" />
              <span>Excluir</span>
            </Botao>
          </div>
        </header>

        {avisoAtual && (
          <div className={estilos.alertaAviso} role="status">
            {avisoAtual}
          </div>
        )}

        <article className={estilos.cartao} aria-label="Ficha do veículo">
          <h2 className={estilos.tituloSecao}>Ficha técnica</h2>

          <dl className={estilos.gradeDetalhes}>
            <div className={estilos.itemDetalhe}>
              <dt className={estilos.rotuloDetalhe}>Modelo</dt>
              <dd className={estilos.valorDetalhe}>{carro.modelo || '—'}</dd>
            </div>

            <div className={estilos.itemDetalhe}>
              <dt className={estilos.rotuloDetalhe}>Fabricante</dt>
              <dd className={estilos.valorDetalhe}>
                {carro.fabricante || '—'}
              </dd>
            </div>

            <div className={estilos.itemDetalhe}>
              <dt className={estilos.rotuloDetalhe}>Ano</dt>
              <dd className={`${estilos.valorDetalhe} ${estilos.numerico}`}>
                {carro.ano ?? '—'}
              </dd>
            </div>

            <div className={estilos.itemDetalhe}>
              <dt className={estilos.rotuloDetalhe}>Cor</dt>
              <dd className={estilos.valorDetalhe}>{carro.cor || '—'}</dd>
            </div>

            <div className={estilos.itemDetalhe}>
              <dt className={estilos.rotuloDetalhe}>Potência</dt>
              <dd className={`${estilos.valorDetalhe} ${estilos.numerico}`}>
                {formatarPotencia(carro.cavalosDePotencia)}
              </dd>
            </div>

            <div className={estilos.itemDetalhe}>
              <dt className={estilos.rotuloDetalhe}>País de origem</dt>
              <dd className={estilos.valorDetalhe}>{carro.pais || '—'}</dd>
            </div>

            <div className={estilos.itemDetalhe}>
              <dt className={estilos.rotuloDetalhe}>Código</dt>
              <dd className={`${estilos.valorDetalhe} ${estilos.numerico}`}>
                #{carro.id}
              </dd>
            </div>
          </dl>
        </article>
      </>
    );
  }

  return (
    <section className={estilos.pagina} aria-labelledby="titulo-detalhes">
      <nav aria-label="Navegação de retorno">
        <Link to="/carros" className={estilos.linkVoltar}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Voltar para carros</span>
        </Link>
      </nav>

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