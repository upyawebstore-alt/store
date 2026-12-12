import Link from "next/link";
import Media from "@/components/Media";
import { getCategories, getProducts, inStock, priceFrom } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export const revalidate = 60;

export default async function Home({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const [categories, products] = await Promise.all([getCategories(), getProducts(cat)]);

  return (
    <>
      <h1>Produtos</h1>

      <nav className="filters" aria-label="Categorias">
        <Link href="/" aria-current={!cat ? "page" : undefined}>Todos</Link>
        {categories.map((c) => (
          <Link key={c.slug} href={`/?cat=${c.slug}`} aria-current={cat === c.slug ? "page" : undefined}>
            {c.name}
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <p className="muted">Não há produtos nesta categoria.</p>
      ) : (
        <ul className="grid">
          {products.map((p, i) => (
            <li key={p.id}>
              <Link href={`/produtos/${p.slug}`} className="tile">
                <Media product={p} priority={i < 4} />
                <span className="tile-name">{p.name}</span>
                <span className="tile-price">
                  {inStock(p)
                    ? `${p.variants.length > 1 ? "desde " : ""}${formatPrice(priceFrom(p))}`
                    : "Esgotado"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
