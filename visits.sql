-- Total visits counter. Safe to run again.
create table if not exists public.site_visits (id int primary key check (id = 1), total bigint not null default 0);
insert into public.site_visits values (1, 0) on conflict do nothing;
alter table public.site_visits enable row level security;

create or replace function public.visit(count_it boolean) returns bigint
language sql security definer set search_path = public as
$$ update site_visits set total = total + (case when count_it then 1 else 0 end) where id = 1 returning total $$;
grant execute on function public.visit(boolean) to anon, authenticated;
