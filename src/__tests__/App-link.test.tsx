import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  paginaBannerFoto,
  paginaLinkCategoria,
  paginaLinkIndisponivel,
  paginaLinkProduto,
  paginaLojasApp,
  paginaPanfletoImagem,
  paginaPanfletoPdf,
  paginaWhatsapp,
  respostaJson,
} from '../../test/fixtures';
import type { PaginaPublica } from '../api/tipos';
import App from '../App';

vi.mock('../componentes/PanfletoPdf', () => ({ default: () => <p>Panfleto em PDF</p> }));

const FILIAL = '/f/k7Qm2xPa';
const LINK = `${FILIAL}/Zx9Rt4Wb`;
const API = `${import.meta.env.VITE_API_URL}/publico/filiais/k7Qm2xPa`;
const AVISO_PRODUTO = 'Esta oferta não está mais disponível. Veja as ofertas de hoje.';
const AVISO_CATEGORIA = 'Esta categoria não tem ofertas no momento. Veja as outras ofertas.';

let fetchFalso: ReturnType<typeof vi.fn>;
let rolar: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchFalso = vi.fn();
  rolar = vi.fn();
  vi.stubGlobal('fetch', fetchFalso);
  vi.stubGlobal('scrollTo', rolar);
});

function abrir(pagina: PaginaPublica, caminho = LINK) {
  fetchFalso.mockImplementation(() => Promise.resolve(respostaJson(pagina)));
  window.history.replaceState(null, '', caminho);
  return render(<App />);
}

/** Resposta de `base` (página normal, panfleto…) com o `link` de outro fixture. */
const comLink = (base: PaginaPublica, link: PaginaPublica['link']): PaginaPublica => ({ ...base, link });

const verTodas = () => screen.findByRole('button', { name: 'Ver todas as ofertas' });
const endereco = () => `${window.location.pathname}${window.location.search}`;

async function navegar(acao: () => void) {
  const chegou = new Promise((resolver) => window.addEventListener('popstate', resolver, { once: true }));
  await act(async () => {
    acao();
    await chegou;
  });
}

