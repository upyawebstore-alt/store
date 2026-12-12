import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import Media from "@/components/Media";
import { getProduct } from "@/lib/catalog";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <>
      <p className="crumb">
        <Link href="/">Produtos</Link>
        {product.category && (
          <>
            {" / "}
            <Link href={`/?cat=${product.category.slug}`}>{product.category.name}</Link>
          </>
        )}
      </p>

      <article className="product">
        <Media product={product} priority />
        <div>
          <h1>{product.name}</h1>
          <p className="lede">{product.description}</p>
          <AddToCart variants={product.variants} />
        </div>
      </article>
    </>
  );
}
