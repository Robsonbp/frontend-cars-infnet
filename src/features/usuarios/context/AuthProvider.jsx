import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ErroHttp, obterToken } from '../../../shared/services/clienteHttp.js';
import {
  encerrarSessaoLocal,
  obterMeuPerfil,
  realizarLogin,
} from '../services/servicoUsuarios.js';
import { AuthContext } from './useAuth.js';

const CHAVE_PERFIL = ['usuario', 'meu-perfil'];
const TEMPO_CACHE_PERFIL_MS = 5 * 60 * 1000;

async function buscarPerfilComTratamentoDeSessao() {
  try {
    return await obterMeuPerfil();
  } catch (erro) {
    if (erro instanceof ErroHttp && erro.status === 401) {
      encerrarSessaoLocal();
    }
    throw erro;
  }
}

export function AuthProvider({ children }) {
  const clienteConsulta = useQueryClient();
  const navegar = useNavigate();

  const [temToken, setTemToken] = useState(() => Boolean(obterToken()));

  const consultaPerfil = useQuery({
    queryKey: CHAVE_PERFIL,
    queryFn: buscarPerfilComTratamentoDeSessao,
    enabled: temToken,
    staleTime: TEMPO_CACHE_PERFIL_MS,
  });

  const usuario = consultaPerfil.data ?? null;
  const erroNaoAutorizado =
    consultaPerfil.error instanceof ErroHttp &&
    consultaPerfil.error.status === 401;

  const erroSessao =
    consultaPerfil.error && !erroNaoAutorizado ? consultaPerfil.error : null;

  async function entrar(email, senha) {
    await realizarLogin(email, senha);

    try {
      const perfil = await obterMeuPerfil();
      clienteConsulta.setQueryData(CHAVE_PERFIL, perfil);
      setTemToken(true);
      return perfil;
    } catch (erro) {
      encerrarSessaoLocal();
      setTemToken(false);
      throw erro;
    }
  }

  function sair() {
    encerrarSessaoLocal();
    setTemToken(false);
    void clienteConsulta.cancelQueries();
    clienteConsulta.clear();
    navegar('/login', { replace: true });
  }

  const valor = {
    usuario,
    estaAutenticado: Boolean(usuario),
    estaCarregando: temToken && consultaPerfil.isLoading,
    erroSessao,
    recarregarPerfil: () => consultaPerfil.refetch(),
    entrar,
    sair,
  };

  return (
    <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
  );
}