import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Car } from 'lucide-react';
import { useAuth } from '../features/usuarios/context/useAuth.js';
import { ErroHttp } from '../shared/services/clienteHttp.js';
import { Botao } from '../shared/components/Botao.jsx';
import { CampoTexto } from '../shared/components/CampoTexto.jsx';
import estilos from './Login.module.css';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function obterDestinoPosLogin(estadoRota) {
  const origem = estadoRota?.origem;
  const caminho = origem?.pathname;

  // Aceita apenas caminhos internos relativos para evitar redirecionamento aberto ou loop
  if (
    typeof caminho === 'string' &&
    caminho.startsWith('/') &&
    !caminho.startsWith('//') &&
    caminho !== '/login'
  ) {
    return `${caminho}${origem.search || ''}${origem.hash || ''}`;
  }

  return '/carros';
}

function validarCredenciais(email, senha) {
  const erros = {};

  if (!email) {
    erros.email = 'Informe o seu e-mail.';
  } else if (!REGEX_EMAIL.test(email)) {
    erros.email = 'Informe um e-mail válido.';
  }

  if (!senha) {
    erros.senha = 'Informe a sua senha.';
  }

  return erros;
}

function mapearMensagemErroLogin(erro) {
  if (!(erro instanceof ErroHttp)) {
    return 'Não foi possível realizar o login. Tente novamente.';
  }

  // Mensagem genérica em 401/403 evita revelar se o e-mail existe na base
  if (erro.status === 401 || erro.status === 403) {
    return 'E-mail ou senha inválidos.';
  }

  if (erro.status >= 500) {
    return 'Erro interno no servidor. Tente novamente em instantes.';
  }

  return erro.message || 'Dados de login inválidos. Verifique os campos.';
}

export function Login() {
  const { entrar, estaAutenticado } = useAuth();
  const navegar = useNavigate();
  const localizacao = useLocation();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [errosCampos, setErrosCampos] = useState({});
  const [erroEnvio, setErroEnvio] = useState('');
  const [enviando, setEnviando] = useState(false);

  const destinoPosLogin = obterDestinoPosLogin(localizacao.state);

  // Quem já tem sessão válida não permanece na tela de login
  if (estaAutenticado) {
    return <Navigate to={destinoPosLogin} replace />;
  }

  function limparErroCampo(campo) {
    if (errosCampos[campo]) {
      setErrosCampos((anterior) => ({ ...anterior, [campo]: undefined }));
    }
    if (erroEnvio) {
      setErroEnvio('');
    }
  }

  function aoAlterarEmail(evento) {
    setEmail(evento.target.value);
    limparErroCampo('email');
  }

  function aoAlterarSenha(evento) {
    setSenha(evento.target.value);
    limparErroCampo('senha');
  }

  async function aoEnviar(evento) {
    evento.preventDefault();
    setErroEnvio('');

    const emailNormalizado = email.trim();
    // A senha não recebe .trim() porque espaços podem fazer parte da credencial
    const errosValidacao = validarCredenciais(emailNormalizado, senha);

    if (Object.keys(errosValidacao).length > 0) {
      setErrosCampos(errosValidacao);
      return;
    }

    setErrosCampos({});
    setEnviando(true);

    try {
      await entrar(emailNormalizado, senha);
      navegar(destinoPosLogin, { replace: true });
    } catch (erro) {
      setErroEnvio(mapearMensagemErroLogin(erro));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className={estilos.pagina}>
      <section className={estilos.cartao} aria-labelledby="titulo-login">
        <header className={estilos.cabecalho}>
          <div className={estilos.iconeWrapper} aria-hidden="true">
            <Car size={20} />
          </div>
          <h1 id="titulo-login">Gestão de Carros</h1>
          <p className={estilos.subtitulo}>
            Entre com sua conta para consultar e gerenciar veículos.
          </p>
        </header>

        <form className={estilos.formulario} onSubmit={aoEnviar} noValidate>
          {erroEnvio && (
            <div className={estilos.alertaErro} role="alert">
              {erroEnvio}
            </div>
          )}

          <CampoTexto
            rotulo="E-mail"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="nome@empresa.com"
            value={email}
            onChange={aoAlterarEmail}
            erro={errosCampos.email}
            disabled={enviando}
            required
          />

          <CampoTexto
            rotulo="Senha"
            type="password"
            name="senha"
            autoComplete="current-password"
            placeholder="Digite sua senha"
            value={senha}
            onChange={aoAlterarSenha}
            erro={errosCampos.senha}
            disabled={enviando}
            required
          />

          <Botao type="submit" larguraTotal estaCarregando={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </Botao>
        </form>
      </section>
    </main>
  );
}