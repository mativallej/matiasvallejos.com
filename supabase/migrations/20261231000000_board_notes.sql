-- El tablero de matiasvallejos.com: notas que dejan las visitas en la última hoja de la home.
-- Para sacar una de la vista: hidden = true.
create table public.board_notes (
  id bigint generated always as identity primary key,
  text text not null check (char_length(btrim(text)) between 1 and 140),
  x real not null check (x between 0 and 1),
  y real not null check (y between 0 and 1),
  tint smallint not null default 0 check (tint between 0 and 3),
  hidden boolean not null default false,
  key uuid not null default gen_random_uuid(),
  who text,
  created_at timestamptz not null default now()
);
comment on table public.board_notes is 'Notas del tablero de la home. hidden = true las oculta. key es el secreto de quien la escribió; who, un hash de la IP del día para limitar abusos.';
create index board_notes_who on public.board_notes (who, created_at desc);
alter table public.board_notes enable row level security;
revoke all on public.board_notes from anon, authenticated;

-- La tabla no tiene políticas a propósito: sólo se llega por estas funciones.
create function public.board_list()
returns table (id bigint, text text, x real, y real, tint smallint)
language sql stable security definer set search_path = '' as $$
  select n.id, n.text, n.x, n.y, n.tint
  from (select * from public.board_notes b where not b.hidden order by b.id desc limit 120) n
  order by n.id;
$$;

create function public.board_add(p_text text, p_x real, p_y real, p_tint smallint, p_who text)
returns table (id bigint, key uuid)
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.board_notes b where b.who = p_who and b.created_at > now() - interval '10 minutes') >= 6
     or (select count(*) from public.board_notes b where b.created_at > now() - interval '1 day') >= 300 then
    raise exception 'slow_down';
  end if;
  return query
    insert into public.board_notes as b (text, x, y, tint, who)
    values (btrim(p_text), p_x, p_y, p_tint, p_who)
    returning b.id, b.key;
end;
$$;

create function public.board_move(p_id bigint, p_key uuid, p_x real, p_y real)
returns boolean language sql security definer set search_path = '' as $$
  with moved as (
    update public.board_notes b set x = p_x, y = p_y where b.id = p_id and b.key = p_key returning 1
  ) select exists (select 1 from moved);
$$;

create function public.board_remove(p_id bigint, p_key uuid)
returns boolean language sql security definer set search_path = '' as $$
  with gone as (
    delete from public.board_notes b where b.id = p_id and b.key = p_key returning 1
  ) select exists (select 1 from gone);
$$;

revoke execute on function public.board_list(), public.board_add(text, real, real, smallint, text), public.board_move(bigint, uuid, real, real), public.board_remove(bigint, uuid) from public, authenticated;
grant execute on function public.board_list(), public.board_add(text, real, real, smallint, text), public.board_move(bigint, uuid, real, real), public.board_remove(bigint, uuid) to anon;
