import { useId } from 'react';
import estilos from './CampoTexto.module.css';

export function CampoTexto({
  rotulo,
  erro,
  id,
  type = 'text',
  required = false,
  className = '',
  'aria-describedby': ariaDescribedBy,
  ...props
}) {
  const idGerado = useId();
  const idCampo = id || idGerado;
  const idErro = erro ? `${idCampo}-erro` : undefined;
  const descricaoAria =
    [ariaDescribedBy, idErro].filter(Boolean).join(' ') || undefined;

  const classesWrapper = [estilos.campo, className].filter(Boolean).join(' ');
  const classesEntrada = [
    estilos.entrada,
    erro ? estilos.entradaComErro : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classesWrapper}>
      <label htmlFor={idCampo} className={estilos.rotulo}>
        {rotulo}
        {required && (
          <span className={estilos.obrigatorio} aria-hidden="true">
            *
          </span>
        )}
      </label>

      <input
        id={idCampo}
        type={type}
        required={required}
        className={classesEntrada}
        aria-invalid={Boolean(erro) || undefined}
        aria-describedby={descricaoAria}
        {...props}
      />

      {erro && (
        <p id={idErro} className={estilos.mensagemErro} role="alert">
          {erro}
        </p>
      )}
    </div>
  );
}