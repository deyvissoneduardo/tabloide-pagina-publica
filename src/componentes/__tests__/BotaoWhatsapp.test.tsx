import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { paginaWhatsapp } from '../../../test/fixtures';
import { BotaoWhatsapp, ehWhatsappValido } from '../BotaoWhatsapp';

const whatsapp = () => {
  const valor = paginaWhatsapp().filial.whatsapp;
  if (!valor) throw new Error('fixture sem whatsapp');
  return valor;
};

describe('Funcionalidade: Botão de WhatsApp da filial (RN63)', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'sendBeacon');
  });

  it('Cenário: Dado o número e a mensagem, então é um link wa.me que abre em nova aba', () => {
    render(<BotaoWhatsapp whatsapp={whatsapp()} codigo="k7Qm2xPa" origem={undefined} />);
    const link = screen.getByRole('link', { name: 'Conversar no WhatsApp' });
    expect(link).toHaveAttribute(
      'href',
      `https://wa.me/5511987654321?text=${encodeURIComponent(whatsapp().mensagem)}`,
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('Cenário: Dado o clique, então avisa a API (RN64) sem cancelar a navegação', () => {
    const beacon = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true });
    render(<BotaoWhatsapp whatsapp={whatsapp()} codigo="k7Qm2xPa" origem="painel" />);
    const naoCancelado = fireEvent.click(screen.getByRole('link', { name: 'Conversar no WhatsApp' }));
    expect(naoCancelado).toBe(true);
    expect(beacon).toHaveBeenCalledExactlyOnceWith(
      `${import.meta.env.VITE_API_URL}/publico/filiais/k7Qm2xPa/cliques-whatsapp?origem=painel`,
    );
  });
});

describe('Funcionalidade: Validação do WhatsApp recebido (D9)', () => {
  it.each([
    ['válido com 13 dígitos', { numero: '5511987654321', mensagem: 'Oi' }, true],
    ['válido com 12 dígitos', { numero: '551133334444', mensagem: '' }, true],
    ['ausente', undefined, false],
    ['nulo', null, false],
    ['número com "+"', { numero: '+5511987654321', mensagem: 'Oi' }, false],
    ['número curto', { numero: '11987654321', mensagem: 'Oi' }, false],
    ['número não string', { numero: 5511987654321, mensagem: 'Oi' }, false],
    ['mensagem não string', { numero: '5511987654321', mensagem: null }, false],
  ])('Cenário: Dado %s, então válido = %s', (_caso, valor, esperado) => {
    expect(ehWhatsappValido(valor)).toBe(esperado);
  });
});
