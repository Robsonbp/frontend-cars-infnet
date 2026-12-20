import { Link } from 'react-router-dom';
import { Eye, LoaderCircle, Pencil, Trash2 } from 'lucide-react';
import {
  formatarDescricaoCarro,
  formatarPotencia,
} from '../utils/formatarCarro.js';
import estilos from './TabelaCarros.module.css';

function obterCaminhoCarro(id) {
  return `/carros/${encodeURIComponent(String(id))}`;
}

function AcoesCarro({
  carro,
  excluindo,
  bloqueioExclusao,
  aoSolicitarExclusao,
  compacto = false,
}) {
  const descricao = formatarDescricaoCarro(carro);
  const caminho = obterCaminhoCarro(carro.id);
  const classeBotao = compacto ? estilos.acaoCompacta : estilos.acaoMobile;

  return (
    <div className={compacto ? estilos.acoesCompactas : estilos.acoesMobile}>
      <Link
        to={caminho}
        className={classeBotao}
        aria-label={`Ver detalhes de ${descricao}`}
        title="Ver detalhes"
      >
        <Eye size={16} aria-hidden="true" />
        {!compacto && <span>Detalhes</span>}
      </Link>

      <Link
        to={`${caminho}/editar`}
        className={classeBotao}
        aria-label={`Editar ${descricao}`}
        title="Editar"
      >
        <Pencil size={16} aria-hidden="true" />
        {!compacto && <span>Editar</span>}
      </Link>

      <button
        type="button"
        className={`${classeBotao} ${estilos.acaoExcluir}`}
        onClick={() => aoSolicitarExclusao?.(carro)}
        disabled={bloqueioExclusao}
        aria-label={`Excluir ${descricao}`}
        aria-busy={excluindo || undefined}
        title="Excluir"
      >
        {excluindo ? (
          <LoaderCircle
            size={16}
            className={estilos.iconeGirando}
            aria-hidden="true"
          />
        ) : (
          <Trash2 size={16} aria-hidden="true" />
        )}
        {!compacto && <span>Excluir</span>}
      </button>
    </div>
  );
}

export function TabelaCarros({
  carros = [],
  estaAtualizando = false,
  idExcluindo = null,
  aoSolicitarExclusao,
}) {
  const classesWrapper = [
    estilos.wrapper,
    estaAtualizando ? estilos.atualizando : '',
  ]
    .filter(Boolean)
    .join(' ');

  const existeExclusaoEmAndamento = idExcluindo != null;

  return (
    <div className={classesWrapper} aria-busy={estaAtualizando || undefined}>
      <ul className={estilos.listaCartoes} aria-label="Lista de carros">
        {carros.map((carro) => (
          <li key={carro.id} className={estilos.cartao}>
            <div className={estilos.cartaoCabecalho}>
              <div className={estilos.identificacao}>
                <span className={estilos.fabricanteCartao}>
                  {carro.fabricante || '—'}
                </span>
                <strong className={estilos.modeloCartao}>
                  {carro.modelo || '—'}
                </strong>
              </div>
              <span className={estilos.anoCartao}>{carro.ano ?? '—'}</span>
            </div>

            <dl className={estilos.detalhesCartao}>
              <div className={estilos.itemDetalhe}>
                <dt className={estilos.rotuloDetalhe}>Cor</dt>
                <dd className={estilos.valorDetalhe}>{carro.cor || '—'}</dd>
              </div>
              <div className={estilos.itemDetalhe}>
                <dt className={estilos.rotuloDetalhe}>Potência</dt>
                <dd className={`${estilos.valorDetalhe} ${estilos.numerico}`}>
                  {formatarPotencia(carro.cavalosDePotencia)}
                </dd>
              </div>
              <div className={estilos.itemDetalhe}>
                <dt className={estilos.rotuloDetalhe}>País</dt>
                <dd className={estilos.valorDetalhe}>{carro.pais || '—'}</dd>
              </div>
            </dl>

            <div className={estilos.rodapeCartao}>
              <AcoesCarro
                carro={carro}
                excluindo={idExcluindo === carro.id}
                bloqueioExclusao={existeExclusaoEmAndamento}
                aoSolicitarExclusao={aoSolicitarExclusao}
              />
            </div>
          </li>
        ))}
      </ul>

      <div className={estilos.containerTabela}>
        <table className={estilos.tabela}>
          <caption className={estilos.somenteLeitor}>
            Lista de carros cadastrados
          </caption>
          <thead>
            <tr>
              <th scope="col">Modelo</th>
              <th scope="col">Fabricante</th>
              <th scope="col" className={estilos.alinharDireita}>
                Ano
              </th>
              <th scope="col">Cor</th>
              <th scope="col" className={estilos.alinharDireita}>
                Potência
              </th>
              <th scope="col">País</th>
              <th scope="col" className={estilos.alinharDireita}>
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {carros.map((carro) => (
              <tr key={carro.id}>
                <td className={estilos.celulaModelo}>{carro.modelo || '—'}</td>
                <td>{carro.fabricante || '—'}</td>
                <td className={`${estilos.alinharDireita} ${estilos.numerico}`}>
                  {carro.ano ?? '—'}
                </td>
                <td>{carro.cor || '—'}</td>
                <td
                  className={`${estilos.alinharDireita} ${estilos.numerico} ${estilos.semQuebra}`}
                >
                  {formatarPotencia(carro.cavalosDePotencia)}
                </td>
                <td>{carro.pais || '—'}</td>
                <td className={estilos.celulaAcoes}>
                  <AcoesCarro
                    carro={carro}
                    excluindo={idExcluindo === carro.id}
                    bloqueioExclusao={existeExclusaoEmAndamento}
                    aoSolicitarExclusao={aoSolicitarExclusao}
                    compacto
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}