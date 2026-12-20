import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Car, CircleAlert, LoaderCircle } from 'lucide-react';
import { FormularioCarro } from '../features/carros/components/FormularioCarro.jsx';
import { CHAVE_BASE_CARROS } from '../features/carros/hooks/useConsultaCarros.js';
import { useSalvarCarro } from '../features/carros/hooks/useSalvarCarro.js';
import { obterCarroPorId } from '../features/carros/services/servicoCarros.js';
import { formatarDescricaoCarro } from '../features/carros/utils/formatarCarro.js';
import { ErroHttp } from '../shared/services/clienteHttp.js';
import { mapearMensagemErro } from '../shared/utils/mapearMensagemErro.js';
import { Botao } from '../shared/components/Botao.jsx';
import estilos from './PaginaFormularioCarro.module.css';

const STATUS_SEM_RETENTATIVA = new Set([400, 401, 403, 404]);

const MENSAGENS_ERRO_DETALHE = {
  403: 'Você não tem permissão para editar este carro.',
};

function validarIdCarro(idBruto) {
  const texto = String(idBruto ?? '').trim();
  const numero = /^\d+$/.test(texto) ? Number(texto) : Number.NaN;
  const ehValido = Number.isSafeInteger(numero) && numero > 0;
  return { idLimpo: texto, ehIdValido: ehValido };
}

export function EditarCarro() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { idLimpo, ehIdValido } = validarIdCarro(id);

  const caminhoDetalhe = ehIdValido
    ? `/carros/${encodeURIComponent(idLimpo)}`
    : '/carros';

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

  const salvamento = useSalvarCarro({
    idCarro: ehIdValido ? idLimpo : null,
    aoConcluir: (carroSalvo) => {
      const caminhoDestino = `/carros/${encodeURIComponent(String(carroSalvo.id))}`;
      navegar(caminhoDestino, {
        replace: true,
        state: {
          aviso: `Carro "${formatarDescricaoCarro(carroSalvo)}" atualizado com sucesso.`,
        },
      });
    },
  });

  const erro = consulta.error;
  const carro = consulta.data;
  const naoEncontrado =
    !ehIdValido || (erro instanceof ErroHttp && erro.status === 404);
  const exibirRetornoDetalhes = Boolean(carro) && !naoEncontrado && !erro;

  function recarregar() {
    return consulta.refetch();
  }

  function aoCancelar() {
    navegar(caminhoDetalhe);
  }

  function renderizarConteudo() {
    if (ehIdValido && consulta.isLoading) {
      return (
        <div className={estilos.estado} role="status" aria-live="polite">
          <LoaderCircle
            size={24}
            className={estilos.iconeGirando}
            aria-hidden="true"
          />
          <h1 id="titulo-editar-carro" className={estilos.tituloEstado}>
            Carregando carro...
          </h1>
          <p className={estilos.textoEstado}>
            Buscando os dados atuais do veículo para edição.
          </p>
        </div>
      );
    }

    if (naoEncontrado) {
      return (
        <div className={estilos.estado} role="alert">
          <Car size={24} className={estilos.iconeNeutro} aria-hidden="true" />
          <div className={estilos.textosEstado}>
            <h1 id="titulo-editar-carro" className={estilos.tituloEstado}>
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
            <h1 id="titulo-editar-carro" className={estilos.tituloEstado}>
              Não foi possível carregar o carro
            </h1>
            <p className={estilos.textoEstado}>
              {mapearMensagemErro(
                erro,
                'carregar os dados do carro',
                MENSAGENS_ERRO_DETALHE
              )}
            </p>
          </div>
          <div className={estilos.acoesEstado}>
            <Botao variante="secundario" onClick={recarregar}>
              Tentar novamente
            </Botao>
            <Link to="/carros" className={estilos.linkSecundario}>
              Voltar para a listagem
            </Link>
          </div>
        </div>
      );
    }

    if (!carro) {
      return null;
    }

    return (
      <>
        <header className={estilos.cabecalho}>
          <h1 id="titulo-editar-carro">Editar carro</h1>
          <p className={estilos.subtitulo}>
            Atualize os dados de {formatarDescricaoCarro(carro)}.
          </p>
        </header>

        <FormularioCarro
          key={carro.id}
          carroInicial={carro}
          estaSalvando={salvamento.estaSalvando}
          erroServidor={salvamento.erroSalvar}
          aoLimparErroServidor={salvamento.limparErro}
          aoSalvar={salvamento.salvarCarro}
          aoCancelar={aoCancelar}
          rotuloSalvar="Salvar alterações"
          rotuloSalvando="Salvando..."
        />
      </>
    );
  }

  return (
    <section className={estilos.pagina} aria-labelledby="titulo-editar-carro">
      <nav aria-label="Navegação de retorno">
        <Link
          to={exibirRetornoDetalhes ? caminhoDetalhe : '/carros'}
          className={estilos.linkVoltar}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>
            {exibirRetornoDetalhes
              ? 'Voltar para detalhes'
              : 'Voltar para carros'}
          </span>
        </Link>
      </nav>

      {renderizarConteudo()}
    </section>
  );
}