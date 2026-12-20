import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Botao } from '../../../shared/components/Botao.jsx';
import { CampoTexto } from '../../../shared/components/CampoTexto.jsx';
import estilos from './BarraBuscaCarros.module.css';

const FILTROS_VAZIOS = {
  modelo: '',
  fabricante: '',
  pais: '',
};

function possuiTextoPreenchido(filtros) {
  return Boolean(
    filtros.modelo.trim() ||
      filtros.fabricante.trim() ||
      filtros.pais.trim()
  );
}

function criarEstadoInicial(filtrosIniciais = {}) {
  return {
    modelo: String(filtrosIniciais.modelo ?? ''),
    fabricante: String(filtrosIniciais.fabricante ?? ''),
    pais: String(filtrosIniciais.pais ?? ''),
  };
}

export function BarraBuscaCarros({
  filtrosIniciais = FILTROS_VAZIOS,
  possuiFiltroAplicado = false,
  estaBuscando = false,
  aoBuscar,
  aoLimpar,
}) {
  const [campos, setCampos] = useState(() =>
    criarEstadoInicial(filtrosIniciais)
  );

  const temTextoDigitado = possuiTextoPreenchido(campos);
  const podeLimpar = temTextoDigitado || possuiFiltroAplicado;

  function aoAlterarCampo(evento) {
    const { name, value } = evento.target;
    if (!Object.hasOwn(FILTROS_VAZIOS, name)) {
      return;
    }
    setCampos((anterior) => ({ ...anterior, [name]: value }));
  }

  function aoEnviar(evento) {
    evento.preventDefault();
    if (!temTextoDigitado && !possuiFiltroAplicado) {
      return;
    }
    aoBuscar(campos);
  }

  function aoClicarLimpar() {
    setCampos(FILTROS_VAZIOS);
    if (possuiFiltroAplicado) {
      aoLimpar();
    }
  }

  return (
    <form
      role="search"
      aria-label="Filtrar carros"
      className={estilos.formulario}
      onSubmit={aoEnviar}
      noValidate
    >
      <div className={estilos.campos}>
        <CampoTexto
          rotulo="Modelo"
          name="modelo"
          placeholder="Ex.: Golf, Civic"
          value={campos.modelo}
          onChange={aoAlterarCampo}
          disabled={estaBuscando}
        />

        <CampoTexto
          rotulo="Fabricante"
          name="fabricante"
          placeholder="Ex.: Volkswagen, Toyota"
          value={campos.fabricante}
          onChange={aoAlterarCampo}
          disabled={estaBuscando}
        />

        <CampoTexto
          rotulo="País"
          name="pais"
          placeholder="Ex.: Alemanha, Japao"
          value={campos.pais}
          onChange={aoAlterarCampo}
          disabled={estaBuscando}
        />
      </div>

      <div className={estilos.acoes}>
        <Botao
          type="submit"
          estaCarregando={estaBuscando}
          className={estilos.botaoAcao}
        >
          <Search size={16} aria-hidden="true" />
          <span>Buscar</span>
        </Botao>

        <Botao
          type="button"
          variante="secundario"
          onClick={aoClicarLimpar}
          disabled={estaBuscando || !podeLimpar}
          className={estilos.botaoAcao}
        >
          <X size={16} aria-hidden="true" />
          <span>Limpar</span>
        </Botao>
      </div>
    </form>
  );
}