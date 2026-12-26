import { useCallback, useEffect, useState } from 'react';
import { extrairRota, type Rota } from '../rota';

const recarregarPagina = () => window.location.reload();

/**
 * Tela do item ↔ página completa (RN74), sem nova chamada à API (RN50): a resposta já traz as duas.
 * "Ver todas as ofertas" cria uma entrada no histórico; voltar e avançar só seguem o endereço.
 */
export function useVerTodas(
  rota: Rota,
  recarregar: () => void = recarregarPagina,
): { mostrarItem: boolean; verTodas: () => void } {
  const [mostrarItem, setMostrarItem] = useState(rota.link !== null);

  useEffect(() => {
    const aoNavegar = () => {
      const { link } = extrairRota(window.location.pathname);
      // Página recarregada em "/f/<filial>" e depois o voltar: o item não veio nesta resposta.
      // Só um carregamento novo (com o seu próprio GET) o traz.
      if (link !== null && link !== rota.link) recarregar();
      else setMostrarItem(link !== null);
    };
    window.addEventListener('popstate', aoNavegar);
    return () => window.removeEventListener('popstate', aoNavegar);
  }, [rota.link, recarregar]);

  const verTodas = useCallback(() => {
    window.history.pushState(null, '', `/f/${rota.codigo}`);
    window.scrollTo(0, 0);
    setMostrarItem(false);
  }, [rota.codigo]);

  return { mostrarItem, verTodas };
}
