import { Outlet } from 'react-router-dom';
import { useAuth } from '../features/usuarios/context/useAuth.js';
import { CabecalhoApp } from '../shared/components/CabecalhoApp.jsx';
import estilos from './LayoutAutenticado.module.css';

export function LayoutAutenticado() {
  const { usuario, sair } = useAuth();

  return (
    <div className={estilos.pagina}>
      <CabecalhoApp usuario={usuario} aoSair={sair} />
      <main className={estilos.conteudo}>
        <Outlet />
      </main>
    </div>
  );
}