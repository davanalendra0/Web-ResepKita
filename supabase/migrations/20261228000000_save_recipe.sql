create or replace function public.save_recipe(p_id uuid, p jsonb)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  rid uuid;
  v_title text := nullif(btrim(coalesce(p->>'title', '')), '');
  v_slug text := nullif(btrim(coalesce(p->>'slug', '')), '');
  v_description text := nullif(btrim(coalesce(p->>'description', '')), '');
  v_type public.recipe_type;
  v_category_id uuid := nullif(btrim(coalesce(p->>'category_id', '')), '')::uuid;
  v_prep int := coalesce((p->>'prep')::int, 0);
  v_cook int := coalesce((p->>'cook')::int, 0);
begin
  if not public.is_admin() then
    raise exception 'Bukan admin' using errcode = '42501';
  end if;

  if v_title is null or v_slug is null then
    raise exception 'Judul dan slug wajib diisi' using errcode = '22023';
  end if;

  if v_prep < 0 or v_cook < 0 then
    raise exception 'Waktu persiapan dan memasak tidak boleh negatif' using errcode = '22023';
  end if;

  if coalesce(p->>'type', '') not in ('food', 'drink') then
    raise exception 'Tipe resep tidak valid' using errcode = '22023';
  end if;
  v_type := (p->>'type')::public.recipe_type;

  if jsonb_typeof(coalesce(p->'ingredients', '[]'::jsonb)) <> 'array'
     or jsonb_typeof(coalesce(p->'steps', '[]'::jsonb)) <> 'array' then
    raise exception 'Format bahan atau langkah tidak valid' using errcode = '22023';
  end if;

  if p_id is null then
    insert into public.recipes (
      title,
      slug,
      description,
      type,
      category_id,
      preparation_time,
      cooking_time
    )
    values (
      v_title,
      v_slug,
      v_description,
      v_type,
      v_category_id,
      v_prep,
      v_cook
    )
    returning id into rid;
  else
    update public.recipes
    set
      title = v_title,
      slug = v_slug,
      description = v_description,
      type = v_type,
      category_id = v_category_id,
      preparation_time = v_prep,
      cooking_time = v_cook
    where id = p_id
    returning id into rid;

    if rid is null then
      raise exception 'Resep tidak ditemukan' using errcode = 'P0002';
    end if;

    delete from public.ingredients where recipe_id = rid;
    delete from public.instructions where recipe_id = rid;
  end if;

  insert into public.ingredients (recipe_id, name, amount, sort_order)
  select
    rid,
    btrim(coalesce(elem.value->>'name', '')),
    btrim(coalesce(elem.value->>'amount', '')),
    elem.ordinality::int
  from jsonb_array_elements(coalesce(p->'ingredients', '[]'::jsonb))
    with ordinality as elem(value, ordinality)
  where btrim(coalesce(elem.value->>'name', '')) <> ''
    and btrim(coalesce(elem.value->>'amount', '')) <> '';

  insert into public.instructions (recipe_id, description, sort_order)
  select
    rid,
    btrim(step_text),
    elem.ordinality::int
  from jsonb_array_elements_text(coalesce(p->'steps', '[]'::jsonb))
    with ordinality as elem(step_text, ordinality)
  where btrim(step_text) <> '';

  return rid;
end;
$$;

revoke execute on function public.save_recipe(uuid, jsonb) from public, anon;
grant execute on function public.save_recipe(uuid, jsonb) to authenticated;