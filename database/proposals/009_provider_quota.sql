-- Proposal only. Trusted evidence provisioning and adapter reconciliation required before activation.
begin;
create table youtube_studio.provider_allowances(
 id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id),
 provider_id text not null,category text not null check(category in ('voice','image','video','music','sound')),
 model text not null,unit text not null,enabled boolean not null default false,
 hard_free_verified boolean not null default false,commercial_verified boolean not null default false,
 verified_until timestamptz not null,period_start timestamptz not null,period_end timestamptz not null,
 remaining bigint not null check(remaining>=0),check(period_end>period_start),
 unique(owner_id,provider_id,category,model,unit,period_start),unique(owner_id,id));
create table youtube_studio.provider_reservations(owner_id uuid not null,job_id text not null,allowance_id uuid not null,units bigint not null check(units>0),created_at timestamptz not null default now(),primary key(owner_id,job_id),foreign key(owner_id,allowance_id) references youtube_studio.provider_allowances(owner_id,id));
alter table youtube_studio.provider_allowances enable row level security;
alter table youtube_studio.provider_allowances force row level security;
alter table youtube_studio.provider_reservations enable row level security;
alter table youtube_studio.provider_reservations force row level security;
revoke all on youtube_studio.provider_allowances,youtube_studio.provider_reservations from public,anon,authenticated,service_role;
-- No runtime grants until evidence management and restricted role audit pass.
commit;
