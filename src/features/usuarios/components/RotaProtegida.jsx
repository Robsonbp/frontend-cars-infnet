import { Navigate, useLocation } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { useAuth } from '../context/useAuth.js';
import estilos from './RotaProtegida.module.css';

export function RotaProtegida({ children }) {
  const {
    estaAutenticado,
    estaCarregando,
    erroSessao,
    recarregarPerfil,
    sair,
  } = useAuth();
  const localizacao = useLocation();

  if (estaCarregando) {
    return (
      <main className={estilos.container} role="status" aria-live="polite">
        <div className={estilos.carregando}>
          <LoaderCircle
            size={20}
            className={estilos.iconeGirando}
            aria-hidden="true"
          />
          <span>Verificando sessão...</span>
        </div>
      </main>
    );
  }

  if (erroSessao) {
    return (
      <main className={estilos.container}>
        <section className={estilos.cartaoErro} role="alert">
          <h1 className={estilos.tituloErro}>
            Não foi possível validar sua sessão
          </h1>
          <p className={estilos.mensagemErro}>{erroSessao.message}</p>
          <div className={estilos.acoes}>
            <button
              type="button"
              onClick={recarregarPerfil}
              className={estilos.botaoPrimario}
            >
              Tentar novamente
            </button>
            <button
              type="button"
              onClick={sair}
              className={estilos.botaoSecundario}
            >
              Ir para o login
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!estaAutenticado) {
    return (
      <Navigate to="/login" state={{ origem: localizacao }} replace />
    );
  }

  return children;
}