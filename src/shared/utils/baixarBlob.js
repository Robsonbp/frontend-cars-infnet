const ATRASO_REVOGACAO_URL_MS = 1000;

function sanitizarNomeArquivo(nomeArquivo) {
  const nomeBase = String(nomeArquivo || '')
    .trim()
    .split(/[\\/]/)
    .pop();

  if (!nomeBase || nomeBase === '.' || nomeBase === '..') {
    return 'arquivo';
  }

  return nomeBase.replace(/["<>:|?*]/g, '_');
}


export function baixarBlob(blob, nomeArquivo = 'arquivo') {
  if (!(blob instanceof Blob)) {
    throw new TypeError(
      'O conteúdo para download deve ser uma instância de Blob.'
    );
  }

  const nomeSeguro = sanitizarNomeArquivo(nomeArquivo);
  const urlObjeto = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = urlObjeto;
  link.download = nomeSeguro;
  link.rel = 'noopener';
  link.style.display = 'none';

  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(urlObjeto), ATRASO_REVOGACAO_URL_MS);
  }
}