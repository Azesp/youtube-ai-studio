import {test} from "node:test";
import assert from "node:assert/strict";
import {providerStore} from "./provider-store.mjs";
test("owner scoped persistence excludes billing assertions",async()=>{let args;const store=providerStore({ownerId:"owner",registeredIds:["azure"],db:{query:async(q,p)=>{args=p;}}});await store.save({id:"azure",enabled:true,priority:1,categories:["voice"],hardFreeVerified:true});assert.deepEqual(args,["owner","azure",true,1,["voice"]]);});
test("unregistered provider rejected before persistence",async()=>{await assert.rejects(providerStore({ownerId:"owner",registeredIds:[],db:{}}).save({id:"unknown",enabled:true,priority:1,categories:["voice"]}));});
