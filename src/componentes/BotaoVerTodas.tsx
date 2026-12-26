interface Props {
  aoVerTodas: () => void;
}

/** Leva à página completa da filial ou ao panfleto (RN74), sem recarregar. */
export function BotaoVerTodas({ aoVerTodas }: Props) {
  return (
    <button type="button" className="ver-todas" onClick={aoVerTodas}>
      Ver todas as ofertas
    </button>
  );
}
