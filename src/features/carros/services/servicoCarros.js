import {
  ErroHttp,
  baixarArquivo,
  get,
  getComCabecalhos,
  post,
  put,
  remover,
} from '../../../shared/services/clienteHttp.js';

const ROTA_CARROS = '/api/carros';

function mapearCarro(dados) {
  return {
    id: dados.id,
    modelo: dados.modelo,
    ano: dados.ano,
    cor: dados.cor,
    cavalosDePotencia: dados.cavalosDePotencia,
    fabricante: dados.fabricante,
    pais: dados.pais,
  };
}

function montarPayloadCarro(dados) {
  return {
    modelo: String(dados.modelo ?? '').trim(),
    ano: Number(dados.ano),
    cor: String(dados.cor ?? '').trim(),
    cavalosDePotencia: Number(dados.cavalosDePotencia),
    fabricante: String(dados.fabricante ?? '').trim(),
    pais: String(dados.pais ?? '').trim(),
  };
}

function validarEFormatarId(id) {
  if (id == null || String(id).trim() === '') {
    throw new ErroHttp(0, 'ID do carro inválido.');
  }
  return encodeURIComponent(String(id).trim());
}

function extrairTotalItens(headers, quantidadeNaPagina) {
  const valorBruto = headers.get('X-Total-Count');
  if (valorBruto == null) {
    return quantidadeNaPagina;
  }
  const total = Number.parseInt(valorBruto, 10);
  return Number.isNaN(total) || total < 0 ? quantidadeNaPagina : total;
}

function validarArrayDeCarros(dados, contexto) {
  if (!Array.isArray(dados)) {
    throw new ErroHttp(0, `Resposta inválida ao ${contexto}.`);
  }
  return dados.map(mapearCarro);
}

function validarCarroRetornado(dados, contexto) {
  if (!dados || dados.id == null) {
    throw new ErroHttp(0, `Resposta inválida ao ${contexto}.`);
  }
  return mapearCarro(dados);
}


export async function listarCarros({ pagina = 0, tamanho = 10 } = {}) {
  const parametros = new URLSearchParams({
    page: String(pagina),
    size: String(tamanho),
  });

  const { dados, headers } = await getComCabecalhos(
    `${ROTA_CARROS}?${parametros.toString()}`
  );
  const itens = validarArrayDeCarros(dados, 'listar carros');

  return {
    itens,
    totalItens: extrairTotalItens(headers, itens.length),
    pagina,
    tamanho,
  };
}


export async function buscarCarros({
  modelo = '',
  fabricante = '',
  pais = '',
} = {}) {
  const parametros = new URLSearchParams();

  const modeloLimpo = modelo.trim();
  const fabricanteLimpo = fabricante.trim();
  const paisLimpo = pais.trim();

  if (modeloLimpo) parametros.set('modelo', modeloLimpo);
  if (fabricanteLimpo) parametros.set('fabricante', fabricanteLimpo);
  if (paisLimpo) parametros.set('pais', paisLimpo);

  const queryString = parametros.toString();
  const caminho = queryString
    ? `${ROTA_CARROS}/search?${queryString}`
    : `${ROTA_CARROS}/search`;

  const dados = await get(caminho);
  return validarArrayDeCarros(dados, 'buscar carros');
}

export async function obterCarroPorId(id) {
  const idRota = validarEFormatarId(id);
  const dados = await get(`${ROTA_CARROS}/${idRota}`);
  return validarCarroRetornado(dados, 'carregar detalhes do carro');
}

export async function criarCarro(dadosCarro) {
  const dados = await post(ROTA_CARROS, montarPayloadCarro(dadosCarro));
  return validarCarroRetornado(dados, 'cadastrar carro');
}

export async function atualizarCarro(id, dadosCarro) {
  const idRota = validarEFormatarId(id);
  const dados = await put(
    `${ROTA_CARROS}/${idRota}`,
    montarPayloadCarro(dadosCarro)
  );
  return validarCarroRetornado(dados, 'atualizar carro');
}

export async function excluirCarro(id) {
  const idRota = validarEFormatarId(id);
  await remover(`${ROTA_CARROS}/${idRota}`);
}


export async function exportarCarrosCsv() {
  return baixarArquivo(`${ROTA_CARROS}/export-cars`, 'carros.csv');
}