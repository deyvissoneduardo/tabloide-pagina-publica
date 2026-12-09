import type { Origem } from '../origem';

/** Link oficial de conversa: abre o app no celular e o WhatsApp Web no desktop. */
export function linkWhatsapp(numero: string, mensagem: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

/**
 * Conta um clique no botão de WhatsApp (RN64). Não é o GET da página, então não conta acesso (RN50).
 * `sendBeacon` sobrevive à troca de aba/app e não atrasa a navegação; sem ele, `fetch` com `keepalive`.
 * Sem corpo nem identificador (RN51). `origem: 'painel'` não conta. Nunca lança: falha é ignorada.
 */
export function registrarCliqueWhatsapp(codigo: string, origem?: Origem): void {
  const consulta = origem ? `?origem=${origem}` : '';
  const url = `${import.meta.env.VITE_API_URL}/publico/filiais/${codigo}/cliques-whatsapp${consulta}`;
  try {
    if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(url)) return;
    fetch(url, { method: 'POST', keepalive: true, mode: 'no-cors' }).catch(() => {});
  } catch {
    // Contagem é acessória: nunca atrapalha a abertura do WhatsApp.
  }
}
