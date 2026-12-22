import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { paginaLojasApp } from '../../../test/fixtures';
import type { LojasAppPublicas } from '../../api/tipos';
import { BotoesLojasApp } from '../BotoesLojasApp';

const lojas = (): Required<LojasAppPublicas> => {
  const { android, ios } = paginaLojasApp().lojista.lojasApp ?? {};
  if (!android || !ios) throw new Error('fixture sem lojasApp');
  return { android, ios };
};

const nomes = () => screen.queryAllByRole('link').map((link) => link.textContent);

describe('Funcionalidade: Botões das lojas de aplicativos (RN69)', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'sendBeacon');
  });

  it('Cenário: Dado as duas lojas em qualquer ordem no JSON, então Google Play vem antes de App Store', () => {
    const { android, ios } = lojas();
    render(<BotoesLojasApp lojasApp={{ ios, android }} codigo="k7Qm2xPa" />);
    expect(nomes()).toEqual(['Baixar no Google Play', 'Baixar na App Store']);
  });

  it('Cenário: Dado as duas lojas, então são links reais em nova aba com ícone decorativo', () => {
    render(<BotoesLojasApp lojasApp={lojas()} codigo="k7Qm2xPa" />);
    expect(screen.getByRole('link', { name: 'Baixar no Google Play' })).toHaveAttribute(
      'href',
      lojas().android,
    );
    expect(screen.getByRole('link', { name: 'Baixar na App Store' })).toHaveAttribute('href', lojas().ios);
    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it.each([
    ['só Android', { android: lojas().android }, ['Baixar no Google Play']],
    ['só iOS', { ios: lojas().ios }, ['Baixar na App Store']],
  ])('Cenário: Dado %s, então só o botão dela', (_caso, lojasApp, esperado) => {
    render(<BotoesLojasApp lojasApp={lojasApp} codigo="k7Qm2xPa" />);
    expect(nomes()).toEqual(esperado);
  });

  it.each([
    ['ausente', undefined],
    ['vazio', {}],
    ['nulo', null],
    ['texto', 'https://play.google.com/store/apps/details?id=x'],
  ])('Cenário: Dado lojasApp %s, então nada é renderizado', (_caso, lojasApp) => {
    const { container } = render(
      <BotoesLojasApp lojasApp={lojasApp as LojasAppPublicas | undefined} codigo="k7Qm2xPa" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    ['outro host', 'https://golpe.com/store/apps/details?id=x'],
    ['host parecido', 'https://play.google.com.golpe.com/store/apps/details?id=x'],
    ['javascript:', 'javascript:alert(1)'],
    ['http:', 'http://play.google.com/store/apps/details?id=x'],
    ['link da loja trocada', lojas().ios],
    ['não texto', 42],
  ])('Cenário: Dado link Android inválido (%s), então some só aquele botão', (_caso, android) => {
    render(<BotoesLojasApp lojasApp={{ ...lojas(), android: android as string }} codigo="k7Qm2xPa" />);
    expect(nomes()).toEqual(['Baixar na App Store']);
  });

  it.each([
    ['outro host', 'https://golpe.com/br/app/id1'],
    ['javascript:', 'javascript:alert(1)'],
    ['http:', 'http://apps.apple.com/br/app/id1'],
    ['link da loja trocada', lojas().android],
  ])('Cenário: Dado link iOS inválido (%s), então some só aquele botão', (_caso, ios) => {
    render(<BotoesLojasApp lojasApp={{ ...lojas(), ios }} codigo="k7Qm2xPa" />);
    expect(nomes()).toEqual(['Baixar no Google Play']);
  });

  it.each([
    ['Baixar no Google Play', 'android'],
    ['Baixar na App Store', 'ios'],
  ])(
    'Cenário: Dado o clique em "%s", então avisa a API da loja %s (RN70) sem cancelar a navegação',
    (name, loja) => {
      const beacon = vi.fn().mockReturnValue(true);
      Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true });
      render(<BotoesLojasApp lojasApp={lojas()} codigo="k7Qm2xPa" origem="painel" />);
      expect(fireEvent.click(screen.getByRole('link', { name }))).toBe(true);
      expect(beacon).toHaveBeenCalledExactlyOnceWith(
        `${import.meta.env.VITE_API_URL}/publico/filiais/k7Qm2xPa/cliques-loja-app/${loja}?origem=painel`,
      );
    },
  );
});
