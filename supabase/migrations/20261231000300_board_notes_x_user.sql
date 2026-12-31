-- Cada nota lleva también el usuario de X de quien la deja. Se ve en la nota, como la firma;
-- el correo sigue sin salir de la tabla.
alter table public.board_notes add column x_user text not null check (x_user ~ '^[A-Za-z0-9_]{1,15}$');
comment on column public.board_notes.x_user is 'Usuario de X, sin la arroba. Lo escribe la visita: no está verificado.';

drop function public.board_list();
create function public.board_list()
returns table (id bigint, text text, sign text, x_user text, x real, y real, tint smallint)
language sql stable security definer set search_path = '' as $$
  select n.id, n.text, n.sign, n.x_user, n.x, n.y, n.tint
  from (select * from public.board_notes b where not b.hidden order by b.id desc limit 120) n
  order by n.id;
$$;

drop function public.board_add(text, text, text, real, real, smallint, text, text);
create function public.board_add(p_text text, p_sign text, p_email text, p_x_user text, p_x real, p_y real, p_tint smallint, p_who text, p_device text)
returns table (id bigint, key uuid)
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.board_notes b where b.device = p_device) then
    raise exception 'one_each';
  end if;
  if (select count(*) from public.board_notes b where b.who = p_who and b.created_at > now() - interval '10 minutes') >= 6
     or (select count(*) from public.board_notes b where b.created_at > now() - interval '1 day') >= 300 then
    raise exception 'slow_down';
  end if;
  return query
    insert into public.board_notes as b (text, sign, email, x_user, x, y, tint, who, device)
    values (btrim(p_text), btrim(p_sign), lower(btrim(p_email)), p_x_user, p_x, p_y, p_tint, p_who, p_device)
    returning b.id, b.key;
exception when unique_violation then
  -- Dos envíos a la vez desde el mismo dispositivo.
  raise exception 'one_each';
end;
$$;

revoke execute on function public.board_list(), public.board_add(text, text, text, text, real, real, smallint, text, text) from public, authenticated;
grant execute on function public.board_list(), public.board_add(text, text, text, text, real, real, smallint, text, text) to anon;
