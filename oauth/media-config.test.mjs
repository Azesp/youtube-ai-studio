import {test} from "node:test";
import assert from "node:assert/strict";
import {createMediaConfig} from "./media-config.mjs";
const body={scope:"global",language:"en",action:"save",expectedRevision:0,settings:{voice:"test"}};
test("owner save delegates atomic revision check",async()=>{const api=createMediaConfig({ownerId:"owner",authenticate:async()=>({userId:"owner"}),store:{appendIfRevision:async(k,r,s)=>({k,r,s})}});assert.deepEqual(await api({},body),{k:{ownerId:"owner",scope:"global",language:"en"},r:0,s:{voice:"test"}})});
test("nonowner rejected",async()=>{const api=createMediaConfig({ownerId:"owner",authenticate:async()=>({userId:"other"}),store:{}});await assert.rejects(api({},body),/Unauthorized/)});
test("unsafe settings rejected",async()=>{const api=createMediaConfig({ownerId:"owner",authenticate:async()=>({userId:"owner"}),store:{}});await assert.rejects(api({},{...body,settings:{paidUsageAllowed:true}}));});
