begin;
create table youtube_studio.provider_configuration(
 owner_id uuid not null references auth.users(id),provider_id text not null check(provider_id ~ '^[a-z0-9-]{1,64}$'),
 enabled boolean not null default false,priority integer not null check(priority between 0 and 10000),
 categories text[] not null check(cardinality(categories)>0 and categories <@ array['voice','image','video','music','sound']::text[]),
 primary key(owner_id,provider_id));
alter table youtube_studio.provider_configuration enable row level security;
alter table youtube_studio.provider_configuration force row level security;
revoke all on youtube_studio.provider_configuration from public,anon,authenticated,service_role;
grant select,insert,update,delete on youtube_studio.provider_configuration to youtube_studio_backend;
create policy provider_owner on youtube_studio.provider_configuration to youtube_studio_backend using(owner_id=(select owner_id from youtube_studio.owner_binding)) with check(owner_id=(select owner_id from youtube_studio.owner_binding));
commit;
