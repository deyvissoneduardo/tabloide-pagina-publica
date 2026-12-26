import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { extrairRota } from '../../rota';
import { useVerTodas } from '../use-ver-todas';

const ITEM = '/f/k7Qm2xPa/Zx9Rt4Wb';

function navegar(caminho: string) {
  act(() => {
    window.history.replaceState(null, '', caminho);
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
}

function montar(caminho: string) {
  window.history.replaceState(null, '', caminho);
  const recarregar = vi.fn();
  const rota = extrairRota(caminho);
  return { recarregar, ...renderHook(() => useVerTodas(rota, recarregar)) };
}

describe('Funcionalidade: Histórico da tela do item (RN74)', () => {
  it('Cenário: Dado a página carregada no link, quando volto e avanço, então segue o endereço sem recarregar', () => {
    const { result, recarregar } = montar(ITEM);
    expect(result.current.mostrarItem).toBe(true);
    navegar('/f/k7Qm2xPa');
    expect(result.current.mostrarItem).toBe(false);
    navegar(ITEM);
    expect(result.current.mostrarItem).toBe(true);
    expect(recarregar).not.toHaveBeenCalled();
  });

  it('Cenário: Dado a página carregada em "/f/<filial>", quando o voltar leva ao link, então recarrega (o item não veio)', () => {
    const { result, recarregar } = montar('/f/k7Qm2xPa');
    navegar(ITEM);
    expect(recarregar).toHaveBeenCalledOnce();
    expect(result.current.mostrarItem).toBe(false);
  });

  it('Cenário: Dado o hook desmontado, quando volto, então nada acontece', () => {
    const { recarregar, unmount } = montar('/f/k7Qm2xPa');
    unmount();
    navegar(ITEM);
    expect(recarregar).not.toHaveBeenCalled();
  });
});
