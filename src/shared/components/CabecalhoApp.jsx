import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, LogOut } from 'lucide-react';
import { Botao } from './Botao.jsx';
import estilos from './CabecalhoApp.module.css';

function obterIniciais(nome) {
  const partes = String(nome || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (partes.length === 0) {
    return 'U';
  }

  if (partes.length === 1) {
    return partes[0].slice(0, 2).toUpperCase();
  }

  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

function obterUrlAvatarSegura(url) {
  const texto = String(url || '').trim();
  return texto.startsWith('https://') || texto.startsWith('http://')
    ? texto
    : '';
}

export function CabecalhoApp({ usuario, aoSair }) {
  const [urlAvatarComErro, setUrlAvatarComErro] = useState(null);

  const nomeUsuario = usuario?.nome?.trim() || 'Usuário';
  const cargoUsuario = usuario?.cargo?.trim() || '';
  const urlAvatar = obterUrlAvatarSegura(usuario?.avatar);
  const mostrarImagemAvatar =
    Boolean(urlAvatar) && urlAvatar !== urlAvatarComErro;

  return (
    <header className={estilos.cabecalho}>
      <div className={estilos.conteudo}>
        <Link to="/carros" className={estilos.marca}>
          <span className={estilos.iconeMarca} aria-hidden="true">
            <Car size={20} />
          </span>
          <span className={estilos.nomeSistema}>Gestão de Carros</span>
        </Link>

        <div className={estilos.areaUsuario}>
          <div className={estilos.perfil}>
            {mostrarImagemAvatar ? (
              <img
                src={urlAvatar}
                alt=""
                className={estilos.avatar}
                referrerPolicy="no-referrer"
                onError={() => setUrlAvatarComErro(urlAvatar)}
              />
            ) : (
              <span className={estilos.avatarFallback} aria-hidden="true">
                {obterIniciais(nomeUsuario)}
              </span>
            )}

            <div className={estilos.dadosUsuario}>
              <span className={estilos.nomeUsuario}>{nomeUsuario}</span>
              {cargoUsuario && (
                <span className={estilos.cargoUsuario}>{cargoUsuario}</span>
              )}
            </div>
          </div>

          <Botao
            variante="secundario"
            onClick={aoSair}
            aria-label="Sair da conta"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sair</span>
          </Botao>
        </div>
      </div>
    </header>
  );
}