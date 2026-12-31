-- Una nota por dispositivo. `device` es el hash de una cookie que pone el servidor; quien
-- saca la suya puede escribir otra, y una oculta sigue ocupando el lugar.
alter table public.board_notes add column device text not null unique;
comment on column public.board_notes.device is 'Hash de la cookie del dispositivo: una nota por cada uno.';

drop function public.board_add(text, text, text, real, real, smallint, text);
create function public.board_add(p_text text, p_sign text, p_email text, p_x real, p_y real, p_tint smallint, p_who text, p_device text)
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
    insert into public.board_notes as b (text, sign, email, x, y, tint, who, device)
    values (btrim(p_text), btrim(p_sign), lower(btrim(p_email)), p_x, p_y, p_tint, p_who, p_device)
    returning b.id, b.key;
exception when unique_violation then
  -- Dos envíos a la vez desde el mismo dispositivo.
  raise exception 'one_each';
end;
$$;

revoke execute on function public.board_add(text, text, text, real, real, smallint, text, text) from public, authenticated;
grant execute on function public.board_add(text, text, text, real, real, smallint, text, text) to anon;
