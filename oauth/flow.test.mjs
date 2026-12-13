import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {createFlow} from './flow.mjs';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
test('owner, session, one-time state and no token disclosure',async()=>{
 const rows=new Map();let saved;
 const identity={userId:'owner',sessionId:'s'};
 const store={insert:async r=>rows.set(r.digest,r),consume:async q=>{const r=rows.get(q.digest);if(!r||r.identity.sessionId!==q.identity.sessionId||r.identity.userId!==q.identity.userId||r.expiresAt<=q.now)return null;rows.delete(q.digest);return r;},saveConnection:async r=>{saved=r;}};
 const google={exchange:async()=>({refresh_token:'secret',access_token:'access',scope:'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly'}),channels:async()=>[{id:'UCtest',title:'Test'}]};
 const flow=createFlow({owner:'owner',clientId:'test',redirectUri:'https://example.com/callback',store,google,clock:()=>100});
 await assert.rejects(flow.start({userId:'other',sessionId:'s'}));
 const url=new URL(await flow.start(identity));const state=url.searchParams.get('state');
 assert.equal(url.searchParams.get('code_challenge_method'),'S256');
 await assert.rejects(flow.callback({...identity,sessionId:'other'},{state,code:'code'}));
 assert.deepEqual(await flow.callback(identity,{state,code:'code'}),{channelId:'UCtest',title:'Test'});
 assert.equal(saved.refreshToken,'secret');
 await assert.rejects(flow.callback(identity,{state,code:'code'}));
});
