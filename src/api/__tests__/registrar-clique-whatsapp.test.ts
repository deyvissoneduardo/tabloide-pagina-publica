import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { linkWhatsapp, registrarCliqueWhatsapp } from '../registrar-clique-whatsapp';

const URL_CLIQUE = `${import.meta.env.VITE_API_URL}/publico/filiais/k7Qm2xPa/cliques-whatsapp`;

/** jsdom não tem sendBeacon: define só durante o cenário. */
function definirBeacon(beacon: unknown) {
  Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true, writable: true });
}

describe('Funcionalidade: Link do WhatsApp da filial (RN63)', () => {
  it.each([
    ['Olá!\nTudo bem?', 'Ol%C3%A1!%0ATudo%20bem%3F'],
    ['Arroz & feijão #1', 'Arroz%20%26%20feij%C3%A3o%20%231'],
    ['Oi 😀', 'Oi%20%F0%9F%98%80'],
  ])('Cenário: Dado a mensagem %j, então o texto vai codificado', (mensagem, codificada) => {
    expect(linkWhatsapp('5511987654321', mensagem)).toBe(`https://wa.me/5511987654321?text=${codificada}`);
  });
});

describe('Funcionalidade: Contagem de cliques no WhatsApp (RN64)', () => {
  let fetchFalso: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchFalso = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchFalso);
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'sendBeacon');
  });

  it('Cenário: Dado sendBeacon disponível, então o beacon vai sem corpo e sem fetch', () => {
    const beacon = vi.fn().mockReturnValue(true);
    definirBeacon(beacon);
    registrarCliqueWhatsapp('k7Qm2xPa');
    expect(beacon).toHaveBeenCalledExactlyOnceWith(URL_CLIQUE);
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('Cenário: Dado origem painel, então a URL leva ?origem=painel (RN50)', () => {
    const beacon = vi.fn().mockReturnValue(true);
    definirBeacon(beacon);
    registrarCliqueWhatsapp('k7Qm2xPa', 'painel');
    expect(beacon).toHaveBeenCalledExactlyOnceWith(`${URL_CLIQUE}?origem=painel`);
  });

  it('Cenário: Dado sem sendBeacon, então usa fetch POST com keepalive', () => {
    definirBeacon(undefined);
    registrarCliqueWhatsapp('k7Qm2xPa', 'painel');
    expect(fetchFalso).toHaveBeenCalledExactlyOnceWith(`${URL_CLIQUE}?origem=painel`, {
      method: 'POST',
      keepalive: true,
      mode: 'no-cors',
    });
  });

  it('Cenário: Dado sendBeacon recusando (false), então usa fetch', () => {
    definirBeacon(vi.fn().mockReturnValue(false));
    registrarCliqueWhatsapp('k7Qm2xPa');
    expect(fetchFalso).toHaveBeenCalledOnce();
    expect(fetchFalso.mock.calls[0]?.[0]).toBe(URL_CLIQUE);
  });

  it('Cenário: Dado fetch rejeitando, então o erro é engolido', async () => {
    definirBeacon(undefined);
    fetchFalso.mockRejectedValue(new TypeError('Failed to fetch'));
    expect(() => registrarCliqueWhatsapp('k7Qm2xPa')).not.toThrow();
    await Promise.resolve();
  });

  it('Cenário: Dado sendBeacon lançando, então nada é lançado', () => {
    definirBeacon(
      vi.fn(() => {
        throw new TypeError('Illegal invocation');
      }),
    );
    expect(() => registrarCliqueWhatsapp('k7Qm2xPa')).not.toThrow();
  });
});
