begin;

insert into public.categories (name, slug)
values
  ('Hidangan Utama', 'hidangan-utama'),
  ('Camilan', 'camilan')
on conflict (slug) do nothing;

insert into public.categories (name, slug, parent_id)
select 'Nasi', 'nasi', parent.id
from public.categories as parent
where parent.slug = 'hidangan-utama'
on conflict (slug) do nothing;

with recipe_seeds (
  title,
  slug,
  description,
  recipe_type,
  category_slug,
  preparation_time,
  cooking_time
) as (
  values
    (
      'Nasi Goreng Kampung',
      'nasi-goreng-kampung',
      'Nasi goreng gurih dengan bumbu ulek.',
      'food'::public.recipe_type,
      'nasi',
      10,
      10
    ),
    (
      'Es Teh Serai',
      'es-teh-serai',
      'Teh dingin wangi serai.',
      'drink'::public.recipe_type,
      null,
      5,
      10
    ),
    (
      'Pisang Goreng',
      'pisang-goreng',
      'Renyah di luar, lembut di dalam.',
      'food'::public.recipe_type,
      'camilan',
      10,
      15
    ),
    (
      'Soto Ayam',
      'soto-ayam',
      'Kuah kuning hangat dengan suwiran ayam.',
      'food'::public.recipe_type,
      'hidangan-utama',
      20,
      45
    )
)
insert into public.recipes (
  title,
  slug,
  description,
  type,
  category_id,
  preparation_time,
  cooking_time
)
select
  seed.title,
  seed.slug,
  seed.description,
  seed.recipe_type,
  category.id,
  seed.preparation_time,
  seed.cooking_time
from recipe_seeds as seed
left join public.categories as category
  on category.slug = seed.category_slug
on conflict (slug) do nothing;

with ingredient_seeds (slug, entries) as (
  values
    (
      'nasi-goreng-kampung',
      array[
        'Nasi putih dingin|2 piring',
        'Bawang merah|4 butir',
        'Telur|2 butir',
        'Kecap manis|1 sdm'
      ]
    ),
    (
      'es-teh-serai',
      array[
        'Air|500 ml',
        'Serai|2 batang',
        'Teh celup|2 kantong'
      ]
    ),
    (
      'pisang-goreng',
      array[
        'Pisang kepok|6 buah',
        'Tepung terigu|150 g',
        'Air|180 ml'
      ]
    ),
    (
      'soto-ayam',
      array[
        'Ayam|500 g',
        'Kunyit|3 cm',
        'Air|1,5 liter'
      ]
    )
),
expanded_ingredients as (
  select
    recipe.id as recipe_id,
    trim(split_part(entry.raw_item, '|', 1)) as name,
    trim(split_part(entry.raw_item, '|', 2)) as amount,
    entry.sort_order::int as sort_order
  from ingredient_seeds as seed
  join public.recipes as recipe
    on recipe.slug = seed.slug
  cross join lateral unnest(seed.entries) with ordinality as entry(raw_item, sort_order)
)
insert into public.ingredients (recipe_id, name, amount, sort_order)
select
  expanded.recipe_id,
  expanded.name,
  expanded.amount,
  expanded.sort_order
from expanded_ingredients as expanded
where not exists (
  select 1
  from public.ingredients as existing
  where existing.recipe_id = expanded.recipe_id
    and existing.sort_order = expanded.sort_order
);

with instruction_seeds (slug, steps) as (
  values
    (
      'nasi-goreng-kampung',
      array[
        'Haluskan bawang.',
        'Tumis bumbu hingga harum, lalu orak-arik telur.',
        'Masukkan nasi dan kecap, aduk rata.'
      ]
    ),
    (
      'es-teh-serai',
      array[
        'Rebus air bersama serai.',
        'Seduh teh, lalu dinginkan.',
        'Sajikan dengan es.'
      ]
    ),
    (
      'pisang-goreng',
      array[
        'Campur tepung dan air.',
        'Celupkan pisang ke adonan.',
        'Goreng hingga keemasan.'
      ]
    ),
    (
      'soto-ayam',
      array[
        'Rebus ayam hingga empuk.',
        'Tumis bumbu dan masukkan ke kuah.',
        'Suwir ayam, lalu sajikan.'
      ]
    )
),
expanded_instructions as (
  select
    recipe.id as recipe_id,
    step.description,
    step.sort_order::int as sort_order
  from instruction_seeds as seed
  join public.recipes as recipe
    on recipe.slug = seed.slug
  cross join lateral unnest(seed.steps) with ordinality as step(description, sort_order)
)
insert into public.instructions (recipe_id, description, sort_order)
select
  expanded.recipe_id,
  expanded.description,
  expanded.sort_order
from expanded_instructions as expanded
where not exists (
  select 1
  from public.instructions as existing
  where existing.recipe_id = expanded.recipe_id
    and existing.sort_order = expanded.sort_order
);

commit;