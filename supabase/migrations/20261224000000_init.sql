begin;

create type public.recipe_type as enum ('food', 'drink');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name varchar(150) not null,
  slug varchar(180) not null unique,
  parent_id uuid references public.categories (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  title varchar(200) not null,
  slug varchar(220) not null unique,
  description text,
  type public.recipe_type not null,
  category_id uuid references public.categories (id) on delete set null,
  preparation_time integer not null default 0 check (preparation_time >= 0),
  cooking_time integer not null default 0 check (cooking_time >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint recipes_drink_without_category check (
    type <> 'drink'
    or category_id is null
  )
);

create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  name varchar(200) not null,
  amount varchar(100) not null,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default now(),
  unique (recipe_id, sort_order)
);

create table public.instructions (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  description text not null,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default now(),
  unique (recipe_id, sort_order)
);

create index idx_recipes_created_at_desc on public.recipes (created_at desc);
create index idx_recipes_type on public.recipes (type);
create index idx_recipes_category_id on public.recipes (category_id);
create index idx_categories_parent_id on public.categories (parent_id);
create index idx_ingredients_recipe_sort on public.ingredients (recipe_id, sort_order);
create index idx_instructions_recipe_sort on public.instructions (recipe_id, sort_order);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger categories_set_updated_at
  before update on public.categories
  for each row
  execute function public.set_updated_at();

create trigger recipes_set_updated_at
  before update on public.recipes
  for each row
  execute function public.set_updated_at();

create or replace function public.prevent_category_cycle()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.parent_id is not null and (
    new.parent_id = new.id
    or exists (
      with recursive ancestors as (
        select id, parent_id
        from public.categories
        where id = new.parent_id
        union
        select c.id, c.parent_id
        from public.categories as c
        join ancestors as a
          on c.id = a.parent_id
      )
      select 1
      from ancestors
      where id = new.id
    )
  ) then
    raise exception 'Kategori induk membentuk lingkaran';
  end if;

  return new;
end;
$$;

create trigger categories_no_cycle
  before insert or update of parent_id on public.categories
  for each row
  execute function public.prevent_category_cycle();

create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', false);
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['categories', 'recipes', 'ingredients', 'instructions'] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on table public.%I from anon, authenticated', table_name);
    execute format('grant select on table public.%I to anon', table_name);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', table_name);

    execute format('drop policy if exists "baca publik" on public.%I', table_name);
    execute format('drop policy if exists "admin tambah" on public.%I', table_name);
    execute format('drop policy if exists "admin ubah" on public.%I', table_name);
    execute format('drop policy if exists "admin hapus" on public.%I', table_name);

    execute format(
      'create policy "baca publik" on public.%I for select to anon, authenticated using (true)',
      table_name
    );
    execute format(
      'create policy "admin tambah" on public.%I for insert to authenticated with check (public.is_admin())',
      table_name
    );
    execute format(
      'create policy "admin ubah" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())',
      table_name
    );
    execute format(
      'create policy "admin hapus" on public.%I for delete to authenticated using (public.is_admin())',
      table_name
    );
  end loop;
end;
$$;

commit;