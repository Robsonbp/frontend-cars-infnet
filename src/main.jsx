import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ErroHttp } from './shared/services/clienteHttp.js';
import './shared/styles/tokens.css';
import './shared/styles/global.css';
import App from './App.jsx'

function deveTentarNovamente(quantidadeTentativas, erro) {
  return (
    erro instanceof ErroHttp &&
    erro.status >= 500 &&
    quantidadeTentativas < 1
  );
}

const clienteConsulta = new QueryClient({
  defaultOptions: {
    queries: {
      retry: deveTentarNovamente,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={clienteConsulta}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
