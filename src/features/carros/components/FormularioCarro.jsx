import { useState } from 'react';
import { Save } from 'lucide-react';
import { Botao } from '../../../shared/components/Botao.jsx';
import { CampoTexto } from '../../../shared/components/CampoTexto.jsx';
import {
  LIMITES_CARRO,
  criarValoresIniciaisCarro,
  obterAnoMaximo,
  validarCampoCarro,
  validarFormularioCarro,
} from '../utils/validarFormularioCarro.js';
import estilos from './FormularioCarro.module.css';

const ORDEM_CAMPOS = [
  'modelo',
  'fabricante',
  'ano',
  'cor',
  'cavalosDePotencia',
  'pais',
];

const CONJUNTO_CAMPOS = new Set(ORDEM_CAMPOS);

const TODOS_CAMPOS_TOCADOS = Object.fromEntries(
  ORDEM_CAMPOS.map((campo) => [campo, true])
);

function atualizarMapaErros(errosAtuais, nomeCampo, mensagemErro) {
  if (!mensagemErro && !errosAtuais[nomeCampo]) {
    return errosAtuais;
  }

  const proximo = { ...errosAtuais };
  if (mensagemErro) {
    proximo[nomeCampo] = mensagemErro;
  } else {
    delete proximo[nomeCampo];
  }
  return proximo;
}

function focarPrimeiroCampoInvalido(formulario, erros) {
  if (!formulario) {
    return;
  }

  const primeiroCampo = ORDEM_CAMPOS.find((campo) => Boolean(erros[campo]));
  if (!primeiroCampo) {
    return;
  }

  const elemento = formulario.elements.namedItem(primeiroCampo);
  if (elemento && typeof elemento.focus === 'function') {
    elemento.focus();
  }
}

export function FormularioCarro({
  carroInicial = null,
  estaSalvando = false,
  erroServidor = '',
  aoLimparErroServidor,
  aoSalvar,
  aoCancelar,
  rotuloSalvar = 'Salvar carro',
  rotuloSalvando = 'Salvando...',
}) {
  const [valores, setValores] = useState(() =>
    criarValoresIniciaisCarro(carroInicial)
  );
  const [erros, setErros] = useState({});
  const [camposTocados, setCamposTocados] = useState({});

  const anoMaximo = obterAnoMaximo();

  function aoAlterarCampo(evento) {
    const { name, value } = evento.target;
    if (!CONJUNTO_CAMPOS.has(name)) {
      return;
    }

    if (erroServidor) {
      aoLimparErroServidor?.();
    }

    setValores((anterior) => ({ ...anterior, [name]: value }));

    // Revalida apenas campos já tocados ou com erro para não alertar enquanto a pessoa ainda digita pela primeira vez
    if (camposTocados[name] || erros[name]) {
      const mensagemErro = validarCampoCarro(name, value);
      setErros((anterior) => atualizarMapaErros(anterior, name, mensagemErro));
    }
  }

  function aoSairCampo(evento) {
    const { name, value } = evento.target;
    if (!CONJUNTO_CAMPOS.has(name)) {
      return;
    }

    setCamposTocados((anterior) =>
      anterior[name] ? anterior : { ...anterior, [name]: true }
    );

    const mensagemErro = validarCampoCarro(name, value);
    setErros((anterior) => atualizarMapaErros(anterior, name, mensagemErro));
  }

  function aoEnviar(evento) {
    evento.preventDefault();
    if (estaSalvando) {
      return;
    }

    const resultado = validarFormularioCarro(valores);
    setCamposTocados(TODOS_CAMPOS_TOCADOS);
    setErros(resultado.erros);

    if (!resultado.valido) {
      focarPrimeiroCampoInvalido(evento.currentTarget, resultado.erros);
      return;
    }

    aoSalvar?.(resultado.dadosNormalizados);
  }

  return (
    <form
      className={estilos.formulario}
      onSubmit={aoEnviar}
      noValidate
      aria-busy={estaSalvando || undefined}
    >
      {erroServidor && (
        <div className={estilos.alertaErro} role="alert">
          {erroServidor}
        </div>
      )}

      <p className={estilos.notaObrigatorios}>
        Campos marcados com{' '}
        <span className={estilos.asterisco} aria-hidden="true">
          *
        </span>{' '}
        são obrigatórios.
      </p>

      <div className={estilos.grade}>
        <CampoTexto
          rotulo="Modelo"
          name="modelo"
          placeholder="Ex.: Golf, Civic"
          autoComplete="off"
          required
          maxLength={LIMITES_CARRO.tamanhoMaximoModelo}
          value={valores.modelo}
          erro={erros.modelo}
          onChange={aoAlterarCampo}
          onBlur={aoSairCampo}
          disabled={estaSalvando}
        />

        <CampoTexto
          rotulo="Fabricante"
          name="fabricante"
          placeholder="Ex.: Volkswagen, Toyota"
          autoComplete="off"
          required
          maxLength={LIMITES_CARRO.tamanhoMaximoFabricante}
          value={valores.fabricante}
          erro={erros.fabricante}
          onChange={aoAlterarCampo}
          onBlur={aoSairCampo}
          disabled={estaSalvando}
        />

        <CampoTexto
          rotulo="Ano"
          name="ano"
          type="number"
          inputMode="numeric"
          placeholder={`Ex.: ${anoMaximo - 1}`}
          autoComplete="off"
          required
          min={LIMITES_CARRO.anoMinimo}
          max={anoMaximo}
          step={1}
          value={valores.ano}
          erro={erros.ano}
          onChange={aoAlterarCampo}
          onBlur={aoSairCampo}
          disabled={estaSalvando}
        />

        <CampoTexto
          rotulo="Cor"
          name="cor"
          placeholder="Ex.: Prata, Preto"
          autoComplete="off"
          required
          maxLength={LIMITES_CARRO.tamanhoMaximoCor}
          value={valores.cor}
          erro={erros.cor}
          onChange={aoAlterarCampo}
          onBlur={aoSairCampo}
          disabled={estaSalvando}
        />

        <CampoTexto
          rotulo="Potência (cv)"
          name="cavalosDePotencia"
          type="number"
          inputMode="numeric"
          placeholder="Ex.: 150"
          autoComplete="off"
          required
          min={LIMITES_CARRO.potenciaMinima}
          max={LIMITES_CARRO.potenciaMaxima}
          step={1}
          value={valores.cavalosDePotencia}
          erro={erros.cavalosDePotencia}
          onChange={aoAlterarCampo}
          onBlur={aoSairCampo}
          disabled={estaSalvando}
        />

        <CampoTexto
          rotulo="País"
          name="pais"
          placeholder="Ex.: Alemanha, Japao"
          autoComplete="off"
          required
          maxLength={LIMITES_CARRO.tamanhoMaximoPais}
          value={valores.pais}
          erro={erros.pais}
          onChange={aoAlterarCampo}
          onBlur={aoSairCampo}
          disabled={estaSalvando}
        />
      </div>

      <div className={estilos.acoes}>
        <Botao
          type="button"
          variante="secundario"
          onClick={aoCancelar}
          disabled={estaSalvando}
          className={estilos.botaoAcao}
        >
          Cancelar
        </Botao>

        <Botao
          type="submit"
          estaCarregando={estaSalvando}
          className={estilos.botaoAcao}
        >
          {!estaSalvando && <Save size={16} aria-hidden="true" />}
          <span>{estaSalvando ? rotuloSalvando : rotuloSalvar}</span>
        </Botao>
      </div>
    </form>
  );
}