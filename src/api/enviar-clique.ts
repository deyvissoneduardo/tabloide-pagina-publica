import type { Origem } from '../origem';

/**
 * Avisa a API de um clique na página da filial. Não é o GET da página, então não conta acesso (RN50).
 * `sendBeacon` sobrevive à troca de aba/app e não atrasa a navegação; sem ele, `fetch` com `keepalive`.
 * Sem corpo nem identificador (RN51). `origem: 'painel'` não conta. Nunca lança: falha é ignorada.
 */
export function enviarClique(codigo: string, recurso: string, origem?: Origem): void {
  const consulta = origem ? `?origem=${origem}` : '';
  const url = `${import.meta.env.VITE_API_URL}/publico/filiais/${codigo}/${recurso}${consulta}`;
  try {
    if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(url)) return;
    fetch(url, { method: 'POST', keepalive: true, mode: 'no-cors' }).catch(() => {});
  } catch {
    // Contagem é acessória: nunca atrapalha a abertura do link.
  }
}
