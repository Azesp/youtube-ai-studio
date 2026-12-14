import {test} from "node:test";
import assert from "node:assert/strict";
import {resolveSettings} from "./media-settings.mjs";
test("global channel language video precedence",()=>assert.deepEqual(resolveSettings({voice:"a",fps:24},{voice:"b"},{voice:"c"},{voice:"d"}),{voice:"d",fps:24,paidUsageAllowed:false,approvalRequired:true}));
test("security overrides rejected",()=>{for(const x of [{paidUsageAllowed:true},{approvalRequired:false},{apiKey:"secret"},JSON.parse('{"__proto__":{}}')])assert.throws(()=>resolveSettings(x));});
test("invalid media settings rejected",()=>{for(const x of [{fps:0},{fps:61},{musicVolume:2},{durationSeconds:0},{voice:""}])assert.throws(()=>resolveSettings(x));});
