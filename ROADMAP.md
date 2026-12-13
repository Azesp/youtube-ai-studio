# Roadmap

- YT01 P1: architecture and security acceptance (#1).
- YT02 P1: official provider/version/quota suitability; choose free hosting and secure owner authentication; depends YT01.
- YT03 P1: dashboard, server API, channel registry and access tests; depends YT02.
- YT04 P1: deploy approved HTTPS callback, provide exact URI; owner creates OAuth client and configures secrets securely; depends YT03 and deployment approval.
- YT05 P1: connect two channels, verify identity, read-only analytics and revocation; depends YT04.
- YT06 P2: content workflow, approval, rights and audience classification; depends YT03.
- YT07 P2: cloud rendering feasibility, one pilot per channel, private upload; depends YT05 and YT06.
- YT08 P2: approved publishing, quota safeguards, audit and analytics; depends YT07 and owner approval.
- YT09 P3: optional additional channels, including FutureDecoded; no hardcoded limit.

Create local issues for each accepted delivery before implementation. No dependency gate bypass or paid infrastructure.

## YT02 continuation
Conditional control-plane design may proceed after #3 review. YT03 starts with provider-neutral contracts and mocked authorization; actual provider versions and host suitability must be checked before adoption. YT04 requires verified static host, Supabase availability and secure deployment approval. YT07 independently gated on compliant free rendering; do not block YT03 on YT07.

## Owner-directed scope revision
YT03 is a minimal connection portal, not a full dashboard. No PostgreSQL or Supabase dependency. YT04 requires approved free host, secure server-side credential storage and owner authentication, not any particular database. #3 remains open for these checks.
