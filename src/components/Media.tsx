import Image from "next/image";
import type { Product } from "@/lib/types";

// Imagem do produto, ou a inicial do nome enquanto não houver fotografia.
export default function Media({ product, priority = false }: { product: Product; priority?: boolean }) {
  return (
    <div className="media">
      {product.image_url ? (
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 700px) 50vw, 300px"
          priority={priority}
          style={{ objectFit: "cover" }}
        />
      ) : (
        <span aria-hidden="true">{product.name.charAt(0)}</span>
      )}
    </div>
  );
}