describe('Funcionalidade: Página do link de produto ou categoria (RN74)', () => {
  it('Cenário: Dado o link de um produto, então topo, só o produto, botão, WhatsApp, rodapé e título da aba', async () => {
    const { container } = abrir(paginaLinkProduto());
    expect(await verTodas()).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Mercado Bom Preço' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Banana prata']);
    expect(container.querySelector('.categoria__nome')).toBeNull();
    expect(screen.getByRole('link', { name: 'Conversar no WhatsApp' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Política de Privacidade' })).toBeInTheDocument();
    expect(document.title).toBe('Mercado Bom Preço — Banana prata');
    expect(fetchFalso.mock.calls.map(([url]) => url)).toEqual([`${API}?link=Zx9Rt4Wb`]);
  });

  it('Cenário: Dado o link de uma categoria, então nome, contador e a grade só com os produtos dela', async () => {
    const { container } = abrir(paginaLinkCategoria());
    await verTodas();
    expect(screen.getByRole('heading', { level: 2, name: 'Hortifrúti' })).toBeInTheDocument();
    expect(screen.getByText('3 ofertas')).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Ofertas' })).getAllByRole('listitem')).toHaveLength(3);
    expect(container.querySelector('.categoria__produtos')).toBeNull();
    expect(document.title).toBe('Mercado Bom Preço — Hortifrúti');
  });

  it('Cenário: Dado o nome das categorias escondido (RN47), então só a grade', async () => {
    const pagina = paginaLinkCategoria();
    pagina.aparencia.exibirNomeCategoria = false;
    abrir(pagina);
    await verTodas();
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
    expect(screen.queryByText('3 ofertas')).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('Cenário: Dado banner e lojas de aplicativos, então aparecem também na tela do item', async () => {
    const pagina = comLink(paginaBannerFoto(), paginaLinkProduto().link);
    pagina.lojista.lojasApp = paginaLojasApp().lojista.lojasApp;
    const { container } = abrir(pagina);
    await verTodas();
    expect(container.querySelector('header')).toHaveClass('banner');
    expect(screen.getByRole('link', { name: 'Baixar no Google Play' })).toBeInTheDocument();
  });

  it.each([
    ['produto', paginaLinkProduto, 'imagem', paginaPanfletoImagem],
    ['categoria', paginaLinkCategoria, 'imagem', paginaPanfletoImagem],
    ['produto', paginaLinkProduto, 'PDF', paginaPanfletoPdf],
    ['categoria', paginaLinkCategoria, 'PDF', paginaPanfletoPdf],
  ])(
    'Cenário: Dado link de %s e panfleto em %s (RN44), então o item aparece e o botão leva ao panfleto',
    async (_tipo, montarLink, formato, montarPanfleto) => {
      const { container } = abrir(comLink(montarPanfleto(), montarLink().link));
      const botao = await verTodas();
      const temPanfleto = () =>
        formato === 'PDF'
          ? screen.queryByText('Panfleto em PDF') !== null
          : container.querySelector('.panfleto__imagem') !== null;
      expect(screen.getByRole('heading', { level: 3, name: 'Banana prata' })).toBeInTheDocument();
      expect(container.querySelector('header')).toHaveClass('cabecalho');
      expect(temPanfleto()).toBe(false);

      await userEvent.click(botao);

      await waitFor(() => expect(temPanfleto()).toBe(true));
      expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
      expect(fetchFalso).toHaveBeenCalledTimes(1);
    },
  );
});

describe('Funcionalidade: "Ver todas as ofertas" e histórico, com 1 só GET (RN74, RN50)', () => {
  it.each([
    ['sem origem', LINK, `${API}?link=Zx9Rt4Wb`],
    ['com ?origem=painel', `${LINK}?origem=painel`, `${API}?link=Zx9Rt4Wb&origem=painel`],
  ])(
    'Cenário: Dado o link %s, quando toco, volto e avanço, então troca tela, endereço e foco',
    async (_n, caminho, url) => {
      const { container, rerender } = abrir(paginaLinkProduto(), caminho);
      const botao = await verTodas();
      expect(endereco()).toBe(LINK);
      expect(document.body).toHaveFocus();

      await userEvent.click(botao);
      expect(endereco()).toBe(FILIAL);
      expect(screen.getByRole('heading', { level: 2, name: 'Bebidas' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Ver todas as ofertas' })).not.toBeInTheDocument();
      expect(document.title).toBe('Mercado Bom Preço — Centro');
      expect(rolar).toHaveBeenCalledExactlyOnceWith(0, 0);
      expect(container.querySelector('main')).toHaveFocus();
      expect(screen.getByRole('main', { name: 'Todas as ofertas' })).toBeInTheDocument();

      await navegar(() => window.history.back());
      expect(endereco()).toBe(LINK);
      expect(await verTodas()).toBeInTheDocument();
      expect(document.title).toBe('Mercado Bom Preço — Banana prata');
      expect(screen.getByRole('main', { name: 'Banana prata' })).toHaveFocus();
      expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();

      await navegar(() => window.history.forward());
      expect(endereco()).toBe(FILIAL);
      expect(screen.getByRole('heading', { level: 2, name: 'Bebidas' })).toBeInTheDocument();
      expect(rolar).toHaveBeenCalledTimes(1);

      rerender(<App />);
      expect(fetchFalso.mock.calls.map(([chamada]) => chamada)).toEqual([url]);
    },
  );

  it('Cenário: Dado falha de conexão no link, quando toco em "Tentar de novo", então a nova chamada também leva o link', async () => {
    fetchFalso.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    fetchFalso.mockResolvedValueOnce(respostaJson(paginaLinkProduto()));
    window.history.replaceState(null, '', LINK);
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await verTodas()).toBeInTheDocument();
    expect(fetchFalso.mock.calls.map(([url]) => url)).toEqual([
      `${API}?link=Zx9Rt4Wb`,
      `${API}?link=Zx9Rt4Wb`,
    ]);
  });
});

describe('Funcionalidade: Item fora do ar (RN75)', () => {
  it.each([
    ['PRODUTO' as const, AVISO_PRODUTO],
    ['CATEGORIA' as const, AVISO_CATEGORIA],
  ])('Cenário: Dado %s fora do ar, então o aviso e a página normal abaixo', async (tipo, texto) => {
    const { container } = abrir({ ...paginaLinkIndisponivel(), link: { tipo, disponivel: false } });
    expect(await screen.findByText(texto)).toHaveAttribute('role', 'status');
    expect(container.querySelector('main')?.firstElementChild).toHaveTextContent(texto);
    expect(screen.getByRole('heading', { level: 2, name: 'Bebidas' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ver todas as ofertas' })).not.toBeInTheDocument();
    expect(document.title).toBe('Mercado Bom Preço — Centro');
    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['imagem', paginaPanfletoImagem],
    ['PDF', paginaPanfletoPdf],
  ])('Cenário: Dado panfleto em %s, então o aviso aparece acima dele', async (formato, montar) => {
    const { container } = abrir(comLink(montar(), paginaLinkIndisponivel().link));
    expect(await screen.findByText(AVISO_PRODUTO)).toBeInTheDocument();
    if (formato === 'PDF') expect(await screen.findByText('Panfleto em PDF')).toBeInTheDocument();
    else expect(container.querySelector('.panfleto__imagem')).not.toBeNull();
  });
});

describe('Funcionalidade: Link sem efeito mostra a página normal (RN76)', () => {
  it.each<[string, unknown]>([
    ['ausente', undefined],
    ['mal formado', { tipo: 'PRODUTO', disponivel: true, categorias: [{ nome: 'A', produtos: 'x' }] }],
  ])('Cenário: Dado link %s, então o HTML é idêntico ao da página da filial', async (_nome, link) => {
    const normal = abrir(paginaWhatsapp(), FILIAL);
    await screen.findByRole('link', { name: 'Conversar no WhatsApp' });
    const esperado = normal.container.innerHTML;
    normal.unmount();

    const { container } = abrir({ ...paginaWhatsapp(), link: link as PaginaPublica['link'] });
    await screen.findByRole('link', { name: 'Conversar no WhatsApp' });
    expect(container.innerHTML).toBe(esperado);
    expect(document.title).toBe('Mercado Bom Preço — Centro');
  });

  it('Cenário: Dado "/f/<filial>" sem código de link, então um link na resposta é ignorado', async () => {
    abrir(paginaLinkIndisponivel(), FILIAL);
    await screen.findByRole('heading', { level: 1 });
    expect(screen.queryByText(AVISO_PRODUTO)).not.toBeInTheDocument();
  });
});

describe('Funcionalidade: Página não encontrada (RN35, RN80)', () => {
  it.each([FILIAL, LINK])('Cenário: Dado 404 em "%s", então "Página não encontrada"', async (caminho) => {
    fetchFalso.mockResolvedValue(respostaJson({}, 404));
    window.history.replaceState(null, '', caminho);
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument();
  });

  it.each([`${FILIAL}/extra`, `${LINK}/Zx9Rt4Wb`])(
    'Cenário: Dado "%s", então "Página não encontrada" sem chamar a API',
    (caminho) => {
      window.history.replaceState(null, '', caminho);
      render(<App />);
      expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument();
      expect(fetchFalso).not.toHaveBeenCalled();
    },
  );
});
