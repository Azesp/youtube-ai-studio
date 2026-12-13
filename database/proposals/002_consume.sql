-- Parameterized server-side statement, not a migration.
-- $1 digest, $2 verified owner UUID, $3 verified session UUID.
update youtube_studio.oauth_states
set consumed_at = clock_timestamp()
where digest = $1 and owner_id = $2 and session_id = $3
  and consumed_at is null and expires_at > clock_timestamp()
returning encrypted_verifier;
