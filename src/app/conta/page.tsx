import type { Metadata } from "next";
import { redirect } from "next/navigation";
import SignOut from "@/components/SignOut";
import { formatPrice } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Conta" };

const STATUS: Record<string, string> = {
  pending: "Por pagar",
  paid: "Paga",
  shipped: "Enviada",
  cancelled: "Cancelada",
  refunded: "Reembolsada",
};

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // A RLS garante que só chegam as encomendas deste utilizador.
  const { data: orders } = await supabase
    .from("orders")
    .select("id,status,total_cents,created_at")
    .order("created_at", { ascending: false });

  return (
    <>
      <h1>Conta</h1>
      <p className="muted">{user.email} · <SignOut /></p>

      <h2>Encomendas</h2>
      {!orders?.length ? (
        <p className="muted">Ainda não tem encomendas.</p>
      ) : (
        <ul className="lines">
          {orders.map((o) => (
            <li key={o.id} className="line order">
              <span>{new Date(o.created_at).toLocaleDateString("pt-PT")}</span>
              <span>{STATUS[o.status] ?? o.status}</span>
              <strong>{formatPrice(o.total_cents)}</strong>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
