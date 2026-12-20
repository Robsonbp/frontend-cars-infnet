export const LIMITES_CARRO = Object.freeze({
  anoMinimo: 1886,
  potenciaMinima: 1,
  potenciaMaxima: 5000,
  tamanhoMaximoModelo: 100,
  tamanhoMaximoFabricante: 100,
  tamanhoMaximoCor: 50,
  tamanhoMaximoPais: 60,
});

export const VALORES_INICIAIS_CARRO = Object.freeze({
  modelo: '',
  fabricante: '',
  ano: '',
  cor: '',
  cavalosDePotencia: '',
  pais: '',
});

export function obterAnoMaximo() {
  return new Date().getFullYear() + 1;
}

function validarTextoObrigatorio(valor, mensagemVazio, tamanhoMaximo) {
  const texto = String(valor ?? '').trim();

  if (!texto) {
    return mensagemVazio;
  }

  if (texto.length > tamanhoMaximo) {
    return `Use no máximo ${tamanhoMaximo} caracteres.`;
  }

  return '';
}

function validarInteiroNoIntervalo(
  valor,
  { mensagemVazio, mensagemInteiro, minimo, maximo, mensagemIntervalo }
) {
  const texto = String(valor ?? '').trim();

  if (!texto) {
    return mensagemVazio;
  }

  if (!/^\d+$/.test(texto)) {
    return mensagemInteiro;
  }

  const numero = Number(texto);
  if (!Number.isSafeInteger(numero) || numero < minimo || numero > maximo) {
    return mensagemIntervalo;
  }

  return '';
}

const VALIDADORES_POR_CAMPO = {
  modelo: (valor) =>
    validarTextoObrigatorio(
      valor,
      'Informe o modelo.',
      LIMITES_CARRO.tamanhoMaximoModelo
    ),
  fabricante: (valor) =>
    validarTextoObrigatorio(
      valor,
      'Informe o fabricante.',
      LIMITES_CARRO.tamanhoMaximoFabricante
    ),
  ano: (valor) => {
    const anoMaximo = obterAnoMaximo();
    return validarInteiroNoIntervalo(valor, {
      mensagemVazio: 'Informe o ano.',
      mensagemInteiro: 'Informe o ano usando apenas números inteiros.',
      minimo: LIMITES_CARRO.anoMinimo,
      maximo: anoMaximo,
      mensagemIntervalo: `Informe um ano entre ${LIMITES_CARRO.anoMinimo} e ${anoMaximo}.`,
    });
  },
  cor: (valor) =>
    validarTextoObrigatorio(
      valor,
      'Informe a cor.',
      LIMITES_CARRO.tamanhoMaximoCor
    ),
  cavalosDePotencia: (valor) =>
    validarInteiroNoIntervalo(valor, {
      mensagemVazio: 'Informe a potência.',
      mensagemInteiro: 'Informe a potência usando apenas números inteiros.',
      minimo: LIMITES_CARRO.potenciaMinima,
      maximo: LIMITES_CARRO.potenciaMaxima,
      mensagemIntervalo: `Informe uma potência entre ${LIMITES_CARRO.potenciaMinima} e ${LIMITES_CARRO.potenciaMaxima} cv.`,
    }),
  pais: (valor) =>
    validarTextoObrigatorio(
      valor,
      'Informe o país.',
      LIMITES_CARRO.tamanhoMaximoPais
    ),
};

function normalizarDadosCarro(valores) {
  return {
    modelo: String(valores.modelo ?? '').trim(),
    fabricante: String(valores.fabricante ?? '').trim(),
    ano: Number(String(valores.ano ?? '').trim()),
    cor: String(valores.cor ?? '').trim(),
    cavalosDePotencia: Number(String(valores.cavalosDePotencia ?? '').trim()),
    pais: String(valores.pais ?? '').trim(),
  };
}

export function criarValoresIniciaisCarro(carro) {
  if (!carro) {
    return { ...VALORES_INICIAIS_CARRO };
  }

  return {
    modelo: String(carro.modelo ?? ''),
    fabricante: String(carro.fabricante ?? ''),
    ano: carro.ano == null ? '' : String(carro.ano),
    cor: String(carro.cor ?? ''),
    cavalosDePotencia:
      carro.cavalosDePotencia == null ? '' : String(carro.cavalosDePotencia),
    pais: String(carro.pais ?? ''),
  };
}

export function validarCampoCarro(nomeCampo, valor) {
  if (!Object.hasOwn(VALIDADORES_POR_CAMPO, nomeCampo)) {
    return '';
  }

  return VALIDADORES_POR_CAMPO[nomeCampo](valor);
}

export function validarFormularioCarro(valores = {}) {
  const erros = {};

  for (const [campo, validar] of Object.entries(VALIDADORES_POR_CAMPO)) {
    const mensagemErro = validar(valores[campo]);
    if (mensagemErro) {
      erros[campo] = mensagemErro;
    }
  }

  const valido = Object.keys(erros).length === 0;

  return {
    valido,
    erros,
    dadosNormalizados: valido ? normalizarDadosCarro(valores) : null,
  };
}