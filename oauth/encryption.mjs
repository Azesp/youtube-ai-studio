// Web Crypto AES-GCM; keys supplied only by trusted server configuration.
export async function seal(key, plaintext, context) {
 if (!context || typeof plaintext !== 'string') throw new Error('Invalid encryption input');
 const nonce=crypto.getRandomValues(new Uint8Array(12));
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce,additionalData:new TextEncoder().encode(context),tagLength:128},key,new TextEncoder().encode(plaintext));
 return {nonce,ciphertext:new Uint8Array(ciphertext)};
}
export async function open(key, envelope, context) {
 if (!context || envelope.nonce.length!==12) throw new Error('Invalid encryption input');
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:envelope.nonce,additionalData:new TextEncoder().encode(context),tagLength:128},key,envelope.ciphertext));
}
