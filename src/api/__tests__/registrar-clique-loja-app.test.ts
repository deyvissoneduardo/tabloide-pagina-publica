import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registrarCliqueLojaApp } from '../registrar-clique-loja-app';

const URL_CLIQUE = `${import.meta.env.VITE_API_URL}/publico/filiais/k7Qm2xPa/cliques-loja-app`;

/** jsdom não tem sendBeacon: define só durante o cenário. */
function definirBeacon(beacon: unknown) {
  Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true, writable: true });
}

describe('Funcionalidade: Contagem de cliques nas lojas de aplicativos (RN70)', () => {
  let fetchFalso: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchFalso = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchFalso);
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'sendBeacon');
  });

  it.each(['android', 'ios'] as const)(
    'Cenário: Dado a loja %s, então o beacon vai para a rota dela, sem corpo e sem fetch',
    (loja) => {
      const beacon = vi.fn().mockReturnValue(true);
      definirBeacon(beacon);
      registrarCliqueLojaApp('k7Qm2xPa', loja);
      expect(beacon).toHaveBeenCalledExactlyOnceWith(`${URL_CLIQUE}/${loja}`);
      expect(fetchFalso).not.toHaveBeenCalled();
    },
  );

  it('Cenário: Dado sem sendBeacon e origem painel, então usa fetch POST com keepalive e ?origem=painel (RN50)', () => {
    definirBeacon(undefined);
    registrarCliqueLojaApp('k7Qm2xPa', 'ios', 'painel');
    expect(fetchFalso).toHaveBeenCalledExactlyOnceWith(`${URL_CLIQUE}/ios?origem=painel`, {
      method: 'POST',
      keepalive: true,
      mode: 'no-cors',
    });
  });

  it('Cenário: Dado sendBeacon lançando, então nada é lançado', () => {
    definirBeacon(
      vi.fn(() => {
        throw new TypeError('Illegal invocation');
      }),
    );
    expect(() => registrarCliqueLojaApp('k7Qm2xPa', 'android')).not.toThrow();
  });
});
