import { registrarCliqueLojaApp } from '../api/registrar-clique-loja-app';
import type { LojaApp, LojasAppPublicas } from '../api/tipos';
import type { Origem } from '../origem';
import { IconeAppStore } from './IconeAppStore';
import { IconeGooglePlay } from './IconeGooglePlay';

/** Ordem fixa dos botões. `link`: mesmas expressões da API (plano_lojas_app/api.md §3.2). */
const LOJAS = [
  {
    loja: 'android',
    chamada: 'Baixar no',
    nome: 'Google Play',
    Icone: IconeGooglePlay,
    link: /^https:\/\/play\.google\.com\/store\/apps\/[^\s"<>\\]+$/,
  },
  {
    loja: 'ios',
    chamada: 'Baixar na',
    nome: 'App Store',
    Icone: IconeAppStore,
    link: /^https:\/\/apps\.apple\.com\/[^\s"<>\\]+$/,
  },
] as const satisfies readonly { loja: LojaApp; link: RegExp; [chave: string]: unknown }[];

interface Props {
  lojasApp: LojasAppPublicas | undefined;
  codigo: string;
  origem?: Origem;
}

/**
 * Aplicativo do lojista (RN69): um link real por loja recebida; o clique só avisa a API (RN70).
 * A API já aplicou a liberação. Link mal formado esconde só aquele botão, sem derrubar a página.
 */
export function BotoesLojasApp({ lojasApp, codigo, origem }: Props) {
  const botoes = LOJAS.flatMap(({ link, ...loja }) => {
    const url: unknown = lojasApp?.[loja.loja];
    return typeof url === 'string' && link.test(url) ? [{ ...loja, url }] : [];
  });
  if (botoes.length === 0) return null;

  return (
    <div className="lojas-app">
      {botoes.map(({ loja, chamada, nome, Icone, url }) => (
        <a
          key={loja}
          className="lojas-app__botao"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => registrarCliqueLojaApp(codigo, loja, origem)}
        >
          <Icone className="lojas-app__icone" />
          <span>
            <span className="lojas-app__chamada">{chamada}</span>{' '}
            <span className="lojas-app__nome">{nome}</span>
          </span>
        </a>
      ))}
    </div>
  );
}
