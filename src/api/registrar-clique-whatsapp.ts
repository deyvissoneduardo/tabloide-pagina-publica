import type { Origem } from '../origem';
import { enviarClique } from './enviar-clique';

/** Link oficial de conversa: abre o app no celular e o WhatsApp Web no desktop. */
export function linkWhatsapp(numero: string, mensagem: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

/** Conta um clique no botão de WhatsApp (RN64). */
export function registrarCliqueWhatsapp(codigo: string, origem?: Origem): void {
  enviarClique(codigo, 'cliques-whatsapp', origem);
}
