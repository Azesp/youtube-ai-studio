import {test} from "node:test";
import assert from "node:assert/strict";
import {validateProvider,orderedProviders} from "./provider-config.mjs";
test("only registered adapters and no caller supplied billing evidence",()=>{const p=validateProvider({id:"a",enabled:true,priority:1,categories:["voice"],hardFreeVerified:true},["a"]);assert.equal(p.hardFreeVerified,undefined);assert.throws(()=>validateProvider({...p,id:"b"},["a"]));});
test("priority order and disabled exclusion",()=>assert.deepEqual(orderedProviders([{id:"b",enabled:true,priority:2},{id:"a",enabled:true,priority:1},{id:"c",enabled:false,priority:0}]).map(p=>p.id),["a","b"]));
