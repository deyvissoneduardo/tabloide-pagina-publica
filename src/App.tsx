import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { lerLink, nomeDoItem } from './api/ler-link';
import type { PaginaPublica } from './api/tipos';
import { AvisoIndisponivel } from './componentes/AvisoIndisponivel';
import { Banner } from './componentes/Banner';
import { BotaoVerTodas } from './componentes/BotaoVerTodas';
import { BotaoWhatsapp, ehWhatsappValido } from './componentes/BotaoWhatsapp';
import { BotoesLojasApp } from './componentes/BotoesLojasApp';
import { Cabecalho } from './componentes/Cabecalho';
import { ConteudoFilial } from './componentes/ConteudoFilial';
import { Esqueleto } from './componentes/Esqueleto';
import { ItemDoLink } from './componentes/ItemDoLink';
import { NaoEncontrada } from './componentes/NaoEncontrada';
import { SemConexao } from './componentes/SemConexao';
import { usePagina } from './hooks/use-pagina';
import { useVerTodas } from './hooks/use-ver-todas';
import { extrairOrigem, limparOrigemDaUrl, type Origem } from './origem';
import { ehInicio, ehPrivacidade, ehTermos, extrairRota, type Rota } from './rota';
import { aplicarTema } from './tema/aplicar-tema';

/** A landing tem chunk e CSS próprios: não pesa no orçamento de quem abre o QR Code. */
const Landing = lazy(() => import('./componentes/Landing'));
/** Documentos legais (LGPD): chunks próprios, fora do orçamento da página da filial. */
const Privacidade = lazy(() => import('./componentes/Privacidade'));
const Termos = lazy(() => import('./componentes/Termos'));

interface PropsPagina {
  pagina: PaginaPublica;
  /** `codigo` nunca é null aqui: sem código válido o estado é 'nao-encontrada' (usePagina). */
  rota: Rota;
  /** Repassada aos cliques (WhatsApp e lojas): os do lojista vindo do painel não contam (RN64/RN70/RN50). */
  origem: Origem | undefined;
  /** false depois de "Ver todas as ofertas" (RN74); o voltar do navegador devolve true. */
  mostrarItem: boolean;
  aoVerTodas: () => void;
}

function Pagina({ pagina, rota, origem, mostrarItem, aoVerTodas }: PropsPagina) {
  const { codigo } = rota;
  const { lojista, filial, aparencia } = pagina;
  // D9: whatsapp mal formado só esconde o botão; a página segue normal.
  const whatsapp = codigo !== null && ehWhatsappValido(filial.whatsapp) ? filial.whatsapp : null;

  // RN74–RN76: sem link, ou com ele mal formado, é a página normal da filial.
  const link = rota.link === null ? null : lerLink(pagina.link);
  const itemDisponivel = link?.disponivel ? link : null;
  const item = mostrarItem ? itemDisponivel : null;
  const nomeItem = itemDisponivel && nomeDoItem(itemDisponivel);
  const titulo = `${lojista.nome} — ${item && nomeItem ? nomeItem : filial.nome}`;

  // Antes da pintura: as cores do lojista já aparecem no primeiro quadro.
  useLayoutEffect(() => {
    aplicarTema(aparencia.cores);
    document.title = titulo;
  }, [aparencia.cores, titulo]);

  // Ao trocar de tela, o botão tocado some: o foco vai para o conteúdo novo, sem mexer na rolagem.
  const conteudo = useRef<HTMLElement>(null);
  const telaAnterior = useRef(mostrarItem);
  useEffect(() => {
    if (telaAnterior.current === mostrarItem) return;
    telaAnterior.current = mostrarItem;
    conteudo.current?.focus({ preventScroll: true });
  }, [mostrarItem]);

  return (
    <>
      {/* A API já decidiu o banner (T2: null se desligado ou com panfleto); o cliente só o mostra. */}
      {aparencia.banner ? (
        <Banner banner={aparencia.banner} nomeLojista={lojista.nome} />
      ) : (
        <Cabecalho lojista={lojista} />
      )}
      <main
        ref={conteudo}
        className={whatsapp ? 'conteudo conteudo--com-whatsapp' : 'conteudo'}
        {...(nomeItem && { tabIndex: -1, 'aria-label': item ? nomeItem : 'Todas as ofertas' })}
      >
        {link?.disponivel === false && <AvisoIndisponivel tipo={link.tipo} />}
        {/* Aplicativo do lojista (RN69), também com o panfleto em exibição (RN44). */}
        {codigo !== null && <BotoesLojasApp lojasApp={lojista.lojasApp} codigo={codigo} origem={origem} />}
        {item ? (
          <>
            <ItemDoLink item={item} exibirNomeCategoria={aparencia.exibirNomeCategoria} />
            <BotaoVerTodas aoVerTodas={aoVerTodas} />
          </>
        ) : (
          <ConteudoFilial pagina={pagina} />
        )}
        {/* Transparência (LGPD, art. 9º): a política fica a um toque de quem abre o QR Code.
            Dentro do <main> para herdar o espaço reservado ao botão de WhatsApp. */}
        <footer className="rodape">
          Esta página não usa cookies · <a href="/privacidade">Política de Privacidade</a>
        </footer>
      </main>
      {/* Contato da filial (RN63), também com o panfleto em exibição (D8). */}
      {whatsapp && codigo !== null && <BotaoWhatsapp whatsapp={whatsapp} codigo={codigo} origem={origem} />}
    </>
  );
}

function PaginaFilial() {
  // Lida uma vez: "Ver todas as ofertas" troca o endereço e não pode disparar outra busca (RN50).
  const [rota] = useState(() => extrairRota(window.location.pathname));
  // Lida uma vez, antes do primeiro fetch: limpar a URL depois não muda o valor usado na busca.
  const [origem] = useState(() => extrairOrigem(window.location.search));
  const { estado, tentarDeNovo } = usePagina(rota.codigo, origem, rota.link);
  const { mostrarItem, verTodas } = useVerTodas(rota);
  useEffect(limparOrigemDaUrl, []);
  switch (estado.tipo) {
    case 'carregando':
      return <Esqueleto />;
    case 'nao-encontrada':
      return <NaoEncontrada />;
    case 'sem-conexao':
      return <SemConexao aoTentarDeNovo={tentarDeNovo} />;
    case 'ok':
      return (
        <Pagina
          pagina={estado.pagina}
          rota={rota}
          origem={origem}
          mostrarItem={mostrarItem}
          aoVerTodas={verTodas}
        />
      );
  }
}

export default function App() {
  if (ehInicio(window.location.pathname)) {
    return (
      <Suspense fallback={null}>
        <Landing />
      </Suspense>
    );
  }
  if (ehPrivacidade(window.location.pathname)) {
    return (
      <Suspense fallback={null}>
        <Privacidade />
      </Suspense>
    );
  }
  if (ehTermos(window.location.pathname)) {
    return (
      <Suspense fallback={null}>
        <Termos />
      </Suspense>
    );
  }
  return <PaginaFilial />;
}
