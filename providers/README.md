# Media providers

Target: cloud-only production, zero additional spending, Hindi and English, owner approval before publication.

## Candidate registry

| Provider | Capability | Credentials | Free-tier considerations | Status |
|---|---|---|---|---|
| [ElevenLabs](https://elevenlabs.io/pricing) | Voice, sound effects | Restricted API key | Free voice allowance historically 10,000 credits/month; noncommercial previews only pending current terms review | Planned |
| [Azure Speech](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/) | Neural voice | Speech resource key and region | F0 historically 500,000 neural characters/month; verify region, rights and hard limit | Planned |
| [Google Cloud TTS](https://cloud.google.com/text-to-speech/pricing) | Voice | Scoped service identity | Model-dependent allowance; billing exposure must be controlled | Planned |
| [Amazon Polly](https://aws.amazon.com/polly/pricing/) | Voice | Restricted AWS identity and region | Account eligibility and expiry vary; verify before activation | Planned |
| [Google Vertex AI](https://cloud.google.com/vertex-ai/generative-ai/pricing) | Image, video | Scoped service identity | No assumed recurring free quota; disabled until verified | Candidate |
| Deterministic renderer | 2D/3D animation | Hosting-specific | Cloud CPU, storage and egress limits must be verified | Candidate |
| [YouTube Audio Library](https://www.youtube.com/audiolibrary) | Music, sound effects | Manual asset acquisition | Track-specific attribution and usage terms; no assumed API | Candidate |

Figures are planning estimates, not verified current entitlements. No provider is enabled by this document.

## Setup

1. Create a provider account using its official website.
2. Select an eligible free plan and verify commercial rights, quota units, reset dates, expiry and overage behavior.
3. Create least-privilege credentials. Never paste credentials into chat, issues, commits or browser storage.
4. Once the owner-only settings API is implemented and accepted, enter credentials in Studio settings. Until then do not collect keys through the portal.
5. Test connection and voice or media preview within a verified free allowance.
6. Enable only after server-side authorization, encryption, quota reservation and spending safeguards pass.

## Adapter contract

Each adapter must declare supported media categories, languages, models, quota units, cost estimate, commercial rights evidence, verification expiry and credential schema. Implement connection validation, generation, usage reconciliation and sanitized errors. Use fixed trusted endpoints and bounded requests. Never log credentials or return stored secrets to clients.

## Selection and safety

Reserve quota atomically before generation. Count retries and concurrent jobs. Cache eligible assets with provenance and license metadata. Reject unknown or expired entitlements, insufficient quota and unverified hard spending limits. Never silently upgrade plans or fall back to paid usage. Noncommercial assets cannot enter a commercial publishing pipeline. Billing alerts alone are not hard spending limits.

## Adding a provider

Open an issue with official pricing and terms links, dated evidence, account-specific eligibility, credential requirements, threat model, adapter tests and a zero-cost acceptance plan. Update the registry and this README together. Test failure, exhaustion, concurrency, expiry, invalid credentials and rights restrictions. Record independent review and runtime acceptance before enabling.

See [media production requirements](../MEDIA_PRODUCTION.md).
