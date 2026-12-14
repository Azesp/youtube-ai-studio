import {test} from "node:test";
import assert from "node:assert/strict";
import {reserveFirst,quotaStore} from "./provider-quota.mjs";
const job={category:"voice",model:"m",unit:"characters",units:10,jobId:"j",ownerId:"o"};
const candidate=providerId=>({providerId,enabled:true,category:"voice",model:"m",unit:"characters"});
test("fallback only when reservation unavailable",async()=>{const calls=[];const result=await reserveFirst({job,candidates:[candidate("a"),candidate("b")],quota:{reserve:async j=>{calls.push(j.providerId);return j.providerId==="b"?j:null;}}});assert.equal(result.providerId,"b");assert.deepEqual(calls,["a","b"]);});
test("no fallback on ambiguous failure",async()=>{await assert.rejects(reserveFirst({job,candidates:[candidate("a"),candidate("b")],quota:{reserve:async()=>{throw Error("Unknown outcome");}}}));});
test("invalid units rejected before database access",async()=>assert.rejects(quotaStore({}).reserve({...job,units:-1})));
test("no verified allowance means no reservation",async()=>assert.equal(await quotaStore({transaction:fn=>fn({query:async()=>[]})}).reserve({...job,providerId:"a"}),null));
