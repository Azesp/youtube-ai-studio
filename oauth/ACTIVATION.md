# Backend activation

Do not enable the portal connection flag until the restricted role is provisioned and tested, TLS and driver compatibility are verified, and owner-only live requests succeed. Apply reviewed database/proposals/003_backend_role.sql, bind the verified owner using administrator-controlled provisioning, and create a restricted login only after effective privilege audit (including public schemas). Never use the project administrator connection string.

Set Edge Function secrets through the Supabase dashboard: YT_OWNER_ID, YT_DATABASE_URL, YT_GOOGLE_CLIENT_ID, YT_GOOGLE_CLIENT_SECRET, YT_REDIRECT_URI (https://azesp.github.io/youtube-ai-studio/live.html), YT_PORTAL_ORIGIN (https://azesp.github.io), YT_ENCRYPTION_KEY (32 cryptographically random bytes, base64). Do not commit or paste secrets into chat. Supabase supplies SUPABASE_URL and SUPABASE_ANON_KEY.

Use separate Google OAuth client for read-only YouTube scopes. Test wrong owner, missing secrets, expired state, replay, database isolation and successful channel connection before enabling UI. No live deployment or secret provisioning performed by this PR.
