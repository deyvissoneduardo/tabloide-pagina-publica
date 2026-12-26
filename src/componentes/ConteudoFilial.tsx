import { lazy, Suspense } from 'react';
import type { PaginaPublica } from '../api/tipos';
import { AreaPanfleto } from './AreaPanfleto';
import { Esqueleto } from './Esqueleto';
import { PaginaMontada } from './PaginaMontada';
import { PanfletoImagem } from './PanfletoImagem';

/** pdf.js só é baixado quando o panfleto é PDF (orçamento do bundle inicial, R7/R8). */
const PanfletoPdf = lazy(() => import('./PanfletoPdf'));

interface Props {
  pagina: PaginaPublica;
}

/** Miolo da página da filial. A API já aplicou a regra de exibição (plano §4.8, T2): decide só por panfleto != null. */
export function ConteudoFilial({ pagina }: Props) {
  const { panfleto, estrutura, aparencia } = pagina;
  if (panfleto === null) {
    return (
      <PaginaMontada categorias={estrutura.categorias} exibirNomeCategoria={aparencia.exibirNomeCategoria} />
    );
  }
  if (panfleto.tipo !== 'PDF') return <PanfletoImagem panfleto={panfleto} />;
  return (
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
  );
}
