-- Dados de exemplo (substituir pelos produtos reais)
insert into public.categories (slug, name, position) values
  ('categoria-a', 'Categoria A', 1),
  ('categoria-b', 'Categoria B', 2),
  ('categoria-c', 'Categoria C', 3);

with c as (select slug, id from public.categories)
insert into public.products (slug, name, description, category_id)
select p.slug, p.name, p.description, c.id
from (values
  ('produto-exemplo-1', 'Produto exemplo 1', 'Descrição curta do primeiro produto.', 'categoria-a'),
  ('produto-exemplo-2', 'Produto exemplo 2', 'Descrição curta do segundo produto.', 'categoria-a'),
  ('produto-exemplo-3', 'Produto exemplo 3', 'Descrição curta do terceiro produto.', 'categoria-b'),
  ('produto-exemplo-4', 'Produto exemplo 4', 'Descrição curta do quarto produto.', 'categoria-b'),
  ('produto-exemplo-5', 'Produto exemplo 5', 'Descrição curta do quinto produto.', 'categoria-c'),
  ('produto-exemplo-6', 'Produto exemplo 6', 'Produto sem stock, para testar o estado esgotado.', 'categoria-c')
) as p(slug, name, description, cat)
join c on c.slug = p.cat;

with pr as (select slug, id from public.products)
insert into public.variants (product_id, sku, name, price_cents, stock, position)
select pr.id, v.sku, v.name, v.price, v.stock, v.pos
from (values
  ('produto-exemplo-1', 'EX1-S', 'S', 1990, 10, 1),
  ('produto-exemplo-1', 'EX1-M', 'M', 1990, 5, 2),
  ('produto-exemplo-1', 'EX1-L', 'L', 2190, 0, 3),
  ('produto-exemplo-2', 'EX2', 'Único', 3450, 12, 1),
  ('produto-exemplo-3', 'EX3', 'Único', 990, 30, 1),
  ('produto-exemplo-4', 'EX4', 'Único', 5900, 3, 1),
  ('produto-exemplo-5', 'EX5', 'Único', 2400, 8, 1),
  ('produto-exemplo-6', 'EX6', 'Único', 1500, 0, 1)
) as v(slug, sku, name, price, stock, pos)
join pr on pr.slug = v.slug;
