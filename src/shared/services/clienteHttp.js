const URL_BASE = import.meta.env.VITE_CARROS_API_URL;
const CHAVE_TOKEN = 'token_jwt';
const TEMPO_LIMITE_MS = 10000;


export class ErroHttp extends Error {
  constructor(status, mensagem, detalhes = null) {
    super(mensagem);
    this.name = 'ErroHttp';
    this.status = status;
    this.detalhes = detalhes;
  }
}

export function obterToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function salvarToken(token) {
  localStorage.setItem(CHAVE_TOKEN, token);
}

export function limparToken() {
  localStorage.removeItem(CHAVE_TOKEN);
}


function montarCabecalhos(temCorpoJson, cabecalhosExtras = {}) {
  const token = obterToken();
  const cabecalhos = { ...cabecalhosExtras };

  if (temCorpoJson && !('Content-Type' in cabecalhos)) {
    cabecalhos['Content-Type'] = 'application/json';
  }

  if (token) {
    cabecalhos.Authorization = `Bearer ${token}`;
  }

  return cabecalhos;
}


async function criarErroDaResposta(resposta) {
  const textoBruto = await resposta.text();
  let detalhes;

  try {
    detalhes = textoBruto ? JSON.parse(textoBruto) : null;
  } catch {
    detalhes = textoBruto || null;
  }

  const textoCurtoLegivel =
    typeof detalhes === 'string' && !detalhes.trimStart().startsWith('<')
      ? detalhes
      : null;

  const mensagem =
    detalhes?.message ||
    detalhes?.detail ||
    detalhes?.error ||
    textoCurtoLegivel ||
    `Erro na requisição (HTTP ${resposta.status}).`;

  return new ErroHttp(resposta.status, mensagem, detalhes);
}


async function executarFetch(caminho, { corpo, headers, ...opcoes } = {}) {
  if (!URL_BASE) {
    throw new ErroHttp(0, 'VITE_CARROS_API_URL não está configurada no ambiente.');
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TEMPO_LIMITE_MS);
  const temCorpo = corpo !== undefined;

  try {
    const resposta = await fetch(`${URL_BASE}${caminho}`, {
      ...opcoes,
      headers: montarCabecalhos(temCorpo, headers),
      body: temCorpo ? JSON.stringify(corpo) : undefined,
      signal: controlador.signal,
    });

    if (!resposta.ok) {
      throw await criarErroDaResposta(resposta);
    }

    return resposta;
  } catch (erro) {
    if (erro instanceof ErroHttp) {
      throw erro;
    }

    if (erro.name === 'AbortError') {
      throw new ErroHttp(0, 'A API demorou demais para responder. Tente novamente.');
    }

    throw new ErroHttp(0, 'Não foi possível conectar à API. Verifique o servidor e o CORS.');
  } finally {
    clearTimeout(temporizador);
  }
}

// Adicionado: trata respostas vazias (ex.: DELETE com 204 No Content) sem quebrar o JSON.parse
async function lerJson(resposta) {
  if (resposta.status === 204 || resposta.status === 205) {
    return null;
  }

  const texto = await resposta.text();
  if (!texto) {
    return null;
  }

  try {
    return JSON.parse(texto);
  } catch {
    throw new ErroHttp(
      resposta.status,
      'A API retornou uma resposta em formato JSON inválido.'
    );
  }
}

// Adicionado: lê o nome enviado pelo Spring em Content-Disposition, se o CORS expuser o header
function extrairNomeArquivo(contentDisposition, nomePadrao) {
  if (!contentDisposition) {
    return nomePadrao;
  }

  const correspondenciaUtf8 = contentDisposition.match(
    /filename\*=UTF-8''([^;]+)/i
  );
  if (correspondenciaUtf8?.[1]) {
    try {
      return decodeURIComponent(correspondenciaUtf8[1].trim());
    } catch {
      return correspondenciaUtf8[1].trim();
    }
  }

  const correspondenciaPadrao = contentDisposition.match(
    /filename="?([^";]+)"?/i
  );
  return correspondenciaPadrao?.[1]?.trim() || nomePadrao;
}

export async function get(caminho, opcoes = {}) {
  const resposta = await executarFetch(caminho, {
    ...opcoes,
    method: 'GET',
  });
  return lerJson(resposta);
}

export async function getComCabecalhos(caminho, opcoes = {}) {
  const resposta = await executarFetch(caminho, {
    ...opcoes,
    method: 'GET',
  });
  const dados = await lerJson(resposta);
  return { dados, headers: resposta.headers };
}

export async function post(caminho, corpo, opcoes = {}) {
  const resposta = await executarFetch(caminho, {
    ...opcoes,
    method: 'POST',
    corpo,
  });
  return lerJson(resposta);
}

export async function put(caminho, corpo, opcoes = {}) {
  const resposta = await executarFetch(caminho, {
    ...opcoes,
    method: 'PUT',
    corpo,
  });
  return lerJson(resposta);
}

export async function remover(caminho, opcoes = {}) {
  const resposta = await executarFetch(caminho, {
    ...opcoes,
    method: 'DELETE',
  });
  return lerJson(resposta);
}

export async function baixarArquivo(
  caminho,
  nomePadrao = 'exportacao',
  opcoes = {}
) {
  const resposta = await executarFetch(caminho, {
    ...opcoes,
    method: 'GET',
  });

  const blob = await resposta.blob();
  const contentDisposition = resposta.headers.get('Content-Disposition');
  const nomeArquivo = extrairNomeArquivo(contentDisposition, nomePadrao);

  return { blob, nomeArquivo };
}