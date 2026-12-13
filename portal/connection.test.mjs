import {test} from "node:test";
import assert from "node:assert/strict";
import {createConnection,callbackParams,googleAuthorizationUrl} from "./connection.mjs";
test("requires HTTPS",()=>assert.throws(()=>createConnection({endpoint:"http://example.test"})));
test("requires login",async()=>assert.rejects(createConnection({endpoint:"https://example.test",accessToken:async()=>null})("start")));
test("sends bearer and action",async()=>{const call=createConnection({endpoint:"https://example.test",apiKey:"public",accessToken:async()=>"token",request:async(u,o)=>{assert.equal(o.headers.Authorization,"Bearer token");assert.equal(JSON.parse(o.body).action,"start");return new Response('{"ok":true}');}});assert.deepEqual(await call("start"),{ok:true});});
test("callback rejects incomplete and denied",()=>{assert.throws(()=>callbackParams("https://example.test/?code=a"));assert.throws(()=>callbackParams("https://example.test/?error=denied"));assert.deepEqual(callbackParams("https://example.test/?code=a&state=b"),{code:"a",state:"b"});});
test("rejects arbitrary redirect",()=>assert.throws(()=>googleAuthorizationUrl("https://evil.test/")));
