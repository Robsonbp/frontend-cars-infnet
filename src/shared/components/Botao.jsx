import { LoaderCircle } from 'lucide-react';
import estilos from './Botao.module.css';

const MAPA_VARIANTES = {
  primario: estilos.primario,
  secundario: estilos.secundario,
  perigo: estilos.perigo,
};

export function Botao({
  children,
  variante = 'primario',
  type = 'button',
  disabled = false,
  estaCarregando = false,
  larguraTotal = false,
  className = '',
  ...props
}) {
  const classeVariante = Object.hasOwn(MAPA_VARIANTES, variante)
    ? MAPA_VARIANTES[variante]
    : estilos.primario;

  const classes = [
    estilos.botao,
    classeVariante,
    larguraTotal ? estilos.larguraTotal : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || estaCarregando}
      aria-busy={estaCarregando || undefined}
      {...props}
    >
      {estaCarregando && (
        <LoaderCircle
          size={16}
          className={estilos.iconeGirando}
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}