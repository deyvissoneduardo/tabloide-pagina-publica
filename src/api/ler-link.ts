import type { CategoriaPublica, LinkPublico, ProdutoPublico } from './tipos';

const ehObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null;

const textoOuAusente = (valor: unknown): boolean => valor === undefined || typeof valor === 'string';

function ehProduto(valor: unknown): valor is ProdutoPublico {
  return (
    ehObjeto(valor) &&
    typeof valor.nome === 'string' &&
    typeof valor.precoPromocionalCentavos === 'number' &&
    (valor.precoOriginalCentavos === undefined || typeof valor.precoOriginalCentavos === 'number') &&
    [valor.quantidade, valor.descricao, valor.observacao, valor.fotoUrl, valor.validoAte].every(
      textoOuAusente,
    )
  );
}

function ehCategoria(valor: unknown): valor is CategoriaPublica {
  return (
    ehObjeto(valor) &&
    typeof valor.nome === 'string' &&
    Array.isArray(valor.produtos) &&
    valor.produtos.length > 0 &&
    valor.produtos.every(ehProduto)
  );
}

/**
 * Campo opcional da resposta: ausente ou mal formado → null, e a página normal aparece (RN76).
 * Confere tudo o que a tela do item desenha, para um erro aqui nunca derrubar a página.
 */
export function lerLink(link: unknown): LinkPublico | null {
  if (!ehObjeto(link)) return null;
  const { tipo, disponivel, categorias } = link;
  if (tipo !== 'PRODUTO' && tipo !== 'CATEGORIA') return null;
  if (disponivel === false) return { tipo, disponivel };
  if (disponivel !== true || !Array.isArray(categorias) || categorias.length !== 1) return null;
  if (!categorias.every(ehCategoria)) return null;
  if (tipo === 'PRODUTO' && categorias[0]?.produtos.length !== 1) return null;
  return { tipo, disponivel, categorias };
}

export type ItemDisponivel = Extract<LinkPublico, { disponivel: true }>;

/** Nome do produto ou da categoria, para o título da aba. */
export function nomeDoItem({ tipo, categorias }: ItemDisponivel): string | undefined {
  return tipo === 'PRODUTO' ? categorias[0]?.produtos[0]?.nome : categorias[0]?.nome;
}
