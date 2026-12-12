"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { createClient } from "@/lib/supabase/client";

export default function HeaderNav() {
  const { count, ready } = useCart();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setSignedIn(!!data.user));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <nav className="nav" aria-label="Principal">
      <Link href={signedIn ? "/conta" : "/login"}>{signedIn ? "Conta" : "Entrar"}</Link>
      <Link href="/carrinho">
        Carrinho{ready && count > 0 ? <span className="badge" aria-label={`${count} artigos`}>{count}</span> : null}
      </Link>
    </nav>
  );
}
