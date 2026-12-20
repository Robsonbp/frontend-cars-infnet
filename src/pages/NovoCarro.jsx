import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { FormularioCarro } from '../features/carros/components/FormularioCarro.jsx';
import { useSalvarCarro } from '../features/carros/hooks/useSalvarCarro.js';
import { formatarDescricaoCarro } from '../features/carros/utils/formatarCarro.js';
import estilos from './PaginaFormularioCarro.module.css';

export function NovoCarro() {
  const navegar = useNavigate();

  const salvamento = useSalvarCarro({
    aoConcluir: (carroSalvo) => {
      const caminhoDestino = `/carros/${encodeURIComponent(String(carroSalvo.id))}`;
      navegar(caminhoDestino, {
        replace: true,
        state: {
          aviso: `Carro "${formatarDescricaoCarro(carroSalvo)}" cadastrado com sucesso.`,
        },
      });
    },
  });

  function aoCancelar() {
    navegar('/carros');
  }

  return (
    <section className={estilos.pagina} aria-labelledby="titulo-novo-carro">
      <nav aria-label="Navegação de retorno">
        <Link to="/carros" className={estilos.linkVoltar}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Voltar para carros</span>
        </Link>
      </nav>

      <header className={estilos.cabecalho}>
        <h1 id="titulo-novo-carro">Novo carro</h1>
        <p className={estilos.subtitulo}>
          Preencha os dados abaixo para cadastrar um veículo na frota.
        </p>
      </header>

      <FormularioCarro
        estaSalvando={salvamento.estaSalvando}
        erroServidor={salvamento.erroSalvar}
        aoLimparErroServidor={salvamento.limparErro}
        aoSalvar={salvamento.salvarCarro}
        aoCancelar={aoCancelar}
        rotuloSalvar="Cadastrar carro"
        rotuloSalvando="Cadastrando..."
      />
    </section>
  );
}