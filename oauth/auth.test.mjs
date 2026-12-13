import test from 'node:test';
import assert from 'node:assert/strict';
import {createAuthenticator} from './auth.mjs';
test('verified owner and active session required',async()=>{
 const token='x.'+Buffer.from(JSON.stringify({sub:'owner',session_id:'s'})).toString('base64url')+'.x';
 const req=new Request('https://example.com',{headers:{Authorization:'Bearer '+token}});
 for(const [id,active,ok] of [['owner',true,true],['other',true,false],['owner',false,false]]){
 const auth=createAuthenticator({url:'https://example.com',apiKey:'test',owner:'owner',sessionActive:async()=>active,request:async()=>Response.json({id})});
 assert.equal(Boolean(await auth(req)),ok);
 }
});
