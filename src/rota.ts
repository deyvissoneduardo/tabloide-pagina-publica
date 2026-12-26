/** Mesmo formato da API (api/src/modules/publico/domain/codigo-publico.ts): 8 caracteres, sem 0 1 i l o I O. */
export const CODIGO_PUBLICO_REGEX = /^[23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/;

const ROTA_FILIAL = /^\/f\/([^/]+)\/?$/;
const ROTA_LINK = /^(\/f\/[^/]+)\/([^/]+)\/?$/;

/** "/f/k7Qm2xPa" ou "/f/k7Qm2xPa/" → "k7Qm2xPa"; qualquer outra coisa → null. */
export function extrairCodigo(pathname: string): string | null {
  const codigo = ROTA_FILIAL.exec(pathname)?.[1];
  if (codigo === undefined || !CODIGO_PUBLICO_REGEX.test(codigo)) return null;
  return codigo;
}

export interface Rota {
  /** null = fora do formato: "Página não encontrada", sem chamar a API. */
  codigo: string | null;
  /** Código do link de um produto ou categoria (RN74); null em "/f/<filial>". */
  link: string | null;
}

/** "/f/<filial>" ou "/f/<filial>/<link>", com ou sem barra final. Os dois códigos têm o mesmo formato. */
export function extrairRota(pathname: string): Rota {
  const [, filial, link] = ROTA_LINK.exec(pathname) ?? [];
  if (filial === undefined || link === undefined) return { codigo: extrairCodigo(pathname), link: null };
  const codigo = extrairCodigo(filial);
  if (codigo === null || !CODIGO_PUBLICO_REGEX.test(link)) return { codigo: null, link: null };
  return { codigo, link };
}

/** "/" (ou "") é a landing institucional do Tabloide Digital; o resto segue para a página da filial. */
export function ehInicio(pathname: string): boolean {
  return pathname === '/' || pathname === '';
}

/** "/privacidade" (com ou sem barra final) é a Política de Privacidade; não chama a API. */
export function ehPrivacidade(pathname: string): boolean {
  return pathname === '/privacidade' || pathname === '/privacidade/';
}

/** "/termos" (com ou sem barra final) são os Termos de Uso; não chama a API. */
export function ehTermos(pathname: string): boolean {
  return pathname === '/termos' || pathname === '/termos/';
}
