import {test} from "node:test";
import assert from "node:assert/strict";
import {providerRegistry} from "./provider-adapters.mjs";
test("unknown provider fails closed",async()=>assert.deepEqual(await providerRegistry().test("unknown","secret"),{status:"unavailable"}));
test("unverified connection test never called",async()=>{const registry=providerRegistry([{id:"a",categories:["voice"],testConnection:()=>{throw Error("must not run");}}]);assert.deepEqual(await registry.test("a","secret"),{status:"unavailable"});});
test("errors sanitized",async()=>{const registry=providerRegistry([{id:"a",categories:["voice"],nonBillableConnectionTest:true,testConnection:()=>{throw Error("secret");}}]);assert.deepEqual(await registry.test("a","secret"),{status:"rejected"});});
