"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const supabase = createClient();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage("Email ou palavra-passe incorretos.");
      else {
        router.push("/conta");
        router.refresh();
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback` },
      });
      setMessage(error ? error.message : "Enviámos um email de confirmação. Abra a ligação para ativar a conta.");
    }
    setBusy(false);
  }

  return (
    <div className="narrow">
      <h1>{mode === "signin" ? "Entrar" : "Criar conta"}</h1>
      <form onSubmit={onSubmit} className="form">
        <label>
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Palavra-passe
          <input
            type="password"
            required
            minLength={8}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button className="btn" disabled={busy}>{mode === "signin" ? "Entrar" : "Criar conta"}</button>
        <p role="status" aria-live="polite" className="muted">{message}</p>
      </form>
      <button className="link" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(null); }}>
        {mode === "signin" ? "Ainda não tem conta? Criar conta" : "Já tem conta? Entrar"}
      </button>
    </div>
  );
}
