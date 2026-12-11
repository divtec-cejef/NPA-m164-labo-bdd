create table public.activity_settings (
  activity_id text primary key,
  is_visible boolean not null default true,
  is_locked boolean not null default false,
  show_correction boolean not null default false,
  guided_mode boolean not null default false
);

insert into public.activity_settings (activity_id)
values ('1.1'), ('2.1'), ('2.2'), ('3.1'), ('3.2'), ('3.3'), ('3.4'), ('4.1'), ('4.2');

alter table public.activity_settings enable row level security;

revoke all on public.activity_settings from public, anon, authenticated;
grant select on public.activity_settings to anon, authenticated;
grant update (is_visible, is_locked, show_correction, guided_mode)
  on public.activity_settings to authenticated;

create policy "Read published activity settings"
on public.activity_settings for select to anon, authenticated
using (true);

create policy "Instructors update activity settings"
on public.activity_settings for update to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'labo_role') = 'instructor')
with check ((select auth.jwt() -> 'app_metadata' ->> 'labo_role') = 'instructor');

create function public.publish_activity_settings(course_id text, changes jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  updated_count integer;
begin
  if jsonb_typeof($2) is distinct from 'array' then
    raise exception 'Expected an array of activity settings changes' using errcode = '22023';
  end if;

  -- Each submitted property changes independently of other settings on the same row.
  update public.activity_settings as current_settings
  set is_visible = coalesce(patch.is_visible, current_settings.is_visible),
      is_locked = coalesce(patch.is_locked, current_settings.is_locked),
      show_correction = coalesce(patch.show_correction, current_settings.show_correction),
      guided_mode = coalesce(patch.guided_mode, current_settings.guided_mode)
  from jsonb_to_recordset($2) as patch (
    activity_id text,
    is_visible boolean,
    is_locked boolean,
    show_correction boolean,
    guided_mode boolean
  )
  where current_settings.activity_id = patch.activity_id
    and split_part(current_settings.activity_id, '.', 1) = $1;

  get diagnostics updated_count = row_count;
  if updated_count <> jsonb_array_length($2) then
    raise exception 'Unable to publish all activity settings' using errcode = '22023';
  end if;
end;
$$;

revoke all on function public.publish_activity_settings(text, jsonb) from public, anon, authenticated;
grant execute on function public.publish_activity_settings(text, jsonb) to authenticated;

alter publication supabase_realtime add table public.activity_settings;
