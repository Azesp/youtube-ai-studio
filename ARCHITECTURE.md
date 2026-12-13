# Architecture

## Purpose and boundaries
Cloud-only bilingual YouTube studio for owner-managed channels. Initial pilots: MindVerse (science) and WonderTots (kids education); FutureDecoded deferred. Channel registry is dynamic, keyed by verified YouTube channel ID, never display name.

## Proposed components
React/TypeScript dashboard; server-side OAuth and publishing API; PostgreSQL persistence; cloud job runner and FFmpeg rendering. Supabase Edge Functions and GitHub Pages are candidate free-tier hosts; .NET application/domain services are preferred where hosting suitability permits. No provider or version is adopted until official quota, licensing, security and runtime suitability evidence is reviewed. No local AI, no paid API assumption, no automatic public deployment.

## OAuth and access
Owner-only authenticated dashboard; Google authorization code flow with single-use expiring state bound to session, PKCE where supported, exact HTTPS callback allowlist, server-side exchange. Store encrypted refresh tokens in restricted server-only storage; never return tokens to browser, logs or CI. Separate channel connections; verify channel identity using authorized API and reject mismatches. Incremental least privilege scopes; revocation and reauthorization supported. No deletion endpoint. Testing-mode expiry and API upload audit restrictions must be verified before publishing. No Google credentials in repository. If Supabase selected, use private schema for secrets, explicit grants and owner-scoped RLS on exposed tables; never expose service-role keys.

## Workflow
Draft -> reviewed -> approved immutable revision -> render -> private upload -> verified publish authorization -> publish. Changes invalidate approval; publish requires explicit owner approval of exact asset and metadata including audience classification. Idempotency keys, durable job states, bounded retries and quota checks prevent duplicate uploads. Private uploads are not public publication. Kids content requires age-appropriate review, made-for-kids classification and rights checks. Science claims require sources. All assets require rights provenance. No unattended AI generation using Plus credentials; owner-assisted content creation until a compliant free option is verified.

## Acceptance tests
Reject expired/replayed OAuth state, wrong channel, unauthorized access, token leakage, revoked grant, cross-channel job, changed approved revision, missing audience flag, duplicate job, quota exhaustion and unapproved publish. Test successful callback with mocks, then owner-authorized disposable read-only connection. Verify private upload before public publishing. No live tests without applicable approval.

## YT02 boundary
Control plane and production renderer are independent. Use provider-neutral channel and rendering contracts; mocked OAuth for development. Supabase candidate for control plane only; static hosting and live callback require separate suitability evidence. GitHub Actions only for CI/CD. No production renderer or .NET host selected. Never expose unpublished media through public repository or CI artifacts.
