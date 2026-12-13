import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from './handler.mjs';
test('rejects cross origin and unauthenticated requests',async()=>{
 const origin='https://example.com';let called=0;
 const handler=createHandler({origin,authenticate:async r=>r.headers.get('Authorization')==='Bearer test'?{userId:'owner',sessionId:'s'}:null,flow:{start:async()=>{called++;return 'https://accounts.google.com/';}}});
 const req=(o,a)=>new Request(origin,{method:'POST',headers:{Origin:o,Authorization:a,'Content-Type':'application/json'},body:JSON.stringify({action:'start'})});
 assert.equal((await handler(req('https://evil.example','Bearer test'))).status,403);
 assert.equal((await handler(req(origin,''))).status,401);
 assert.equal((await handler(req(origin,'Bearer test'))).status,200);
 assert.equal(called,1);
});
