import { useEffect, useId, useRef } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Botao } from './Botao.jsx';
import estilos from './ModalConfirmacao.module.css';

export function ModalConfirmacao({
  aberto = false,
  titulo,
  children,
  rotuloConfirmar = 'Confirmar',
  rotuloCancelar = 'Cancelar',
  rotuloProcessando = 'Processando...',
  varianteConfirmar = 'perigo',
  estaProcessando = false,
  erro = '',
  aoConfirmar,
  aoCancelar,
}) {
  const dialogoRef = useRef(null);
  const idTitulo = useId();
  const idDescricao = useId();

  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) {
      return;
    }

    if (aberto && !dialogo.open) {
      dialogo.showModal();
    } else if (!aberto && dialogo.open) {
      dialogo.close();
    }
  }, [aberto]);

  function aoPressionarEscape(evento) {
    // Impede o fechamento nativo para manter o modal controlado pelo estado do React
    evento.preventDefault();
    if (!estaProcessando) {
      aoCancelar?.();
    }
  }

  function aoClicarDialogo(evento) {
    // Como o <dialog> não tem padding nem borda, clicar no elemento raiz indica clique no backdrop
    if (evento.target === dialogoRef.current && !estaProcessando) {
      aoCancelar?.();
    }
  }

  function aoClicarCancelar() {
    if (!estaProcessando) {
      aoCancelar?.();
    }
  }

  function aoClicarConfirmar() {
    if (!estaProcessando) {
      aoConfirmar?.();
    }
  }

  const ehDestrutivo = varianteConfirmar === 'perigo';

  return (
    <dialog
      ref={dialogoRef}
      className={estilos.dialogo}
      aria-labelledby={idTitulo}
      aria-describedby={children ? idDescricao : undefined}
      onCancel={aoPressionarEscape}
      onClick={aoClicarDialogo}
    >
      <div className={estilos.conteudo}>
        <div className={estilos.cabecalho}>
          {ehDestrutivo && (
            <span className={estilos.iconeAlerta} aria-hidden="true">
              <TriangleAlert size={20} />
            </span>
          )}

          <div className={estilos.textos}>
            <h2 id={idTitulo} className={estilos.titulo}>
              {titulo}
            </h2>

            {children && (
              <div id={idDescricao} className={estilos.descricao}>
                {children}
              </div>
            )}
          </div>
        </div>

        {erro && (
          <div className={estilos.alertaErro} role="alert">
            {erro}
          </div>
        )}

        <div className={estilos.acoes}>
          <Botao
            variante="secundario"
            onClick={aoClicarCancelar}
            disabled={estaProcessando}
            className={estilos.botaoAcao}
          >
            {rotuloCancelar}
          </Botao>

          <Botao
            variante={varianteConfirmar}
            onClick={aoClicarConfirmar}
            estaCarregando={estaProcessando}
            className={estilos.botaoAcao}
          >
            {estaProcessando ? rotuloProcessando : rotuloConfirmar}
          </Botao>
        </div>
      </div>
    </dialog>
  );
}