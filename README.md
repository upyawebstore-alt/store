<<<<<<< HEAD
# Webshop

Next.js 15 (App Router) + TanStack Query + Supabase. Deploy na Vercel.

## Arrancar em local

```bash
cp .env.example .env.local     # preencher com as chaves do Supabase
npm install
npm run dev                    # http://localhost:3000
```

## Passo 1: repositório GitHub

```bash
git init -b main
git add . && git commit -m "Webshop: catálogo, carrinho e auth"
gh repo create webshop --private --source=. --push
```

## Passo 2: Supabase

1. Criar o projeto em supabase.com (região UE, por exemplo Frankfurt).
2. SQL Editor → colar `supabase/migrations/0001_init.sql` e correr.
3. SQL Editor → colar `supabase/seed.sql` e correr (produtos de exemplo).
4. Project Settings → API → copiar `Project URL` e `anon public` key para `.env.local`.
5. Authentication → URL Configuration → Site URL = URL da Vercel (e `http://localhost:3000/**` em Redirect URLs).
6. Tornar-se admin (necessário no passo 6): Authentication → Users → editar o utilizador →
   `app_metadata` = `{"role":"admin"}`.

## Passo 3: Vercel

1. vercel.com → Add New → Project → importar o repositório do GitHub.
2. Environment Variables: `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Deploy. Cada `git push` na `main` faz deploy; cada PR gera um preview.
4. Voltar ao Supabase e atualizar o Site URL com o domínio final.

## Passo 4: o que já está feito

- Catálogo com filtro por categoria, página de produto com variantes e stock.
- Carrinho em `localStorage` (só ids e quantidades). Preços e stock são lidos da base de dados com TanStack Query.
- Registo, login e área de conta com histórico de encomendas (RLS: cada cliente só vê as suas).

## Falta (próximos passos)

- Passo 5: Stripe Checkout, webhook que cria a encomenda e abate stock (com a service role).
- Passo 6: painel de admin.
- Substituir os produtos de exemplo, o nome "Loja" e a aparência.
=======
# store
>>>>>>> 1cbb2cdf9d6880668b3f05e938d4dd568ec461ed
