import type { Metadata } from "next";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "Carrinho" };

export default function CartPage() {
  return (
    <>
      <h1>Carrinho</h1>
      <CartView />
    </>
  );
}
