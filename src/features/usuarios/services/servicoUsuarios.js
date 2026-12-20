import {
  ErroHttp,
  get,
  limparToken,
  post,
  salvarToken,
} from '../../../shared/services/clienteHttp.js';

const ROTA_LOGIN = '/api/usuarios/login';
const ROTA_MEU_PERFIL = '/api/usuarios/my-profile';

/**
 * Envia as credenciais e persiste o JWT retornado ({ token }).
 * O parâmetro local "senha" é mapeado para "password" exigido pelo backend.
 */
export async function realizarLogin(email, senha) {
  const resposta = await post(ROTA_LOGIN, { email, password: senha });

  if (!resposta?.token || typeof resposta.token !== 'string') {
    throw new ErroHttp(
      0,
      'Resposta de login inválida: o campo token não foi retornado pela API.'
    );
  }

  salvarToken(resposta.token);
  return resposta.token;
}


function mapearPerfilUsuario(dados) {
  return {
    id: dados.id,
    email: dados.email,
    nome: dados.nome,
    cargo: dados.cargo,
    avatar: dados.avatar,
  };
}


export async function obterMeuPerfil() {
  const dados = await get(ROTA_MEU_PERFIL);

  if (!dados || dados.id == null || !dados.email) {
    throw new ErroHttp(
      0,
      'Resposta de perfil inválida: dados obrigatórios do usuário ausentes.'
    );
  }

  return mapearPerfilUsuario(dados);
}


export function encerrarSessaoLocal() {
  limparToken();
}