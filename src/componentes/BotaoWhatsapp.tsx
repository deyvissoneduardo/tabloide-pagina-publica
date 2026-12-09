import { linkWhatsapp, registrarCliqueWhatsapp } from '../api/registrar-clique-whatsapp';
import type { WhatsappPublico } from '../api/tipos';
import type { Origem } from '../origem';
import { IconeWhatsapp } from './IconeWhatsapp';

const NUMERO_VALIDO = /^\d{12,13}$/;

/** Campo novo e opcional: mal formado esconde o botão em vez de derrubar a página (D9). */
export function ehWhatsappValido(whatsapp: unknown): whatsapp is WhatsappPublico {
  if (typeof whatsapp !== 'object' || whatsapp === null) return false;
  const { numero, mensagem } = whatsapp as Record<string, unknown>;
  return typeof numero === 'string' && NUMERO_VALIDO.test(numero) && typeof mensagem === 'string';
}

interface Props {
  /** Já validado com `ehWhatsappValido`. */
  whatsapp: WhatsappPublico;
  codigo: string;
  origem?: Origem;
}

/**
 * Contato da filial (RN63): link real para o wa.me; o clique só avisa a API (RN64), sem cancelar a navegação.
 * O nome acessível não leva o nome da filial (RN28).
 */
export function BotaoWhatsapp({ whatsapp, codigo, origem }: Props) {
  return (
    <a
      className="botao-whatsapp"
      href={linkWhatsapp(whatsapp.numero, whatsapp.mensagem)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar no WhatsApp"
      onClick={() => registrarCliqueWhatsapp(codigo, origem)}
    >
      <IconeWhatsapp className="botao-whatsapp__icone" />
    </a>
  );
}
