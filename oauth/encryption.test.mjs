import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {seal,open} from './encryption.mjs';
if (!globalThis.crypto) globalThis.crypto=webcrypto;
test('authenticated encryption rejects context mismatch and tampering',async()=>{
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const a=await seal(key,'test-token','channel-a:v1');
 const b=await seal(key,'test-token','channel-a:v1');
 assert.notDeepEqual(a.nonce,b.nonce);
 assert.equal(await open(key,a,'channel-a:v1'),'test-token');
 await assert.rejects(open(key,a,'channel-b:v1'));
 a.ciphertext[0]^=1;
 await assert.rejects(open(key,a,'channel-a:v1'));
});
