import { describe, expect, it } from 'vitest';
import { paginaLinkCategoria, paginaLinkIndisponivel, paginaLinkProduto } from '../../../test/fixtures';
import { lerLink } from '../ler-link';

const produto = { nome: 'Café 500g', precoPromocionalCentavos: 1590 };
const doProduto = (campos: object) => ({
  tipo: 'PRODUTO',
  disponivel: true,
  categorias: [{ nome: 'Mercearia', produtos: [{ ...produto, ...campos }] }],
});

describe('Funcionalidade: Leitura do link na resposta (RN74–RN76)', () => {
  it.each([
    ['produto', paginaLinkProduto],
    ['categoria', paginaLinkCategoria],
    ['item fora do ar', paginaLinkIndisponivel],
  ])('Cenário: Dado o fixture de %s, então o link é aceito como veio', (_nome, montar) => {
    const { link } = montar();
    expect(link).toBeDefined();
    expect(lerLink(link)).toEqual(link);
  });

  it.each<[string, unknown]>([
    ['ausente', undefined],
    ['nulo', null],
    ['texto', 'PRODUTO'],
    ['array', []],
    ['tipo desconhecido', { tipo: 'PANFLETO', disponivel: false }],
    ['disponivel texto', { ...doProduto({}), disponivel: 'true' }],
    ['disponivel sem categorias', { tipo: 'PRODUTO', disponivel: true }],
    ['categorias vazia', { tipo: 'CATEGORIA', disponivel: true, categorias: [] }],
    ['categoria nula', { tipo: 'CATEGORIA', disponivel: true, categorias: [null] }],
    ['categoria sem nome', { tipo: 'CATEGORIA', disponivel: true, categorias: [{ produtos: [produto] }] }],
    ['produtos ausente', { tipo: 'CATEGORIA', disponivel: true, categorias: [{ nome: 'A' }] }],
    [
      'categoria sem produto',
      { tipo: 'CATEGORIA', disponivel: true, categorias: [{ nome: 'A', produtos: [] }] },
    ],
    [
      'link de produto com 2 produtos',
      { tipo: 'PRODUTO', disponivel: true, categorias: [{ nome: 'A', produtos: [produto, produto] }] },
    ],
    ['produto sem nome', doProduto({ nome: undefined })],
    ['preço texto', doProduto({ precoPromocionalCentavos: '15,90' })],
    ['preço original texto', doProduto({ precoOriginalCentavos: '19,90' })],
    ['validade numérica', doProduto({ validoAte: 20261120 })],
    ['descrição objeto', doProduto({ descricao: {} })],
  ])('Cenário: Dado %s, então null (página normal)', (_nome, link) => {
    expect(lerLink(link)).toBeNull();
  });
});
