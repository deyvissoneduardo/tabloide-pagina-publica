import type { TipoLink } from '../api/tipos';

const TEXTOS: Record<TipoLink, string> = {
  PRODUTO: 'Esta oferta não está mais disponível. Veja as ofertas de hoje.',
  CATEGORIA: 'Esta categoria não tem ofertas no momento. Veja as outras ofertas.',
};

/** Item do link fora do ar (RN75): sem motivo nem nome, acima da página normal. */
export function AvisoIndisponivel({ tipo }: { tipo: TipoLink }) {
  return (
    <p className="aviso-indisponivel" role="status">
      {TEXTOS[tipo]}
    </p>
  );
}
