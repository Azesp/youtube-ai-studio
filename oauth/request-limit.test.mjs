import {test} from "node:test";
import assert from "node:assert/strict";
import {boundedRequest} from "./request-limit.mjs";
const req=(body,headers={})=>new Request("https://example.test",{method:"POST",body,headers});
test("preserves valid body",async()=>assert.equal(await (await boundedRequest(req("abc"),3)).text(),"abc"));
test("rejects oversized body without length",async()=>assert.equal(await boundedRequest(req("abcd"),3),null));
test("rejects oversized declared length",async()=>assert.equal(await boundedRequest(req("a",{"content-length":"4"}),3),null));
test("rejects false small declared length",async()=>assert.equal(await boundedRequest(req("abcd",{"content-length":"1"}),3),null));
