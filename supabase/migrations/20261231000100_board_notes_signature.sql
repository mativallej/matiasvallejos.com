-- Cada nota del tablero lleva firma y correo. La firma se ve; el correo no sale nunca por
-- `board_list`: queda en la tabla para que Matías sepa quién escribió.
alter table public.board_notes
  add column sign text not null check (char_length(btrim(sign)) between 1 and 40),
  add column email text not null check (char_length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$');
comment on column public.board_notes.email is 'Privado: lo pide el formulario y no se muestra en el sitio.';

drop function public.board_list();
create function public.board_list()
returns table (id bigint, text text, sign text, x real, y real, tint smallint)
language sql stable security definer set search_path = '' as $$
  select n.id, n.text, n.sign, n.x, n.y, n.tint
  from (select * from public.board_notes b where not b.hidden order by b.id desc limit 120) n
  order by n.id;
$$;

drop function public.board_add(text, real, real, smallint, text);
create function public.board_add(p_text text, p_sign text, p_email text, p_x real, p_y real, p_tint smallint, p_who text)
returns table (id bigint, key uuid)
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.board_notes b where b.who = p_who and b.created_at > now() - interval '10 minutes') >= 6
     or (select count(*) from public.board_notes b where b.created_at > now() - interval '1 day') >= 300 then
    raise exception 'slow_down';
  end if;
  return query
    insert into public.board_notes as b (text, sign, email, x, y, tint, who)
    values (btrim(p_text), btrim(p_sign), lower(btrim(p_email)), p_x, p_y, p_tint, p_who)
    returning b.id, b.key;
end;
$$;

revoke execute on function public.board_list(), public.board_add(text, text, text, real, real, smallint, text) from public, authenticated;
grant execute on function public.board_list(), public.board_add(text, text, text, real, real, smallint, text) to anon;
