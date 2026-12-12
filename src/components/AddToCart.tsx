"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { Variant } from "@/lib/types";

export default function AddToCart({ variants }: { variants: Variant[] }) {
  const { add, items } = useCart();
  const firstAvailable = variants.find((v) => v.stock > 0) ?? variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [added, setAdded] = useState(false);

  const variant = variants.find((v) => v.id === variantId);
  if (!variant) return <p className="muted">Sem opções disponíveis.</p>;

  const inCart = items.find((i) => i.variantId === variant.id)?.qty ?? 0;
  const soldOut = variant.stock <= 0;
  const atLimit = inCart >= variant.stock;

  return (
    <div className="buy">
      <p className="price">{formatPrice(variant.price_cents)}</p>

      {variants.length > 1 && (
        <fieldset className="variants">
          <legend>Opção</legend>
          {variants.map((v) => (
            <button
              key={v.id}
              type="button"
              className="chip"
              aria-pressed={v.id === variant.id}
              disabled={v.stock <= 0}
              onClick={() => {
                setVariantId(v.id);
                setAdded(false);
              }}
            >
              {v.name}
            </button>
          ))}
        </fieldset>
      )}

      <button
        type="button"
        className="btn"
        disabled={soldOut || atLimit}
        onClick={() => {
          add(variant.id);
          setAdded(true);
        }}
      >
        {soldOut ? "Esgotado" : atLimit ? "Máximo em stock no carrinho" : "Adicionar ao carrinho"}
      </button>

      <p className="muted" role="status" aria-live="polite">
        {added ? "Adicionado ao carrinho." : variant.stock > 0 && variant.stock <= 5 ? `Restam ${variant.stock} em stock.` : ""}
      </p>
    </div>
  );
}
