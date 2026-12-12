"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo } from "react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

type CartVariant = {
  id: string;
  name: string;
  price_cents: number;
  stock: number;
  products: { name: string; slug: string } | null;
};

export default function CartView() {
  const { items, ready, setQty, remove } = useCart();
  const supabase = useMemo(() => createClient(), []);
  const ids = items.map((i) => i.variantId);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["cart-variants", ids],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("variants")
        .select("id,name,price_cents,stock,products(name,slug)")
        .in("id", ids);
      if (error) throw error;
      return data as unknown as CartVariant[];
    },
  });

  if (!ready) return null;

  if (items.length === 0) {
    return (
      <div className="empty">
        <p>O carrinho está vazio.</p>
        <Link className="btn" href="/">Ver produtos</Link>
      </div>
    );
  }

  if (isLoading) return <p className="muted" role="status">A atualizar o carrinho…</p>;

  if (isError || !data) {
    return (
      <div className="empty">
        <p>Não foi possível carregar os preços. Verifique a ligação e tente de novo.</p>
        <button className="btn" onClick={() => refetch()}>Tentar de novo</button>
      </div>
    );
  }

  const lines = items.map((item) => {
    const v = data.find((d) => d.id === item.variantId);
    const qty = v ? Math.min(item.qty, v.stock) : 0;
    return { item, v, qty, unavailable: !v || v.stock <= 0 };
  });
  const payable = lines.filter((l) => !l.unavailable);
  const total = payable.reduce((sum, l) => sum + l.qty * l.v!.price_cents, 0);

  return (
    <div className="cart">
      <ul className="lines">
        {lines.map(({ item, v, qty, unavailable }) => (
          <li key={item.variantId} className="line">
            <div>
              {v?.products ? (
                <Link href={`/produtos/${v.products.slug}`}>{v.products.name}</Link>
              ) : (
                <span>Artigo removido da loja</span>
              )}
              {v && v.name !== "Único" && <p className="muted">{v.name}</p>}
              {unavailable && <p className="warn">Indisponível. Remova do carrinho para continuar.</p>}
              {!unavailable && item.qty > qty && (
                <p className="warn">Só há {qty} em stock.</p>
              )}
            </div>

            {!unavailable && v && (
              <label className="qty">
                <span className="sr">Quantidade</span>
                <input
                  type="number"
                  min={1}
                  max={v.stock}
                  value={qty}
                  onChange={(e) => setQty(item.variantId, Math.min(Number(e.target.value) || 1, v.stock))}
                />
              </label>
            )}

            <p className="line-total">{v && !unavailable ? formatPrice(qty * v.price_cents) : "—"}</p>
            <button className="link" onClick={() => remove(item.variantId)}>Remover</button>
          </li>
        ))}
      </ul>

      <div className="summary">
        <p>Total <strong>{formatPrice(total)}</strong></p>
        <p className="muted">Portes e IVA calculados no pagamento.</p>
        <button className="btn" disabled title="O pagamento com Stripe é o passo 5">
          Finalizar compra
        </button>
      </div>
    </div>
  );
}
