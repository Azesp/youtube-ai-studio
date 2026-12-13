// Pure contract: identity must come from a server-verified session, never request JSON.
export function requireOwner(identity, configuredOwner) {
 if (!configuredOwner || !identity?.userId || identity.userId !== configuredOwner || !identity.sessionId) throw new Error('Forbidden');
}
export function validateState(record, identity, digest, now) {
 if (!record || !identity || !digest || !Number.isFinite(now) || !Number.isFinite(record.expiresAt) || record.consumed !== false || record.expiresAt <= now || record.userId !== identity.userId || record.sessionId !== identity.sessionId || record.digest !== digest) throw new Error('Invalid OAuth state');
}
// The production store must atomically consume the matching record before exchanging the code.
