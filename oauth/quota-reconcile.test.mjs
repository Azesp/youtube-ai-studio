import {test} from "node:test";
import assert from "node:assert/strict";
import {reconcileQuota} from "./quota-reconcile.mjs";
function fixture(outcome){const calls=[];return {calls,db:{transaction:fn=>fn({query:async(q,p)=>{calls.push(q);return q.startsWith("select")?[{allowance_id:"a",units:5,outcome}]:[];}})}};}
test("uncertain usage never refunded",async()=>{const f=fixture("reserved");await reconcileQuota(f.db,{ownerId:"o",jobId:"j",outcome:"uncertain"});assert.equal(f.calls.length,2);});
test("confirmed unused refunded once",async()=>{const f=fixture("reserved");await reconcileQuota(f.db,{ownerId:"o",jobId:"j",outcome:"confirmed_unused"});assert.equal(f.calls.length,3);const g=fixture("confirmed_unused");await reconcileQuota(g.db,{ownerId:"o",jobId:"j",outcome:"confirmed_unused"});assert.equal(g.calls.length,1);});
test("consumed quota cannot be refunded",async()=>{const f=fixture("consumed");await assert.rejects(reconcileQuota(f.db,{ownerId:"o",jobId:"j",outcome:"confirmed_unused"}));});
