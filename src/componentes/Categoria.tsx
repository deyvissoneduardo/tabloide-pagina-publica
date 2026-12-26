import type { CategoriaPublica } from '../api/tipos';
import { CartaoProduto } from './CartaoProduto';

/** Nome e contador; também no topo da tela do link de categoria (RN74). */
export function TopoCategoria({ categoria }: { categoria: CategoriaPublica }) {
  const total = categoria.produtos.length;
  return (
    <div className="categoria__topo">
      <h2 className="categoria__nome">{categoria.nome}</h2>
      <span className="categoria__total">{total === 1 ? '1 oferta' : `${total} ofertas`}</span>
    </div>
  );
}

interface Props {
  categoria: CategoriaPublica;
  primeira?: boolean;
}

/** Carrossel horizontal com rolagem por toque nativa (scroll-snap), sem setas nem biblioteca. */
export function Categoria({ categoria, primeira = false }: Props) {
  return (
    <section className="categoria">
      <TopoCategoria categoria={categoria} />
      <ul className="categoria__produtos" aria-label={`Produtos de ${categoria.nome}`}>
        {categoria.produtos.map((produto, indice) => (
          <li className="categoria__item" key={indice}>
            <CartaoProduto produto={produto} prioritario={primeira && indice < 2} />
          </li>
        ))}
      </ul>
    </section>
  );
}
