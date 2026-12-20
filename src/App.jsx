import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './features/usuarios/context/AuthProvider.jsx';
import { RotaProtegida } from './features/usuarios/components/RotaProtegida.jsx';
import { LayoutAutenticado } from './pages/LayoutAutenticado.jsx';
import { Login } from './pages/Login.jsx';
import { ListagemCarros } from './pages/ListagemCarros.jsx';
import { NovoCarro } from './pages/NovoCarro.jsx';
import { EditarCarro } from './pages/EditarCarro.jsx';
import { DetalhesCarro } from './pages/DetalhesCarro.jsx';


export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          element={
            <RotaProtegida>
              <LayoutAutenticado />
            </RotaProtegida>
          }
        >
          <Route path="/carros" element={<ListagemCarros />} />
          <Route path="/carros/novo" element={<NovoCarro />} />
          <Route path="/carros/:id" element={<DetalhesCarro />} />
          <Route path="/carros/:id/editar" element={<EditarCarro />} />
        </Route>

        <Route path="/" element={<Navigate to="/carros" replace />} />
        <Route path="*" element={<Navigate to="/carros" replace />} />
      </Routes>
    </AuthProvider>
  );
}