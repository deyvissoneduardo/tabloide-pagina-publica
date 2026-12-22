import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import type { PaginaPublica } from './api/tipos';
import { AreaPanfleto } from './componentes/AreaPanfleto';
import { Banner } from './componentes/Banner';
import { BotaoWhatsapp, ehWhatsappValido } from './componentes/BotaoWhatsapp';
import { BotoesLojasApp } from './componentes/BotoesLojasApp';
import { Cabecalho } from './componentes/Cabecalho';
import { Esqueleto } from './componentes/Esqueleto';
import { NaoEncontrada } from './componentes/NaoEncontrada';
import { PaginaMontada } from './componentes/PaginaMontada';
import { PanfletoImagem } from './componentes/PanfletoImagem';
import { SemConexao } from './componentes/SemConexao';
import { usePagina } from './hooks/use-pagina';
import { extrairOrigem, limparOrigemDaUrl, type Origem } from './origem';
import { ehInicio, ehPrivacidade, ehTermos, extrairCodigo } from './rota';
import { aplicarTema } from './tema/aplicar-tema';

/** pdf.js só é baixado quando o panfleto é PDF (orçamento do bundle inicial, R7/R8). */
const PanfletoPdf = lazy(() => import('./componentes/PanfletoPdf'));
/** A landing tem chunk e CSS próprios: não pesa no orçamento de quem abre o QR Code. */
const Landing = lazy(() => import('./componentes/Landing'));
/** Documentos legais (LGPD): chunks próprios, fora do orçamento da página da filial. */
const Privacidade = lazy(() => import('./componentes/Privacidade'));
const Termos = lazy(() => import('./componentes/Termos'));

interface PropsPagina {
  pagina: PaginaPublica;
  /** Nunca null aqui: sem código válido o estado é 'nao-encontrada' (usePagina). */
  codigo: string | null;
  /** Repassada aos cliques (WhatsApp e lojas): os do lojista vindo do painel não contam (RN64/RN70/RN50). */
  origem: Origem | undefined;
}

function Pagina({ pagina, codigo, origem }: PropsPagina) {
  const { lojista, filial, panfleto, aparencia } = pagina;
  // D9: whatsapp mal formado só esconde o botão; a página segue normal.
  const whatsapp = codigo !== null && ehWhatsappValido(filial.whatsapp) ? filial.whatsapp : null;

  // Antes da pintura: as cores do lojista já aparecem no primeiro quadro.
  useLayoutEffect(() => {
    aplicarTema(aparencia.cores);
    document.title = `${lojista.nome} — ${filial.nome}`;
  }, [aparencia.cores, lojista.nome, filial.nome]);

  return (
    <>
      {/* A API já decidiu o banner (T2: null se desligado ou com panfleto); o cliente só o mostra. */}
      {aparencia.banner ? (
        <Banner banner={aparencia.banner} nomeLojista={lojista.nome} />
      ) : (
        <Cabecalho lojista={lojista} />
      )}
      <main className={whatsapp ? 'conteudo conteudo--com-whatsapp' : 'conteudo'}>
        {/* Aplicativo do lojista (RN69), também com o panfleto em exibição (RN44). */}
        {codigo !== null && <BotoesLojasApp lojasApp={lojista.lojasApp} codigo={codigo} origem={origem} />}
        {/* A API já aplicou a regra de exibição (plano §4.8, T2): decide só por panfleto != null. */}
        {panfleto === null ? (
          <PaginaMontada
            categorias={pagina.estrutura.categorias}
            exibirNomeCategoria={aparencia.exibirNomeCategoria}
          />
        ) : panfleto.tipo === 'PDF' ? (
          <Suspense
            fallback={
              <section className="panfleto">
                <AreaPanfleto panfleto={panfleto}>
                  <Esqueleto variante="bloco" rotulo="Carregando panfleto" />
                </AreaPanfleto>
              </section>
            }
          >
            <PanfletoPdf panfleto={panfleto} />
          </Suspense>
        ) : (
          <PanfletoImagem panfleto={panfleto} />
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
  const codigo = extrairCodigo(window.location.pathname);
  // Lida uma vez, antes do primeiro fetch: limpar a URL depois não muda o valor usado na busca.
  const [origem] = useState(() => extrairOrigem(window.location.search));
  const { estado, tentarDeNovo } = usePagina(codigo, origem);
  useEffect(limparOrigemDaUrl, []);
  switch (estado.tipo) {
    case 'carregando':
      return <Esqueleto />;
    case 'nao-encontrada':
      return <NaoEncontrada />;
    case 'sem-conexao':
      return <SemConexao aoTentarDeNovo={tentarDeNovo} />;
    case 'ok':
      return <Pagina pagina={estado.pagina} codigo={codigo} origem={origem} />;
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
