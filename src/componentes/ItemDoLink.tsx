import type { ItemDisponivel } from '../api/ler-link';
import { CartaoProduto } from './CartaoProduto';
import { TopoCategoria } from './Categoria';
import { GradeProdutos } from './GradeProdutos';

interface Props {
  /** Já conferido com `lerLink`: 1 categoria; em PRODUTO, com 1 produto. */
  item: ItemDisponivel;
  /** false: só a grade, sem nome nem contador (RN47). */
  exibirNomeCategoria: boolean;
}

/** Só o item do link (RN74): um cartão em destaque ou a grade da categoria. */
export function ItemDoLink({ item, exibirNomeCategoria }: Props) {
  const { tipo, categorias } = item;
  if (tipo === 'PRODUTO') {
    return (
      <div className="item-link__produto">
        {categorias[0]?.produtos.map((produto, indice) => (
          <CartaoProduto produto={produto} prioritario key={indice} />
        ))}
      </div>
    );
  }
  return (
    <section className="categoria">
      {exibirNomeCategoria && categorias.map((c, indice) => <TopoCategoria categoria={c} key={indice} />)}
      <GradeProdutos categorias={categorias} />
    </section>
  );
}
