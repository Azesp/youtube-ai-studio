-- Proposal: record outcomes without releasing quota on ambiguous failures.
begin;
alter table youtube_studio.provider_reservations add column outcome text not null default 'reserved' check(outcome in ('reserved','consumed','uncertain','confirmed_unused'));
alter table youtube_studio.provider_reservations add column reconciled_at timestamptz;
-- No automatic refunds or renewals. A trusted adapter must establish actual usage.
commit;
