import { describe, expect, it } from 'vitest';
import { ehInicio, ehPrivacidade, ehTermos, extrairCodigo, extrairRota } from '../rota';

describe('Funcionalidade: Leitura do código da rota', () => {
  it('Cenário: Dado "/f/k7Qm2xPa", quando extraio, então "k7Qm2xPa"', () => {
    expect(extrairCodigo('/f/k7Qm2xPa')).toBe('k7Qm2xPa');
  });

  it('Cenário: Dado "/f/k7Qm2xPa/", quando extraio, então "k7Qm2xPa"', () => {
    expect(extrairCodigo('/f/k7Qm2xPa/')).toBe('k7Qm2xPa');
  });

  it('Cenário: Dado "/f/k7Qm2xP" (7 caracteres), quando extraio, então null', () => {
    expect(extrairCodigo('/f/k7Qm2xP')).toBeNull();
  });

  it('Cenário: Dado "/f/k7Qm2xPa0" (caractere fora do alfabeto), quando extraio, então null', () => {
    expect(extrairCodigo('/f/k7Qm2xPa0')).toBeNull();
    expect(extrairCodigo('/f/k7Qm2xP0')).toBeNull();
  });

  it.each(['/', '/x/k7Qm2xPa', '/f/', '/f/k7Qm2xPa/extra'])(
    'Cenário: Dado "%s", quando extraio, então null',
    (caminho) => {
      expect(extrairCodigo(caminho)).toBeNull();
    },
  );
});

describe('Funcionalidade: Rota da landing', () => {
  it.each(['/', ''])('Cenário: Dado "%s", quando verifico, então é a landing', (caminho) => {
    expect(ehInicio(caminho)).toBe(true);
  });

  it.each(['/f/k7Qm2xPa', '/x', '/index.html'])(
    'Cenário: Dado "%s", quando verifico, então não é a landing',
    (caminho) => {
      expect(ehInicio(caminho)).toBe(false);
    },
  );
});

describe('Funcionalidade: Rota da Política de Privacidade', () => {
  it.each(['/privacidade', '/privacidade/'])(
    'Cenário: Dado "%s", quando verifico, então é a política',
    (caminho) => {
      expect(ehPrivacidade(caminho)).toBe(true);
    },
  );

  it.each(['/', '/privacidade/extra', '/f/k7Qm2xPa', '/Privacidade'])(
    'Cenário: Dado "%s", quando verifico, então não é a política',
    (caminho) => {
      expect(ehPrivacidade(caminho)).toBe(false);
    },
  );
});

describe('Funcionalidade: Rota dos Termos de Uso', () => {
  it.each(['/termos', '/termos/'])('Cenário: Dado "%s", quando verifico, então são os termos', (caminho) => {
    expect(ehTermos(caminho)).toBe(true);
  });

  it.each(['/', '/termos/extra', '/privacidade', '/Termos'])(
    'Cenário: Dado "%s", quando verifico, então não são os termos',
    (caminho) => {
      expect(ehTermos(caminho)).toBe(false);
    },
  );
});

describe('Funcionalidade: Rota do link de produto ou categoria (RN74)', () => {
  it.each([
    ['/f/k7Qm2xPa', { codigo: 'k7Qm2xPa', link: null }],
    ['/f/k7Qm2xPa/', { codigo: 'k7Qm2xPa', link: null }],
    ['/f/k7Qm2xPa/Zx9Rt4Wb', { codigo: 'k7Qm2xPa', link: 'Zx9Rt4Wb' }],
    ['/f/k7Qm2xPa/Zx9Rt4Wb/', { codigo: 'k7Qm2xPa', link: 'Zx9Rt4Wb' }],
  ])('Cenário: Dado "%s", quando extraio a rota, então %j', (caminho, rota) => {
    expect(extrairRota(caminho)).toEqual(rota);
  });

  it.each([
    '/f/k7Qm2xPa/extra',
    '/f/k7Qm2xPa/Zx9Rt4W0',
    '/f/k7Qm2xP0/Zx9Rt4Wb',
    '/f/k7Qm2xPa/Zx9Rt4Wb/Zx9Rt4Wb',
    '/f/k7Qm2xPa//',
    '/x/k7Qm2xPa/Zx9Rt4Wb',
    '/',
  ])('Cenário: Dado "%s", quando extraio a rota, então sem código (não encontrada)', (caminho) => {
    expect(extrairRota(caminho)).toEqual({ codigo: null, link: null });
  });
});
