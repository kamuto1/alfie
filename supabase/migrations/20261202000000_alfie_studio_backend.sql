create table if not exists public.studio_app_state (
  id text primary key check (id = 'main'),
  payload jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.studio_app_state enable row level security;
revoke all on table public.studio_app_state from anon, authenticated;
grant select, insert, update on table public.studio_app_state to service_role;

create or replace function public.compare_and_swap_studio_state(
  p_expected_version bigint,
  p_payload jsonb
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  next_version bigint;
begin
  update public.studio_app_state
  set payload = p_payload,
      version = version + 1,
      updated_at = now()
  where id = 'main'
    and version = p_expected_version
  returning version into next_version;

  return next_version;
end;
$$;

revoke all on function public.compare_and_swap_studio_state(bigint, jsonb) from public, anon, authenticated;
grant execute on function public.compare_and_swap_studio_state(bigint, jsonb) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'studio-gallery',
  'studio-gallery',
  true,
  4194304,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
