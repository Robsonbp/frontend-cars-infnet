export function formatarDescricaoCarro(carro) {
  if (!carro) {
    return '';
  }

  return (
    [carro.fabricante, carro.modelo, carro.ano].filter(Boolean).join(' ') ||
    `carro ${carro.id}`
  );
}

export function formatarPotencia(cavalos) {
  if (cavalos == null || cavalos === '') {
    return '—';
  }

  return `${cavalos} cv`;
}