import type { Origem } from '../origem';
import { enviarClique } from './enviar-clique';
import type { LojaApp } from './tipos';

/** Conta um clique no botão de uma loja de aplicativos (RN70). */
export function registrarCliqueLojaApp(codigo: string, loja: LojaApp, origem?: Origem): void {
  enviarClique(codigo, `cliques-loja-app/${loja}`, origem);
}
